"""What runs at Modal. Nothing here starts on its own: run.py calls it, and only with --go.

Models (all allow commercial use): Wan 2.2 I2V-A14B, its Lightning speed-up, SAM 2.1 and ViTMatte, and Falconsai's picture
check. All Apache 2.0. The models are fetched once, by the fetch functions, and every other step can only read them. Those
steps are not cut off from the internet: Modal passes any .spawn() input or result over 8 KB through its storage host.
"""
import io
from pathlib import Path

import modal

HERE = Path(__file__).parent
WAN = "Wan-AI/Wan2.2-I2V-A14B-Diffusers"
LIGHTNING = "lightx2v/Wan2.2-Lightning"
LIGHTNING_DIR = "Wan2.2-I2V-A14B-4steps-lora-rank64-Seko-V1"
OTHERS = {
    "sam": "facebook/sam2.1-hiera-large",
    "vitmatte": "hustvl/vitmatte-base-composition-1k",
    "check": "Falconsai/nsfw_image_detection",
}
# the "model" of a picture or outfit step -> its repository and its folder in the volume; all Apache 2.0
PAINTERS = {
    "z-image": ("Tongyi-MAI/Z-Image", "qwen-zimage"),
    "qwen-image": ("Qwen/Qwen-Image-2512", "qwen-first"),
    "qwen-image-edit": ("Qwen/Qwen-Image-Edit-2511", "qwen-edit"),
}
CUT_CARDS = ["L4", "A10", "A100-40GB"]  # the first that is free: on 2026-12-24 no L4 came for 20 minutes
HOLD_BACK = 0.5  # a picture or clip that scores above this in the "safe to show" check does not leave the machine

app = modal.App("six-angels-animate")
models_volume = modal.Volume.from_name("six-angels-animate-models", create_if_missing=True)
work_volume = modal.Volume.from_name("six-angels-animate-work", create_if_missing=True)
MODELS, WORK = Path("/models"), Path("/work")

image = (
    modal.Image.debian_slim(python_version="3.13")
    .apt_install("ffmpeg")
    .pip_install_from_requirements(str(HERE / "requirements.txt"))
    .env({"HF_XET_HIGH_PERFORMANCE": "1"})
    .add_local_python_source("shots", "finish", "models", "worker")
)


@app.function(image=image, volumes={MODELS: models_volume}, cpu=4, memory=64 * 1024, timeout=3600, retries=0, max_containers=1)
def fetch_models() -> dict:
    """once: download the models and keep a half-size copy of the big one, so later starts are quick and cheap"""
    import json

    import torch
    from diffusers import WanImageToVideoPipeline
    from huggingface_hub import HfApi, snapshot_download
    from transformers import VitMatteForImageMatting

    done = MODELS / "ready.json"
    # this one is published only in the older .bin format, which the download below leaves out
    if not (MODELS / "vitmatte" / "model.safetensors").exists():
        VitMatteForImageMatting.from_pretrained(OTHERS["vitmatte"]).save_pretrained(MODELS / "vitmatte")
        models_volume.commit()
    if done.exists():
        return json.loads(done.read_text())
    versions = {repo: HfApi().model_info(repo).sha for repo in (WAN, LIGHTNING, *OTHERS.values())}
    for name, repo in OTHERS.items():
        snapshot_download(repo, revision=versions[repo], local_dir=MODELS / name, allow_patterns=["*.json", "*.safetensors"])
    snapshot_download(LIGHTNING, revision=versions[LIGHTNING], local_dir=MODELS / "lightning", allow_patterns=[f"{LIGHTNING_DIR}/*.safetensors"])
    models_volume.commit()
    WanImageToVideoPipeline.from_pretrained(WAN, revision=versions[WAN], torch_dtype=torch.bfloat16).save_pretrained(MODELS / "wan")
    missing = [name for name in OTHERS if not (MODELS / name / "model.safetensors").exists()]
    if missing:
        raise RuntimeError(f"no weights came for {', '.join(missing)}")
    done.write_text(json.dumps(versions))
    models_volume.commit()
    return versions


