"""Checks without a graphics card, on made-up shapes (never on pictures of people).

    pip install -r requirements.txt modal pytest && pytest test_animate.py
"""
import io
import json

import cv2
import numpy as np
import pytest
from PIL import Image

import finish
import run
from shots import BACKDROP, FRAMES, FRAME_H, FRAME_W, LOOKS, NEGATIVE, SHOTS

COLOURS = {"coat": (160, 116, 86), "dress": (10, 87, 69), "robe": (235, 228, 215)}


def shape(look: str) -> bytes:
    """a peg with a soft edge, in the size of a real cut-out"""
    big = np.zeros((2490, 810), np.uint8)
    cv2.circle(big, (405, 250), 190, 255, -1)
    cv2.rectangle(big, (170 if look == "coat" else 230, 430), (640 if look == "coat" else 580, 2440), 255, -1)
    a = cv2.GaussianBlur(big, (0, 0), 5)
    rgb = np.zeros((2490, 810, 3), np.uint8)
    rgb[:] = COLOURS[look]
    rgb[:430] = (60, 40, 30)
    file = io.BytesIO()
    Image.fromarray(np.dstack([rgb, a])).save(file, "WEBP", lossless=True)
    return file.getvalue()


def pretend_film(first, last, n=FRAMES):
    """what a video model hands back: nearly the pictures, a little off in colour, moving, with noise"""
    (rgb0, a0), (rgb1, a1) = first, last
    rng = np.random.default_rng(1)
    frames, alphas = [], []
    for i in range(n):
        t = i / (n - 1)
        shift = np.float32([[1, 0, 6 * np.sin(np.pi * t)], [0, 1, 0]])
        mix = cv2.addWeighted(rgb0, 1 - t, rgb1, t, 0)
        mask = cv2.addWeighted(a0, 1 - t, a1, t, 0)
        f = cv2.warpAffine(mix, shift, (FRAME_W, FRAME_H), borderValue=BACKDROP)
        noise = rng.integers(-2, 3, (FRAME_H, FRAME_W, 1))
        frames.append(np.clip(f.astype(np.int16) + (5, 3, -4) + noise, 0, 255).astype(np.uint8))
        alphas.append(cv2.warpAffine(mask, shift, (FRAME_W, FRAME_H)))
    return np.asarray(frames), np.asarray(alphas)


def shimmer(alphas):
    """a mask whose soft edge jitters from frame to frame, as a frame-by-frame cut-out does"""
    rng = np.random.default_rng(2)
    out = alphas.astype(np.int16)
    for f in out:
        edge = (f > 8) & (f < 247)
        f[edge] += rng.integers(-40, 41, int(edge.sum()), dtype=np.int16)
    return np.clip(out, 0, 255).astype(np.uint8)


@pytest.fixture(scope="module")
def stills():
    return {look: shape(look) for look in LOOKS}


class Pretend:
    """stands in for Modal: the same steps, on shapes"""

    def __init__(self, tmp, exposure=0.01, clip_frames=FRAMES):
        self.tmp, self.exposure, self.n, self.calls, self.work = tmp, exposure, clip_frames, [], {}

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def fetch(self, seconds):
        self.calls.append("fetch")
        return {"model": "none"}

    def film(self, seconds, name, take, first, last, seed):
        self.calls.append("film")
        a, b = (finish.load_still(io.BytesIO(x)) for x in (first, last))
        frames, alphas = pretend_film(a, b, self.n)
        self.work[take] = (finish.lock_ends(frames, a[0], b[0]), shimmer(alphas), a, b)
        return {"seconds": 1.0}

    def cut(self, seconds, take, first, last):
        self.calls.append("cut")
        return {"exposure_pictures": 0.01, "exposure_clip": self.exposure}

    def finish(self, seconds, name, take, first, last):
        self.calls.append("finish")
        s = SHOTS[name]
        out = self.tmp / "machine" / take
        report = finish.finish_clip(name, *self.work[take], s.fps, s.first != s.last, out)
        return report, {p.name: p.read_bytes() for p in out.iterdir()}


