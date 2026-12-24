"""Everything after the models, on an ordinary processor: exact first and last frames, steady edges, web clips.

Pictures are uint8 RGB, cut-out masks uint8 (0 see-through, 255 solid). Clips are lists or arrays of such frames.
"""
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from shots import BACKDROP, CROP_W, CROP_X, FIG_H, FIG_W, FRAME_H, FRAME_W, LEFT, TOP

SETTLE = 8  # frames over which a clip slides from the original picture into the model's version of it, and back


def load_still(source, backdrop=BACKDROP) -> tuple[np.ndarray, np.ndarray]:
    """her transparent cut-out as the frame the model gets, and its exact mask"""
    img = Image.open(source).convert("RGBA").convert("RGBa").resize((FIG_W, FIG_H), Image.LANCZOS)
    fig = np.asarray(img, dtype=np.float32)
    rgb = np.empty((FRAME_H, FRAME_W, 3), np.float32)
    rgb[:] = backdrop
    alpha = np.zeros((FRAME_H, FRAME_W), np.uint8)
    box = np.s_[TOP:TOP + FIG_H, LEFT:LEFT + FIG_W]
    a = fig[..., 3:] / 255
    rgb[box] = fig[..., :3] + (1 - a) * rgb[box]
    alpha[box] = fig[..., 3].astype(np.uint8)
    return np.clip(rgb + 0.5, 0, 255).astype(np.uint8), alpha


def lock_ends(frames, first: np.ndarray, last: np.ndarray, settle: int = SETTLE) -> np.ndarray:
    """The model comes close to the pictures it was given but never matches them. Take out its slow colour drift over the
    whole clip, and slide the rest of the difference away over a few frames, so the ends ARE the original pictures."""
    out = np.asarray(frames).copy()
    n = len(out)
    miss0 = first.astype(np.float32) - out[0]
    miss1 = last.astype(np.float32) - out[-1]
    axes = tuple(range(miss0.ndim - 1)) if miss0.ndim == 3 else None
    drift0, drift1 = np.median(miss0, axis=axes), np.median(miss1, axis=axes)
    for i in range(n):
        t = i / (n - 1)
        w0 = 0.5 + 0.5 * np.cos(np.pi * min(1, i / settle))
        w1 = 0.5 + 0.5 * np.cos(np.pi * min(1, (n - 1 - i) / settle))
        fix = (1 - t) * drift0 + t * drift1 + w0 * (miss0 - drift0) + w1 * (miss1 - drift1)
        out[i] = np.clip(out[i] + fix + 0.5, 0, 255).astype(np.uint8)
    out[0], out[-1] = first, last
    return out


def backdrop_of(frame: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, float]:
    """the flat colour really behind her in this frame, and how uneven it is"""
    empty = cv2.dilate(alpha, np.ones((25, 25), np.uint8)) < 3
    seen = frame[empty][::7].astype(np.float32)
    if not len(seen):
        raise ValueError("no backdrop left in the frame: she fills it, or the cut-out failed")
    mid = np.median(seen, axis=0)
    return mid, float(np.percentile(np.abs(seen - mid).max(axis=1), 95))


def backdrop_map(rgb: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """the backdrop's colour at every spot, also behind her: a smooth surface through what is seen around her"""
    h, w = rgb.shape[:2]
    y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j].astype(np.float32)
    terms = np.stack([x**i * y**j for i in range(5) for j in range(5 - i)], axis=-1)
    empty = cv2.dilate(mask.astype(np.uint8), np.ones((61, 61), np.uint8)) == 0
    a, b = terms[empty][::23], rgb[empty][::23].astype(np.float32)
    keep = np.ones(len(a), bool)
    for _ in range(3):  # leave out what is not backdrop, such as her shadow on the floor
        fit = np.linalg.lstsq(a[keep], b[keep], rcond=None)[0]
        off = np.abs(a @ fit - b).max(axis=1)
        keep = off < max(4.0, 2.5 * float(np.median(off)))
    return np.clip(terms @ fit, 0, 255).astype(np.float32)


