"""What runs at Modal. Nothing here starts on its own: run.py calls it, and only with --go.

Models (all allow commercial use): Wan 2.2 I2V-A14B, its Lightning speed-up, SAM 2.1 and ViTMatte, and Falconsai's picture
check. All Apache 2.0. The models are fetched once, by the fetch functions, and every other step can only read them. Those
steps are not cut off from the internet: Modal passes anything over 2 MiB (a picture, a clip) through its storage host.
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
# for pictures.py; all Apache 2.0
PAINTERS = {"first": "Qwen/Qwen-Image-2512", "edit": "Qwen/Qwen-Image-Edit-2511", "zimage": "Tongyi-MAI/Z-Image"}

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

    done = MODELS / "ready.json"
    if done.exists():
        return json.loads(done.read_text())
    versions = {repo: HfApi().model_info(repo).sha for repo in (WAN, LIGHTNING, *OTHERS.values())}
    for name, repo in OTHERS.items():
        snapshot_download(repo, revision=versions[repo], local_dir=MODELS / name, allow_patterns=["*.json", "*.safetensors"])
    snapshot_download(LIGHTNING, revision=versions[LIGHTNING], local_dir=MODELS / "lightning", allow_patterns=[f"{LIGHTNING_DIR}/*.safetensors"])
    models_volume.commit()
    WanImageToVideoPipeline.from_pretrained(WAN, revision=versions[WAN], torch_dtype=torch.bfloat16).save_pretrained(MODELS / "wan")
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
        from shots import NEGATIVE, SHOTS

        wan = MODELS / "wan"
        vae = AutoencoderKLWan.from_pretrained(wan, subfolder="vae", torch_dtype=torch.float32)
        pipe = WanImageToVideoPipeline.from_pretrained(wan, vae=vae, torch_dtype=torch.bfloat16)
        # the words are read first, then the reader makes room: everything at once would not fit the card's 80 GB
        pipe.text_encoder.to("cuda")
        with torch.inference_mode():
            self.words = {s.name: pipe.encode_prompt(s.prompt, NEGATIVE, device="cuda") for s in SHOTS.values()}
        pipe.text_encoder = None
        torch.cuda.empty_cache()
        if self.quality == "quick":
            for file, second in (("high_noise_model", False), ("low_noise_model", True)):
                pipe.load_lora_weights(
                    MODELS / "lightning" / LIGHTNING_DIR, weight_name=f"{file}.safetensors", adapter_name=file,
                    load_into_transformer_2=second,
                )
            pipe.scheduler = quick_scheduler(pipe.scheduler.config)
        self.pipe = pipe.to("cuda")

    @modal.method()
    def film(self, shot: str, run: str, first: bytes, last: bytes, seed: int) -> dict:
        import time

        import numpy as np
        import torch

        from finish import load_still, lock_ends
        from models import film
        from shots import FRAMES, SHOTS

        a, b = load_still(io.BytesIO(first))[0], load_still(io.BytesIO(last))[0]
        steps, guidance = (4, 1.0) if self.quality == "quick" else (40, 3.5)
        began = time.monotonic()
        made = film(self.pipe, self.words[SHOTS[shot].name], a, b, FRAMES, steps, guidance, seed)
        missed = [float(np.abs(made[i].astype(np.int16) - p).mean()) for i, p in ((0, a), (-1, b))]
        (WORK / run).mkdir(exist_ok=True)
        np.save(WORK / run / "frames.npy", lock_ends(made, a, b))
        work_volume.commit()
        return {"seconds": round(time.monotonic() - began, 1), "peak_gb": round(torch.cuda.max_memory_allocated() / 1e9, 1),
                "model_missed_ends_by": [round(m, 1) for m in missed]}


@app.function(
    image=image, gpu="L4", volumes={MODELS: models_volume.read_only(), WORK: work_volume}, cpu=2, memory=16 * 1024,
    timeout=1200, startup_timeout=300, scaledown_window=30, max_containers=1, retries=0,
)
def cut_out(run: str, first: bytes, last: bytes) -> dict:
    """her mask for every frame, and the check that she is dressed in all of them"""
    import numpy as np
    import torch
    from transformers import Sam2VideoModel, Sam2VideoProcessor, VitMatteForImageMatting, VitMatteImageProcessor, pipeline

    from finish import load_still
    from models import exposure, follow, refine
    from shots import BACKDROP

    work_volume.reload()
    frames = np.load(WORK / run / "frames.npy")
    (rgb0, a0), (rgb1, a1) = load_still(io.BytesIO(first)), load_still(io.BytesIO(last))
    check = pipeline("image-classification", model=str(MODELS / "check"), device="cuda")
    ends, clip = exposure(check, [rgb0, rgb1], every=1), exposure(check, frames)

    dtype = torch.bfloat16
    sam = Sam2VideoModel.from_pretrained(MODELS / "sam", torch_dtype=dtype).to("cuda").eval()
    masks = follow(sam, Sam2VideoProcessor.from_pretrained(MODELS / "sam"), frames, a0, a1, "cuda", dtype)
    del sam
    torch.cuda.empty_cache()
    matte = VitMatteForImageMatting.from_pretrained(MODELS / "vitmatte").to("cuda").eval()
    alphas = refine(matte, VitMatteImageProcessor.from_pretrained(MODELS / "vitmatte"), frames, masks, BACKDROP, "cuda", torch.float32)
    np.save(WORK / run / "alphas.npy", alphas)
    work_volume.commit()
    return {"exposure_pictures": round(ends, 3), "exposure_clip": round(clip, 3)}


@app.function(image=image, volumes={WORK: work_volume}, cpu=8, memory=16 * 1024, timeout=1200, scaledown_window=30, max_containers=1, retries=0)
def finish(shot: str, run: str, first: bytes, last: bytes) -> tuple[dict, dict[str, bytes]]:
    """web clips, back to the computer that asked; the big working files are thrown away"""
    import shutil
    import tempfile

    import numpy as np

    from finish import finish_clip, load_still
    from shots import SHOTS

    work_volume.reload()
    s = SHOTS[shot]
    with tempfile.TemporaryDirectory() as tmp:
        report = finish_clip(
            shot, np.load(WORK / run / "frames.npy"), np.load(WORK / run / "alphas.npy"),
            load_still(io.BytesIO(first)), load_still(io.BytesIO(last)), s.fps, s.first != s.last, Path(tmp),
        )
        files = {p.name: p.read_bytes() for p in Path(tmp).iterdir()}
    shutil.rmtree(WORK / run)
    work_volume.commit()
    return report, files


# --- still pictures (pictures.py) ---


@app.function(image=image, volumes={MODELS: models_volume}, cpu=4, memory=32 * 1024, timeout=3600, retries=0, max_containers=1)
def fetch_picture_models() -> dict:
    """once: download the picture models that are not there yet"""
    import json

    from huggingface_hub import HfApi, snapshot_download

    done = MODELS / "ready-pictures.json"
    versions = json.loads(done.read_text()) if done.exists() else {}
    if not (MODELS / "ready.json").exists():
        raise RuntimeError("run fetch_models first: the cut-out models come with it")
    for kind, repo in PAINTERS.items():
        if repo in versions:
            continue
        versions[repo] = HfApi().model_info(repo).sha
        snapshot_download(repo, revision=versions[repo], local_dir=MODELS / f"qwen-{kind}",
                          allow_patterns=["*.json", "*.safetensors", "*.txt", "*.jinja"])
        done.write_text(json.dumps(versions))
        models_volume.commit()
    return versions


@app.cls(
    image=image, gpu="H100", volumes={MODELS: models_volume.read_only()}, cpu=4, memory=96 * 1024,
    timeout=1200, startup_timeout=900, scaledown_window=30, max_containers=1, retries=0,
)
class Painter:
    kind: str = modal.parameter()

    @modal.enter()
    def load(self):
        import torch
        from diffusers import QwenImageEditPlusPipeline, QwenImagePipeline, ZImagePipeline

        which = {"first": QwenImagePipeline, "edit": QwenImageEditPlusPipeline, "zimage": ZImagePipeline}[self.kind]
        self.pipe = which.from_pretrained(MODELS / f"qwen-{self.kind}", torch_dtype=torch.bfloat16).to("cuda")

    @modal.method()
    def paint(self, words: str, negative: str, seed: int, width: int, height: int, pictures: list[bytes]) -> bytes:
        import torch
        from PIL import Image

        given = {"image": [Image.open(io.BytesIO(p)).convert("RGB") for p in pictures]} if pictures else {}
        strength = {"guidance_scale": 4.0} if self.kind == "zimage" else {"true_cfg_scale": 4.0}
        with torch.inference_mode():
            made = self.pipe(
                prompt=words, negative_prompt=negative, width=width, height=height, **strength,
                num_inference_steps=40 if pictures else 50, generator=torch.Generator("cpu").manual_seed(seed), **given,
            ).images[0]
        file = io.BytesIO()
        made.save(file, "PNG")
        return file.getvalue()


@app.function(
    image=image, gpu="L4", volumes={MODELS: models_volume.read_only()}, cpu=2, memory=16 * 1024,
    timeout=900, startup_timeout=300, scaledown_window=30, max_containers=1, retries=0,
)
def cut_pictures(raw: dict[str, bytes]) -> tuple[dict, dict[str, bytes]]:
    """one woman's pictures -> transparent, lined up with the first one, in the site's size"""
    import numpy as np
    import torch
    from PIL import Image
    from transformers import Sam2Model, Sam2Processor, VitMatteForImageMatting, VitMatteImageProcessor, pipeline

    from finish import as_looks, backdrop_of, line_up, own_colour, rough_mask
    from models import exposure, outline, refine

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
        rough, back = rough_mask(rgb[look])
        mask = outline(sam, sam_reader, rgb[look], rough, "cuda")
        alpha = refine(matte, matte_reader, [rgb[look]], [mask], back, "cuda", torch.float32)[0]
        real, uneven[look] = backdrop_of(rgb[look], alpha)
        clean = own_colour(rgb[look], alpha, real)
        if look != first:
            clean, alpha, moved[look] = line_up(clean, alpha, *cut[first])
        cut[look] = (clean, alpha)
    # a picture that may not be fit to show does not leave the machine
    shown = {look: img for look, img in as_looks(cut).items() if scores[look] <= 0.5}
    files = {}
    for look, img in shown.items():
        file = io.BytesIO()
        img.save(file, "WEBP", quality=92, method=6)
        files[look] = file.getvalue()
    report = {"exposure": scores, "held_back": [x for x in scores if x not in shown], "moved": moved,
              "backdrop_uneven": {k: round(v, 1) for k, v in uneven.items()}}
    return report, files