def test_words_and_lengths():
    assert (FRAMES - 1) % 4 == 0
    for s in SHOTS.values():
        assert "adult woman" in s.prompt and "fully clothed in every frame" in s.prompt
        assert s.first in LOOKS and s.last in LOOKS
    for word in ("undressing", "nudity", "young-looking"):
        assert word in NEGATIVE


def test_ends_are_exactly_the_pictures(stills):
    a, b = (finish.load_still(io.BytesIO(stills[x])) for x in ("coat", "dress"))
    frames, _ = pretend_film(a, b, 21)
    assert np.abs(frames[0].astype(int) - a[0]).max() > 3
    fixed = finish.lock_ends(frames, a[0], b[0])
    assert np.array_equal(fixed[0], a[0]) and np.array_equal(fixed[-1], b[0])
    # no jump on the way in: the second frame is no further from the first than frames are from each other elsewhere
    steps = [np.abs(fixed[i].astype(int) - fixed[i - 1]).mean() for i in range(1, 21)]
    assert steps[0] < 2 * np.median(steps) + 0.5 and steps[-1] < 2 * np.median(steps) + 0.5


def test_steady_edges_and_no_blue_rim(stills):
    a = finish.load_still(io.BytesIO(stills["dress"]))
    frames = np.repeat(a[0][None], 9, axis=0)
    rough = shimmer(np.repeat(a[1][None], 9, axis=0))
    calm = finish.steady(rough, frames)
    assert finish.flicker(calm, frames) < 0.5 * finish.flicker(rough, frames)
    clean = finish.own_colour(a[0], a[1], np.array(BACKDROP, np.float32)).astype(int)
    rim = (a[1] > 40) & (a[1] < 215)
    rim[:300] = False
    assert np.abs(clean[rim] - COLOURS["dress"]).mean() < 6 < np.abs(a[0][rim].astype(int) - COLOURS["dress"]).mean()


def test_whole_chain_makes_playable_clips(stills, tmp_path):
    for look, data in stills.items():
        (tmp_path / f"peg-{look}.webp").write_bytes(data)
    out = tmp_path / "out"
    args = ["--woman", "peg", "--looks-dir", str(tmp_path), "--out", str(out)]
    machine = Pretend(tmp_path, clip_frames=25)
    assert run.main([*args, "--shots", "coat-idle", "coat-dress", "--go"], machine) == 0
    assert machine.calls == ["fetch", "film", "film", "cut", "cut", "finish", "finish"]
    rows = [json.loads(x) for x in (out / "takes.jsonl").read_text().splitlines()]
    for r in rows:
        assert not r["warnings"], r["warnings"]
        assert max(r["ends_off_by"].values()) < 2 and r["flicker_after"] < r["flicker_before"]
    names = {p.name for p in (out / "preview").iterdir()}
    assert {"coat-idle.mp4", "coat-dress.av1.mp4", "coat-dress-back.mp4", "clips.json", "player.js", "coat.webp"} <= names
    assert "coat-idle-back.mp4" not in names


def test_nothing_runs_without_go(stills, tmp_path):
    machine = Pretend(tmp_path)
    assert run.main(["--out", str(tmp_path / "o")], machine) == 0 and machine.calls == []


def test_spending_limit(stills, tmp_path):
    (tmp_path / "o").mkdir()
    machine = Pretend(tmp_path, clip_frames=5)
    # room for the download's worst case, not for a clip's on top
    purse = run.Purse(tmp_path / "o" / "spent.json", 1.2)
    assert run.make(machine, purse, stills, ["coat-idle"], [1], "quick", tmp_path / "o") is not None
    assert machine.calls == ["fetch"]
    # a second run into the same folder still counts the first
    purse.entries.append({"what": "earlier", "usd": 1.0})
    purse.path.write_text(json.dumps(purse.entries))
    again = Pretend(tmp_path)
    assert run.make(again, run.Purse(purse.path, 1.2), stills, ["coat-idle"], [1], "quick", tmp_path / "o") is not None
    assert again.calls == []


def test_undressed_clip_is_held_back(stills, tmp_path):
    machine = Pretend(tmp_path, exposure=0.8)
    run.make(machine, run.Purse(tmp_path / "s.json", 50), stills, ["dress-robe"], [1], "quick", tmp_path)
    assert machine.calls == ["fetch", "film", "cut"]
    assert "held_back" in json.loads((tmp_path / "takes.jsonl").read_text())