def steady(alphas: np.ndarray, frames: np.ndarray, still: float = 10.0) -> np.ndarray:
    """Edges shimmer when each frame is cut out on its own. Where the picture itself does not change from one frame to the
    next, average the mask with its neighbours; where she moves, leave it alone. The two end frames stay exact."""
    out = alphas.copy()
    small = [cv2.GaussianBlur(f, (5, 5), 0).astype(np.int16) for f in frames]
    for i in range(1, len(alphas) - 1):
        total = alphas[i].astype(np.float32)
        weight = np.ones_like(total)
        for j in (i - 2, i - 1, i + 1, i + 2):
            if 0 <= j < len(alphas):
                moved = np.abs(small[j] - small[i]).max(axis=2).astype(np.float32)
                w = np.exp(-((moved / still) ** 2))
                total += w * alphas[j]
                weight += w
        out[i] = np.clip(total / weight + 0.5, 0, 255).astype(np.uint8)
    return out


def flicker(alphas: np.ndarray, frames: np.ndarray, still: float = 6.0) -> float:
    """how much the edge changes (0 to 255) between frames at places where the picture stood still"""
    seen = []
    for i in range(1, len(alphas)):
        moved = np.abs(frames[i].astype(np.int16) - frames[i - 1]).max(axis=2)
        edge = (alphas[i] > 8) & (alphas[i] < 247) & (moved < still)
        if edge.any():
            seen.append(np.abs(alphas[i].astype(np.int16) - alphas[i - 1])[edge].mean())
    return float(np.mean(seen)) if seen else 0.0


def own_colour(frame: np.ndarray, alpha: np.ndarray, back: np.ndarray) -> np.ndarray:
    """take the blue out of hair and soft edges, and carry her colours a little past the edge so no rim shows"""
    a = (alpha.astype(np.float32) / 255)[..., None]
    own = np.clip((frame - (1 - a) * back) / np.maximum(a, 0.1), 0, 255)
    own = np.where(a > 0.98, frame, own).astype(np.float32)
    trust = np.where(a > 0.5, a, 0.0).astype(np.float32)
    out, sure = own * trust, trust
    for size in (5, 15, 45):  # fill outwards, from near to far
        near = cv2.blur(own * trust, (size, size))
        n_sure = cv2.blur(trust, (size, size))[..., None]
        out = out + (1 - sure) * near
        sure = sure + (1 - sure) * n_sure
    return np.clip(out / np.maximum(sure, 1e-3), 0, 255).astype(np.uint8)