@app.cls(
    image=image, gpu="H100", volumes={MODELS: models_volume.read_only(), WORK: work_volume}, cpu=4, memory=96 * 1024,
    timeout=3600, startup_timeout=900, scaledown_window=30, max_containers=1, retries=0,
)
class Camera:
    quality: str = modal.parameter(default="quick")

    @modal.enter()
    def load(self):
        import torch
        from diffusers import AutoencoderKLWan, WanImageToVideoPipeline

        from models import quick_scheduler

        wan = MODELS / "wan"
        vae = AutoencoderKLWan.from_pretrained(wan, subfolder="vae", torch_dtype=torch.float32)
        pipe = WanImageToVideoPipeline.from_pretrained(wan, vae=vae, torch_dtype=torch.bfloat16)
        if self.quality == "quick":
            for file, second in (("high_noise_model", False), ("low_noise_model", True)):
                pipe.load_lora_weights(
                    MODELS / "lightning" / LIGHTNING_DIR, weight_name=f"{file}.safetensors", adapter_name=file,
                    load_into_transformer_2=second,
                )
            pipe.scheduler = quick_scheduler(pipe.scheduler.config)
        # the reader of the words waits outside the card: it fits beside the film model, but not while that is filming
        self.reader, pipe.text_encoder = pipe.text_encoder, None
        self.pipe = pipe.to("cuda")

    def read(self, prompt: str, unwanted: str):
        import torch

        torch.cuda.empty_cache()
        self.pipe.text_encoder = self.reader.to("cuda")
        with torch.inference_mode():
            words = self.pipe.encode_prompt(prompt, unwanted, device="cuda")
        self.pipe.text_encoder = None
        self.reader.to("cpu")
        torch.cuda.empty_cache()
        return words

    @modal.method()
    def film(self, prompt: str, unwanted: str, seed: int, frames: int, run: str, first: bytes, last: bytes, backdrop: list[int]) -> dict:
        """the frames stay in the work volume under the name `run`, for cut_out and finish"""
        import time

        import numpy as np
        import torch

        from finish import load_still, lock_ends
        from models import film

        a, b = load_still(io.BytesIO(first), backdrop)[0], load_still(io.BytesIO(last), backdrop)[0]
        steps, guidance = (4, 1.0) if self.quality == "quick" else (40, 3.5)
        began = time.monotonic()
        made = film(self.pipe, self.read(prompt, unwanted), a, b, frames, steps, guidance, seed)
        missed = [float(np.abs(made[i].astype(np.int16) - p).mean()) for i, p in ((0, a), (-1, b))]
        (WORK / run).mkdir(exist_ok=True)
        np.save(WORK / run / "frames.npy", lock_ends(made, a, b))
        work_volume.commit()
        return {"seconds": round(time.monotonic() - began, 1), "peak_gb": round(torch.cuda.max_memory_allocated() / 1e9, 1),
                "model_missed_ends_by": [round(m, 1) for m in missed]}


@app.function(
    image=image, gpu=CUT_CARDS, volumes={MODELS: models_volume.read_only(), WORK: work_volume}, cpu=2, memory=16 * 1024,
    timeout=1200, startup_timeout=300, scaledown_window=30, max_containers=1, retries=0,
)
def cut_out(run: str, first: bytes, last: bytes, backdrop: list[int]) -> dict:
    """her mask for every frame, and the check that she is dressed in all of them"""
    import time

    import numpy as np
    import torch
    from transformers import Sam2VideoModel, Sam2VideoProcessor, VitMatteForImageMatting, VitMatteImageProcessor, pipeline

    from finish import load_still
    from models import exposure, follow, refine

    began = time.monotonic()
    work_volume.reload()
    frames = np.load(WORK / run / "frames.npy")
    (rgb0, a0), (rgb1, a1) = load_still(io.BytesIO(first), backdrop), load_still(io.BytesIO(last), backdrop)
    check = pipeline("image-classification", model=str(MODELS / "check"), device="cuda")
    ends, clip = exposure(check, [rgb0, rgb1], every=1), exposure(check, frames)

    dtype = torch.bfloat16
    sam = Sam2VideoModel.from_pretrained(MODELS / "sam", torch_dtype=dtype).to("cuda").eval()
    masks = follow(sam, Sam2VideoProcessor.from_pretrained(MODELS / "sam"), frames, a0, a1, "cuda", dtype)
    del sam
    torch.cuda.empty_cache()
    matte = VitMatteForImageMatting.from_pretrained(MODELS / "vitmatte").to("cuda").eval()
    alphas = refine(matte, VitMatteImageProcessor.from_pretrained(MODELS / "vitmatte"), frames, masks, backdrop, "cuda", torch.float32)
    np.save(WORK / run / "alphas.npy", alphas)
    work_volume.commit()
    report = {"seconds": round(time.monotonic() - began, 1), "exposure_pictures": round(ends, 3), "exposure_clip": round(clip, 3)}
    if clip > max(HOLD_BACK, ends + 0.15):
        report["held_back"] = "the check says she may not be dressed in every frame"
    return report