def test_four_step_schedule():
    pytest.importorskip("diffusers")
    from diffusers import FlowMatchEulerDiscreteScheduler

    from models import quick_scheduler

    s = quick_scheduler(FlowMatchEulerDiscreteScheduler().config)
    s.set_timesteps(4)
    assert [round(float(t)) for t in s.timesteps] == [1000, 938, 833, 625]


def test_tiny_wan_takes_a_first_and_a_last_frame():
    torch = pytest.importorskip("torch")
    pytest.importorskip("diffusers")
    from diffusers import AutoencoderKLWan, FlowMatchEulerDiscreteScheduler, WanImageToVideoPipeline, WanTransformer3DModel

    from models import film, quick_scheduler

    torch.manual_seed(0)
    vae = AutoencoderKLWan(base_dim=3, z_dim=16, dim_mult=[1, 1, 1, 1], num_res_blocks=1, temperal_downsample=[False, True, True])
    net = lambda: WanTransformer3DModel(  # noqa: E731
        patch_size=(1, 2, 2), num_attention_heads=2, attention_head_dim=12, in_channels=36, out_channels=16, text_dim=32,
        freq_dim=256, ffn_dim=32, num_layers=1, cross_attn_norm=True, qk_norm="rms_norm_across_heads", rope_max_seq_len=32)
    pipe = WanImageToVideoPipeline(
        tokenizer=None, text_encoder=None, vae=vae, scheduler=quick_scheduler(FlowMatchEulerDiscreteScheduler().config),
        transformer=net(), transformer_2=net(), image_encoder=None, image_processor=None, boundary_ratio=0.9)
    pipe.set_progress_bar_config(disable=True)
    words = (torch.zeros(1, 512, 32), torch.zeros(1, 512, 32))
    a = np.zeros((64, 32, 3), np.uint8)
    for steps, guidance in ((4, 1.0), (2, 3.5)):
        assert film(pipe, words, a, a + 200, 9, steps, guidance, 1).shape == (9, 64, 32, 3)


def test_tiny_cut_out_models():
    torch = pytest.importorskip("torch")
    transformers = pytest.importorskip("transformers")
    from models import edge_band, follow, refine

    # SAM 2.1's own shape with a small picture reader; its weights are random, so only the plumbing is checked
    sam = transformers.Sam2VideoModel(transformers.Sam2VideoConfig()).eval()
    processor = transformers.Sam2VideoProcessor(transformers.Sam2ImageProcessor(), transformers.Sam2VideoVideoProcessor())
    frames = np.zeros((3, 128, 64, 3), np.uint8)
    frames[:] = BACKDROP
    frames[:, 30:100, 20:44] = COLOURS["dress"]
    mask = np.zeros((128, 64), np.uint8)
    mask[30:100, 20:44] = 255
    masks = follow(sam, processor, frames, mask, mask, "cpu", torch.float32)
    assert masks.shape == (3, 128, 64) and masks.dtype == bool

    band = edge_band(frames[0], mask > 0, BACKDROP)
    assert band[65, 32] == 255 and band[2, 2] == 0 and band[30, 32] == 128
    small = transformers.VitMatteForImageMatting(transformers.VitMatteConfig(
        backbone_config=transformers.VitDetConfig(
            hidden_size=16, num_hidden_layers=1, num_attention_heads=2, num_channels=4, image_size=128, pretrain_image_size=128,
            out_features=["stage1"]),
        hidden_size=16, fusion_hidden_sizes=[16, 16, 8, 4], convstream_hidden_sizes=[8, 8, 8])).eval()
    alphas = refine(small, transformers.VitMatteImageProcessor(), frames, np.repeat((mask > 0)[None], 3, 0), BACKDROP, "cpu", torch.float32)
    assert alphas.shape == (3, 128, 64) and alphas[0, 65, 32] == 255 and alphas[0, 2, 2] == 0