def stack(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """colour above, transparency below: an ordinary video every browser can play"""
    return np.concatenate([rgb, np.repeat(alpha[..., None], 3, axis=2)], axis=0)


def crop(frames: np.ndarray) -> np.ndarray:
    return frames[:, :, CROP_X:CROP_X + CROP_W]


CODECS = {
    "mp4": ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-profile:v", "high", "-level", "5.1"],
    "av1.mp4": ["-c:v", "libsvtav1", "-preset", "5", "-crf", "28"],
}


def encode(stacked, fps: int, path: Path, kind: str) -> None:
    h, w = stacked[0].shape[:2]
    cmd = [
        "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv", *CODECS[kind], "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-movflags", "+faststart", "-an", str(path),
    ]
    subprocess.run(cmd, input=b"".join(f.tobytes() for f in stacked), check=True)


def decode(path: Path, width: int = CROP_W, height: int = FRAME_H * 2) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf", "scale=in_color_matrix=bt709", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, height, width, 3)


def over(stacked: np.ndarray, back=(24, 22, 24)) -> np.ndarray:
    """a stacked frame as the page shows it, on a plain colour"""
    h = len(stacked) // 2
    a = stacked[h:, :, :1].astype(np.float32) / 255
    return (stacked[:h] * a + (1 - a) * np.array(back, np.float32)).astype(np.uint8)


def contact_sheet(stacked, path: Path, count: int = 9) -> None:
    """a strip of moments on dark, for a person to look through"""
    picks = np.linspace(0, len(stacked) - 1, count).round().astype(int)
    row = np.concatenate([cv2.resize(over(stacked[i]), None, fx=0.4, fy=0.4, interpolation=cv2.INTER_AREA) for i in picks], axis=1)
    Image.fromarray(row).save(path, quality=88)


def finish_clip(name: str, frames, alphas, first, last, fps: int, reverse: bool, out: Path, backdrop=BACKDROP) -> dict:
    """frames with locked ends plus raw masks -> web clips, a strip to look at, and the measurements"""
    out.mkdir(parents=True, exist_ok=True)
    frames, alphas = np.asarray(frames), np.asarray(alphas)
    (rgb0, a0), (rgb1, a1) = first, last
    if not (np.array_equal(frames[0], rgb0) and np.array_equal(frames[-1], rgb1)):
        raise ValueError(f"{name}: run lock_ends first, the end frames are not the original pictures")
    before = flicker(alphas, frames)
    alphas = steady(lock_ends(alphas, a0, a1), frames)
    after = flicker(alphas, frames)

    uneven, clear = 0.0, []
    for f, a in zip(frames, alphas):
        back, rough = backdrop_of(f, a)
        uneven = max(uneven, rough)
        clear.append(own_colour(f, a, back))
    stacked = [stack(f, a) for f, a in zip(crop(np.asarray(clear)), crop(alphas))]

    ends = [stack(own_colour(rgb, a, np.array(backdrop, np.float32))[:, CROP_X:CROP_X + CROP_W], a[:, CROP_X:CROP_X + CROP_W])
            for rgb, a in (first, last)]
    seams = {}
    files = []
    for way, seq, (start, stop) in [("", stacked, ends)] + ([("-back", stacked[::-1], ends[::-1])] if reverse else []):
        for kind in CODECS:
            path = out / f"{name}{way}.{kind}"
            encode(seq, fps, path, kind)
            files.append(path.name)
            shown = decode(path)
            if len(shown) != len(seq):
                raise ValueError(f"{path.name}: {len(shown)} frames came out, {len(seq)} went in")
            seams[path.name] = max(float(np.abs(over(shown[i]).astype(np.int16) - over(e)).mean()) for i, e in ((0, start), (-1, stop)))
    contact_sheet(stacked, out / f"{name}.jpg")

    # she must not touch the sides of what the page shows
    cut_off = bool((np.asarray(crop(alphas))[:, :, [0, -1]] > 40).any())
    warnings = []
    if uneven > 14:
        warnings.append(f"the backdrop is uneven ({uneven:.0f} of 255): look for shadows or objects behind her")
    if cut_off:
        warnings.append("she reaches the side of the clip and is cut off there")
    if max(seams.values()) > 3:
        warnings.append(f"an end frame is {max(seams.values()):.1f} of 255 away from the original picture")
    report = {
        "clip": name, "fps": fps, "frames": len(frames), "files": files,
        "flicker_before": round(before, 2), "flicker_after": round(after, 2),
        "backdrop_uneven": round(uneven, 1), "ends_off_by": {k: round(v, 2) for k, v in seams.items()}, "warnings": warnings,
    }
    (out / f"{name}.json").write_text(json.dumps(report, indent=2))
    return report


def join_turns(name: str, one: Path, two: Path, fps: int, out: Path, between=(24, 37)) -> dict:
    """Two finished clips of the same turn, each in its own outfit -> one clip that starts in the first and ends in the second.
    The cut falls while she is seen from behind, somewhere `between` these two frames, at the pair whose outline and hair
    match best. A hard cut: a blend would show both outfits at once. What is left of a difference in height or place is
    evened out over the next frames, so the clip still ends exactly on the second outfit's picture."""
    out.mkdir(parents=True, exist_ok=True)
    a, b = decode(one), decode(two)

    def small(clip):
        shape = np.stack([cv2.resize(f[FRAME_H:, :, 0], (70, 160), interpolation=cv2.INTER_AREA) for f in clip]).astype(np.float32) / 255
        colour = np.stack([cv2.resize(over(f), (70, 160), interpolation=cv2.INTER_AREA) for f in clip]).astype(np.float32) / 255
        top = int(np.where((shape[0] > 0.5).any(axis=1))[0][0])
        return shape, colour[:, top:top + 24]  # 24 rows from the top: her head and hair

    def stands(frame):
        """her top, her soles and her middle"""
        body = frame[FRAME_H:, :, 0] > 127
        rows, columns = np.where(body.any(axis=1))[0], np.where(body)[1]
        return float(rows[0]), float(rows[-1]), float(np.median(columns))

    (shape_a, head_a), (shape_b, head_b) = small(a), small(b)
    first, last = between[0], min(between[1], len(a) - 1, len(b) - 1)
    _, i, j = min(
        (float(np.abs(shape_a[i] - shape_b[j]).sum() / shape_a[i].sum() + 2 * np.abs(head_a[i] - head_b[j]).mean()), i, j)
        for i in range(first, last + 1) for j in range(max(first, i - 3), min(last, i + 3) + 1)
    )
    (top_a, sole_a, mid_a), (top_b, sole_b, mid_b) = stands(a[i]), stands(b[j])
    size = (sole_a - top_a) / (sole_b - top_b)
    rest, calm = b[j:].copy(), min(20, len(b) - j - 1)
    for n in range(calm if 0.93 < size < 1.07 else 0):
        w = 0.5 + 0.5 * np.cos(np.pi * n / calm)  # 1 at the cut, 0 after `calm` frames
        z = 1 + w * (size - 1)
        move = np.float32([[z, 0, mid_b + w * (mid_a - mid_b) - z * mid_b], [0, z, sole_b + w * (sole_a - sole_b) - z * sole_b]])
        for half, edge in ((np.s_[:FRAME_H], cv2.BORDER_REPLICATE), (np.s_[FRAME_H:], cv2.BORDER_CONSTANT)):
            rest[n][half] = cv2.warpAffine(rest[n][half], move, (rest.shape[2], FRAME_H), flags=cv2.INTER_CUBIC, borderMode=edge)
    joined = np.concatenate([a[:i], rest])
    files = []
    for way, seq in (("", joined), ("-back", joined[::-1])):
        for kind in CODECS:
            path = out / f"{name}{way}.{kind}"
            encode(seq, fps, path, kind)
            files.append(path.name)
    contact_sheet(joined, out / f"{name}.jpg")
    # the cut shows if her outline changes clearly more there than it does anyway while she turns
    shape, _ = small(joined)
    change = np.abs(np.diff(shape, axis=0)).sum(axis=(1, 2)) / shape[1:].sum(axis=(1, 2))
    at_cut, usual = float(change[i - 1]), float(np.delete(change, i - 1)[max(0, i - 12):i + 11].max())
    warnings = ["her outline jumps at the cut: look there"] if at_cut > 1.3 * usual else []
    return {"clip": name, "fps": fps, "frames": len(joined), "files": files, "cut_at": [i, j], "outline_change": {"at_the_cut": round(at_cut, 3), "most_elsewhere": round(usual, 3)},
            "evened_out": {"size": round(size, 3), "sideways": round(mid_a - mid_b, 1)}, "warnings": warnings}


# --- still pictures ---

LOOK_W, LOOK_H = 810, 2490  # the site's cut-outs
LOOK_ROOM = 30  # clear space above her head and below her feet


def rough_mask(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """her, roughly, against a flat backdrop: whatever differs from the colour at the picture's sides"""
    h, w = rgb.shape[:2]
    sides = np.concatenate([rgb[:, : w // 30].reshape(-1, 3), rgb[:, -(w // 30):].reshape(-1, 3)])
    back = np.median(sides, axis=0).astype(np.float32)
    differs = (np.abs(rgb.astype(np.float32) - back).max(axis=2) > 40).astype(np.uint8)
    differs = cv2.morphologyEx(differs, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(differs)
    if n < 2:
        raise ValueError("nobody found against the backdrop")
    return labels == 1 + int(stats[1:, cv2.CC_STAT_AREA].argmax()), back


def with_room(rgb: np.ndarray, alpha: np.ndarray, room: int) -> tuple[np.ndarray, np.ndarray]:
    """the same picture with empty space around it"""
    return (cv2.copyMakeBorder(rgb, room, room, room, room, cv2.BORDER_REPLICATE),
            cv2.copyMakeBorder(alpha, room, room, room, room, cv2.BORDER_CONSTANT, value=0))


def line_up(rgb: np.ndarray, alpha: np.ndarray, onto_rgb: np.ndarray, onto_alpha: np.ndarray, room: int = 0):
    """Edited pictures come back a little moved or zoomed. Find her head in both and move the whole picture so they match.
    Returns the moved picture and mask, and what was done (None: no reliable match, left as it was). `room` is the empty space
    to put around it, so that enlarging her does not push her feet out of the picture."""
    def head(img, a):
        top = int(np.where((a > 127).any(axis=1))[0][0])
        zone = np.zeros_like(a)
        rows = slice(top, top + int(0.16 * len(a)))
        zone[rows] = np.where(a[rows] > 127, 255, 0)
        return cv2.SIFT_create(2000, contrastThreshold=0.02).detectAndCompute(cv2.cvtColor(img, cv2.COLOR_RGB2GRAY), zone)

    (k0, d0), (k1, d1) = head(rgb, alpha), head(onto_rgb, onto_alpha)
    if d0 is None or d1 is None or len(d1) < 2:
        return *with_room(rgb, alpha, room), None
    pairs = [m for m, *second in cv2.BFMatcher().knnMatch(d0, d1, k=2) if second and m.distance < 0.75 * second[0].distance]
    if len(pairs) < 12:
        return *with_room(rgb, alpha, room), None
    move, inliers = cv2.estimateAffinePartial2D(
        np.float32([k0[m.queryIdx].pt for m in pairs]), np.float32([k1[m.trainIdx].pt for m in pairs]), ransacReprojThreshold=3)
    if move is None or inliers.sum() < 12:
        return *with_room(rgb, alpha, room), None
    scale, turn = float(np.hypot(move[0, 0], move[1, 0])), float(np.degrees(np.arctan2(move[1, 0], move[0, 0])))
    if not 0.8 < scale < 1.25 or abs(turn) > 4:
        return *with_room(rgb, alpha, room), None
    move[:, 2] += room
    h, w = alpha.shape
    size = (w + 2 * room, h + 2 * room)
    moved = cv2.warpAffine(rgb, move, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    mask = cv2.warpAffine(alpha, move, size, flags=cv2.INTER_LINEAR)
    where = {"scale": round(scale, 3), "turn": round(turn, 2), "matches": int(inliers.sum())}
    return moved, mask, where


def as_looks(pictures: dict[str, tuple[np.ndarray, np.ndarray]]) -> dict[str, Image.Image]:
    """the lined-up pictures of one woman as the site's cut-outs: one shared crop, so she stays in place between them"""
    boxes = []
    for _, a in pictures.values():
        ys, xs = np.where(a > 12)
        boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    scale = min((LOOK_H - 2 * LOOK_ROOM) / (y1 - y0), (LOOK_W - 20) / (x1 - x0))
    move = np.float32([[scale, 0, LOOK_W / 2 - scale * (x0 + x1) / 2], [0, scale, LOOK_H - LOOK_ROOM - scale * y1]])
    out = {}
    for look, (rgb, a) in pictures.items():
        big = cv2.warpAffine(rgb, move, (LOOK_W, LOOK_H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        mask = cv2.warpAffine(a, move, (LOOK_W, LOOK_H), flags=cv2.INTER_LINEAR)
        out[look] = Image.fromarray(np.dstack([big, mask]))
    return out
