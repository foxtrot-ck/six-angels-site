"""Checks without a graphics card, on made-up shapes (never on pictures of people).

    pip install -r requirements.txt modal pytest && pytest test_animate.py
"""
import io
import json
from pathlib import Path

import cv2
import numpy as np
import pytest
from PIL import Image

import finish
import run
from shots import BACKDROP, FRAMES, FRAME_H, FRAME_W

COLOURS = {"base": (60, 60, 64), "everyday": (30, 80, 50), "ski": (120, 20, 30), "evening": (20, 20, 24)}


def shape(look: str) -> bytes:
    """a peg with a soft edge, in the size of a real cut-out"""
    big = np.zeros((2490, 810), np.uint8)
    cv2.circle(big, (405, 250), 190, 255, -1)
    cv2.rectangle(big, (170 if look == "ski" else 230, 430), (640 if look == "ski" else 580, 2440), 255, -1)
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
    return {look: shape(look) for look in COLOURS}


RECIPE = Path(__file__).parent / "recipes" / "dana30.json"


class Pretend:
    """stands in for Modal: the same steps, on shapes"""

    def __init__(self, exposed=False, clip_frames=FRAMES):
        self.exposed, self.n, self.calls, self.work = exposed, clip_frames, [], {}

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def fetch(self, seconds, pictures):
        self.calls.append("fetch")

    def paint(self, seconds, model, prompt, unwanted, seed, settings, pictures):
        self.calls.append((model, seed, len(pictures)))
        return {"seconds": 1.0, "exposure": 0.0}, b"picture"

    def cut_pictures(self, seconds, raw):
        self.calls.append(list(raw))
        return {"held_back": []}, {look: shape(look) for look in raw}

    def film(self, seconds, quality, prompt, unwanted, seed, frames, take, first, last, backdrop):
        self.calls.append("film")
        a, b = (finish.load_still(io.BytesIO(x), backdrop) for x in (first, last))
        made, alphas = pretend_film(a, b, self.n)
        self.work[take] = (finish.lock_ends(made, a[0], b[0]), shimmer(alphas), a, b)
        return {"seconds": 1.0}

    def cut(self, seconds, take, first, last, backdrop):
        self.calls.append("cut")
        return {"exposure_clip": 0.8, "held_back": "doubt"} if self.exposed else {"exposure_clip": 0.01}

    def finish(self, seconds, clip, take, fps, reverse, first, last, backdrop):
        self.calls.append("finish")
        out = self.tmp / "machine" / take
        report = finish.finish_clip(clip, *self.work[take], fps, reverse, out, backdrop)
        return report, {p.name: p.read_bytes() for p in out.iterdir()}

    def join(self, seconds, clip, fps, one, two, between):
        self.calls.append("join")
        (self.tmp / "one.mp4").write_bytes(one)
        (self.tmp / "two.mp4").write_bytes(two)
        report = finish.join_turns(clip, self.tmp / "one.mp4", self.tmp / "two.mp4", fps, self.tmp / "joined", (8, 14))
        return report, {p.name: p.read_bytes() for p in (self.tmp / "joined").iterdir()}


@pytest.fixture
def go(stills, tmp_path):
    """run steps of the real recipe on shapes, with her base picture and cut-outs already there"""
    her = tmp_path / "dana30"
    (her / "pictures").mkdir(parents=True)
    (her / "looks").mkdir()
    (her / "pictures" / "base-1.png").write_bytes(b"base")
    for look, data in stills.items():
        (her / "looks" / f"{look}.webp").write_bytes(data)

    def start(machine, *args, spend=True):
        machine.tmp = tmp_path
        return run.main([str(RECIPE), "--out", str(tmp_path), *args, *(["--go"] if spend else [])], machine)

    start.her, start.out = her, tmp_path
    return start


def rows(go):
    return [json.loads(x) for x in (go.her / "log.jsonl").read_text().splitlines()]


def test_recipe_rules(tmp_path):
    steps = run.read_recipe(RECIPE)["steps"]
    assert list(steps)[:5] == ["base", "everyday", "ski", "evening", "cutout"]

    def broken(change):
        recipe = json.loads(RECIPE.read_text())
        change({s["id"]: s for s in recipe["steps"]})
        (tmp_path / "r.json").write_text(json.dumps(recipe))
        with pytest.raises(SystemExit):
            run.read_recipe(tmp_path / "r.json")

    broken(lambda s: s["base"].update(prompt="a woman, opaque clothes"))
    broken(lambda s: s["ski"].update(unwanted="blurry"))
    broken(lambda s: s["ski-idle"].update(prompt="an adult woman"))
    broken(lambda s: s["ski-idle"]["settings"].update(last="beach"))
    broken(lambda s: s["ski"].update(model="z-image"))