def test_edited_pictures_line_up_again():
    rng = np.random.default_rng(3)
    speckle = cv2.GaussianBlur(rng.integers(0, 256, (400, 300, 3), dtype=np.uint8), (0, 0), 2)
    speckle = cv2.normalize(speckle, None, 0, 255, cv2.NORM_MINMAX)
    rgb = np.zeros((1664, 928, 3), np.uint8)
    rgb[:] = BACKDROP
    a = np.zeros((1664, 928), np.uint8)
    cv2.circle(a, (464, 220), 120, 255, -1)
    cv2.rectangle(a, (344, 340), (584, 1560), 255, -1)
    rgb[a > 0] = COLOURS["dress"]
    face = a[70:370, 314:614] > 0
    rgb[70:370, 314:614][face] = speckle[:300, :300][face]
    zoom = np.float32([[1.04, 0, -30], [0, 1.04, -12]])
    off = cv2.warpAffine(rgb, zoom, (928, 1664), borderValue=BACKDROP)
    off_a = cv2.warpAffine(a, zoom, (928, 1664))
    found, back = finish.rough_mask(off)
    assert np.abs(back - BACKDROP).max() < 2 and (found != (off_a > 127)).mean() < 0.01
    rgb2, a2, how = finish.line_up(off, off_a, rgb, a)
    assert how and abs(how["scale"] - 1 / 1.04) < 0.004
    assert np.abs(a2[:1500].astype(int) - a[:1500]).mean() < 1
    looks = finish.as_looks({"dress": (rgb, a), "coat": (rgb2, a2)})
    for img in looks.values():
        ys, _ = np.where(np.asarray(img)[..., 3] > 127)
        assert img.size == (810, 2490) and abs(ys.max() - 2460) < 6
    assert finish.line_up(np.full_like(rgb, 90), a, rgb, a)[2] is None


def test_picture_run(tmp_path):
    import pictures

    class Studio:
        calls = []

        __enter__ = lambda self: self  # noqa: E731
        __exit__ = lambda self, *_: False  # noqa: E731

        def fetch(self, seconds):
            self.calls.append("fetch")

        def paint(self, seconds, kind, words, negative, seed, given):
            assert "adult woman" in words or "Change only her clothes" in words
            assert "opaque" in words and "nudity" in negative
            assert (kind == "edit") == bool(given)
            self.calls.append((kind, len(given)))
            return b"picture"

        def cut(self, seconds, raw):
            assert list(raw) == ["base", "ski", "evening"]
            return {"held_back": []}, {look: b"x" for look in raw}

    out = ["--out", str(tmp_path)]
    assert pictures.main(["base", *out], Studio()) == 0 and Studio.calls == []
    assert pictures.main(["base", *out, "--women", "ada", "--seeds", "1", "2", "--go"], Studio()) == 0
    assert Studio.calls == ["fetch", ("first", 0), ("first", 0)]
    chosen = tmp_path / "base" / "ada-2.png"
    Studio.calls.clear()
    assert pictures.main(["base", *out, "--model", "zimage", "--seeds", "1", "--go"], Studio()) == 0
    assert Studio.calls == ["fetch", ("zimage", 0)] and (tmp_path / "base" / "dana-zimage-1.png").exists()
    Studio.calls.clear()
    assert pictures.main(["base", *out, "--reference", str(chosen), str(chosen), "--seeds", "1", "--go"], Studio()) == 0
    assert Studio.calls == ["fetch", ("edit", 2)]
    Studio.calls.clear()
    assert pictures.main(["outfits", *out, "--base", str(chosen), "--go"], Studio()) == 0
    assert Studio.calls == ["fetch", ("edit", 1), ("edit", 1)]
    assert (tmp_path / "looks" / "ada-2-evening.webp").exists()


def test_tiny_outline():
    torch = pytest.importorskip("torch")
    transformers = pytest.importorskip("transformers")
    from models import outline

    sam = transformers.Sam2Model(transformers.Sam2Config()).eval()
    picture = np.zeros((128, 64, 3), np.uint8)
    rough = np.zeros((128, 64), bool)
    rough[30:100, 20:44] = True
    mask = outline(sam, transformers.Sam2Processor(transformers.Sam2ImageProcessor()), picture, rough, "cpu")
    assert mask.shape == (128, 64) and mask.dtype == bool