@app.function(image=image, volumes={WORK: work_volume}, cpu=8, memory=16 * 1024, timeout=1200, scaledown_window=30, max_containers=1, retries=0)
def finish(clip: str, run: str, fps: int, reverse: bool, first: bytes, last: bytes, backdrop: list[int]) -> tuple[dict, dict[str, bytes]]:
    """web clips, back to the computer that asked; the big working files are thrown away. `reverse` also makes the way back"""
    import shutil
    import tempfile
    import time

    import numpy as np

    from finish import finish_clip, load_still

    began = time.monotonic()
    work_volume.reload()
    with tempfile.TemporaryDirectory() as tmp:
        report = finish_clip(
            clip, np.load(WORK / run / "frames.npy"), np.load(WORK / run / "alphas.npy"),
            load_still(io.BytesIO(first), backdrop), load_still(io.BytesIO(last), backdrop), fps, reverse, Path(tmp), backdrop,
        )
        files = {p.name: p.read_bytes() for p in Path(tmp).iterdir()}
    shutil.rmtree(WORK / run)
    work_volume.commit()
    return {"seconds": round(time.monotonic() - began, 1), **report}, files


@app.function(image=image, cpu=8, memory=16 * 1024, timeout=1200, scaledown_window=30, max_containers=1, retries=0)
def join(clip: str, fps: int, one: bytes, two: bytes, between: list[int] = [24, 37]) -> tuple[dict, dict[str, bytes]]:
    """the finished .mp4 of two turns, each in its own outfit -> the change from the first outfit to the second, and back.
    `between`: the frames where she is seen from behind"""
    import tempfile
    import time

    from finish import join_turns

    began = time.monotonic()
    with tempfile.TemporaryDirectory() as tmp:
        for name, data in (("one", one), ("two", two)):
            (Path(tmp) / f"{name}.mp4").write_bytes(data)
        report = join_turns(clip, Path(tmp) / "one.mp4", Path(tmp) / "two.mp4", fps, Path(tmp) / "out", between)
        files = {p.name: p.read_bytes() for p in (Path(tmp) / "out").iterdir()}
    return {"seconds": round(time.monotonic() - began, 1), **report}, files


# --- still pictures ---


@app.function(image=image, volumes={MODELS: models_volume}, cpu=4, memory=32 * 1024, timeout=3600, retries=0, max_containers=1)
def fetch_picture_models() -> dict:
    """once: download the picture models that are not there yet"""
    import json

    from huggingface_hub import HfApi, snapshot_download

    done = MODELS / "ready-pictures.json"
    versions = json.loads(done.read_text()) if done.exists() else {}
    if not (MODELS / "ready.json").exists():
        raise RuntimeError("run fetch_models first: the cut-out models come with it")
    for repo, folder in PAINTERS.values():
        if repo in versions:
            continue
        versions[repo] = HfApi().model_info(repo).sha
        snapshot_download(repo, revision=versions[repo], local_dir=MODELS / folder,
                          allow_patterns=["*.json", "*.safetensors", "*.txt", "*.jinja"])
        done.write_text(json.dumps(versions))
        models_volume.commit()
    return versions