def test_ends_are_exactly_the_pictures(stills):
    a, b = (finish.load_still(io.BytesIO(stills[x])) for x in ("ski", "evening"))
    frames, _ = pretend_film(a, b, 21)
    assert np.abs(frames[0].astype(int) - a[0]).max() > 3
    fixed = finish.lock_ends(frames, a[0], b[0])
    assert np.array_equal(fixed[0], a[0]) and np.array_equal(fixed[-1], b[0])
    # no jump on the way in: the second frame is no further from the first than frames are from each other elsewhere
    steps = [np.abs(fixed[i].astype(int) - fixed[i - 1]).mean() for i in range(1, 21)]
    assert steps[0] < 2 * np.median(steps) + 0.5 and steps[-1] < 2 * np.median(steps) + 0.5


def test_steady_edges_and_no_blue_rim(stills):
    a = finish.load_still(io.BytesIO(stills["evening"]))
    frames = np.repeat(a[0][None], 9, axis=0)
    rough = shimmer(np.repeat(a[1][None], 9, axis=0))
    calm = finish.steady(rough, frames)
    assert finish.flicker(calm, frames) < 0.5 * finish.flicker(rough, frames)
    clean = finish.own_colour(a[0], a[1], np.array(BACKDROP, np.float32)).astype(int)
    rim = (a[1] > 40) & (a[1] < 215)
    rim[:300] = False
    assert np.abs(clean[rim] - COLOURS["evening"]).mean() < 6 < np.abs(a[0][rim].astype(int) - COLOURS["evening"]).mean()


def test_whole_chain_makes_playable_clips(go):
    machine = Pretend(clip_frames=25)
    assert go(machine, "--steps", "ski-turn", "evening-turn", "ski-evening") == 0
    assert machine.calls == ["fetch", "film", "film", "cut", "cut", "finish", "finish", "join"]
    *turns, change = (x["result"] for x in rows(go))
    i, j = change["cut_at"]
    assert change["frames"] == i + 25 - j and 8 <= i <= 14
    # one outfit before the cut, the other after it, never both
    film = finish.decode(go.her / "clips" / "ski-evening-1-1" / "ski-evening.mp4")
    chest = film[:, 600, film.shape[2] // 2].astype(int)
    assert (np.abs(chest[:i] - COLOURS["ski"]).max(axis=1) < 25).all() and (np.abs(chest[i:] - COLOURS["evening"]).max(axis=1) < 25).all()
    for r in turns:
        assert not r["warnings"], r["warnings"]
        assert max(r["ends_off_by"].values()) < 2 and r["flicker_after"] < r["flicker_before"]
    names = {p.name for p in (go.her / "preview").iterdir()}
    assert {"ski-turn.mp4", "ski-evening.av1.mp4", "ski-evening-back.mp4", "clips.json", "player.js", "ski.webp"} <= names
    assert "ski-turn-back.mp4" not in names and "everyday.webp" not in names


def test_pictures_and_cut_out(go):
    machine = Pretend()
    assert go(machine, "--steps", "everyday", "ski", "evening", "cutout") == 0
    seeds = [run.read_recipe(RECIPE)["steps"][x]["seed"] for x in ("everyday", "ski", "evening")]
    assert machine.calls == ["fetch", *(("qwen-image-edit", s, 1) for s in seeds), ["base", "everyday", "ski", "evening"]]
    assert (go.her / "pictures" / f"ski-{seeds[1]}.png").exists() and (go.her / "looks" / "ski.webp").exists()
    assert rows(go)[0]["prompt"].startswith("Dress her in an everyday outfit")
    machine.calls.clear()
    assert go(machine, "--steps", "base", "--seeds", "2", "3") == 0
    assert machine.calls == ["fetch", ("z-image", 2, 0), ("z-image", 3, 0)]


def test_nothing_runs_without_go_or_without_what_it_needs(go):
    machine = Pretend()
    assert go(machine, spend=False) == 0
    with pytest.raises(SystemExit):
        go(machine)  # --go without --steps
    with pytest.raises(SystemExit):
        go(machine, "--steps", "cutout")  # the outfits are not painted yet
    assert machine.calls == []


def test_spending_limit(go):
    machine = Pretend(clip_frames=5)
    # room for the download's worst case, not for a clip's on top
    assert go(machine, "--steps", "ski-idle", "--max-usd", "1.2") == 2 and machine.calls == ["fetch"]
    # a second run into the same folder still counts the first
    (go.out / "spent.json").write_text(json.dumps([{"what": "earlier", "usd": 1.0}]))
    again = Pretend()
    assert go(again, "--steps", "ski-idle", "--max-usd", "1.2") == 2 and again.calls == []


def test_undressed_clip_is_held_back(go):
    machine = Pretend(exposed=True, clip_frames=5)
    assert go(machine, "--steps", "ski-turn") == 0
    assert machine.calls == ["fetch", "film", "cut"]
    assert "held_back" in rows(go)[0]["result"] and not (go.her / "clips").exists()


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
    frames[:, 30:100, 20:44] = COLOURS["evening"]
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
    rgb[a > 0] = COLOURS["evening"]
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
    looks = finish.as_looks({"evening": (rgb, a), "ski": (rgb2, a2)})
    for img in looks.values():
        ys, _ = np.where(np.asarray(img)[..., 3] > 127)
        assert img.size == (810, 2490) and abs(ys.max() - 2460) < 6
    assert finish.line_up(np.full_like(rgb, 90), a, rgb, a)[2] is None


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