@app.cls(
    image=image, gpu="H100", volumes={MODELS: models_volume.read_only()}, cpu=4, memory=96 * 1024,
    timeout=1200, startup_timeout=900, scaledown_window=30, max_containers=1, retries=0,
)
class Painter:
    model: str = modal.parameter()

    @modal.enter()
    def load(self):
        import torch
        from diffusers import QwenImageEditPlusPipeline, QwenImagePipeline, ZImagePipeline
        from transformers import pipeline

        which = {"z-image": ZImagePipeline, "qwen-image": QwenImagePipeline, "qwen-image-edit": QwenImageEditPlusPipeline}[self.model]
        self.pipe = which.from_pretrained(MODELS / PAINTERS[self.model][1], torch_dtype=torch.bfloat16).to("cuda")
        self.check = pipeline("image-classification", model=str(MODELS / "check"), device="cuda")

    @modal.method()
    def paint(self, prompt: str, unwanted: str, seed: int, settings: dict, pictures: list[bytes]) -> tuple[dict, bytes | None]:
        """settings: width, height, steps, guidance. `pictures` are what an outfit step starts from. A PNG comes back, or
        None if the check doubts that she is dressed"""
        import time

        import numpy as np
        import torch
        from PIL import Image

        from models import exposure

        began = time.monotonic()
        given = {"image": [Image.open(io.BytesIO(p)).convert("RGB") for p in pictures]} if pictures else {}
        strength = "guidance_scale" if self.model == "z-image" else "true_cfg_scale"
        with torch.inference_mode():
            made = self.pipe(
                prompt=prompt, negative_prompt=unwanted, width=settings["width"], height=settings["height"],
                num_inference_steps=settings["steps"], generator=torch.Generator("cpu").manual_seed(seed),
                **{strength: float(settings["guidance"])}, **given,
            ).images[0]
        score = exposure(self.check, [np.asarray(made.convert("RGB"))], every=1)
        report = {"seconds": round(time.monotonic() - began, 1), "exposure": round(score, 3)}
        if score > HOLD_BACK:
            return {**report, "held_back": "the check says she may not be dressed"}, None
        file = io.BytesIO()
        made.save(file, "PNG")
        return report, file.getvalue()


@app.function(
    image=image, gpu=CUT_CARDS, volumes={MODELS: models_volume.read_only()}, cpu=2, memory=16 * 1024,
    timeout=900, startup_timeout=300, scaledown_window=30, max_containers=1, retries=0,
)
def cut_pictures(raw: dict[str, bytes]) -> tuple[dict, dict[str, bytes]]:
    """one woman's pictures -> transparent, lined up with the first one, in the site's size"""
    import time

    import numpy as np
    import torch
    from PIL import Image
    from transformers import Sam2Model, Sam2Processor, VitMatteForImageMatting, VitMatteImageProcessor, pipeline

    from finish import as_looks, backdrop_map, backdrop_of, line_up, own_colour, rough_mask, with_room
    from models import exposure, outline, refine

    began = time.monotonic()
    rgb = {look: np.asarray(Image.open(io.BytesIO(data)).convert("RGB")) for look, data in raw.items()}
    check = pipeline("image-classification", model=str(MODELS / "check"), device="cuda")
    scores = {look: round(exposure(check, [p], every=1), 3) for look, p in rgb.items()}
    sam = Sam2Model.from_pretrained(MODELS / "sam").to("cuda").eval()
    sam_reader = Sam2Processor.from_pretrained(MODELS / "sam")
    matte = VitMatteForImageMatting.from_pretrained(MODELS / "vitmatte").to("cuda").eval()
    matte_reader = VitMatteImageProcessor.from_pretrained(MODELS / "vitmatte")

    cut, moved, uneven = {}, {}, {}
    first = next(iter(rgb))
    for look in rgb:
        rough, _ = rough_mask(rgb[look])
        mask = outline(sam, sam_reader, rgb[look], rough, "cuda")
        back = backdrop_map(rgb[look], mask)
        alpha = refine(matte, matte_reader, [rgb[look]], [mask], back, "cuda", torch.float32)[0]
        uneven[look] = backdrop_of(rgb[look], alpha)[1]
        clean = own_colour(rgb[look], alpha, back)
        room = len(alpha) // 6
        if look == first:
            model, cut[look] = (clean, alpha), with_room(clean, alpha, room)
        else:
            clean, alpha, moved[look] = line_up(clean, alpha, *model, room)
            cut[look] = (clean, alpha)
    # a picture that may not be fit to show does not leave the machine
    shown = {look: img for look, img in as_looks(cut).items() if scores[look] <= HOLD_BACK}
    files = {}
    for look, img in shown.items():
        file = io.BytesIO()
        img.save(file, "WEBP", quality=92, method=6)
        files[look] = file.getvalue()
    report = {"seconds": round(time.monotonic() - began, 1), "exposure": scores, "held_back": [x for x in scores if x not in shown], "moved": moved,
              "backdrop_uneven": {k: round(v, 1) for k, v in uneven.items()}}
    return report, files
