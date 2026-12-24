"""Make still pictures of one woman at Modal: a neutral base picture first, then the same woman in each outfit, cut out.

    python pictures.py base                                   the plan, the words and the price; contacts nobody
    python pictures.py base --go                              four base pictures of an invented woman, to choose from
    python pictures.py base --reference a.jpg b.jpg --go      a base picture from reference pictures instead
    python pictures.py outfits --base pictures-out/base/eva-1.png --go

Qwen-Image-2512 (or Z-Image, --model zimage) invents her; Qwen-Image-Edit-2511 works from references and changes the outfits (all Apache 2.0; the newer
Qwen-Image-2.1 has a research licence). Outfits are lined up with the base picture, so she stays in place.
Only clearly adult, invented women, dressed in every picture. Never a real person's photo. References need a licence that
allows this kind of site: Adobe Stock's does not (its terms, 7.1(E)), and never a watermarked preview.
"""
import argparse
import json
import sys
from pathlib import Path

import run
from run import AtModal, LimitReached, Purse

HERE = Path(__file__).parent
SIZE = (928, 1664)

# invented; the names are only file names
WOMEN = {
    "eva": "a woman of 30 with long, naturally curly blonde hair, slim and tall, with an individual, attractive adult face and "
    "healthy, even skin",
    "dana": "a woman of 32 with long, naturally curly blonde hair, slim and tall, with an individual, slightly asymmetrical face, "
    "fine lines around the eyes and small natural marks on her skin",
    "ada": "a woman of 34 with shoulder-length wavy chestnut hair, hazel eyes, fair warm skin with light freckles, slim and tall",
    "bea": "a woman of 38 with a sleek dark brown bob, brown eyes, olive skin with fine natural laugh lines, elegant medium build",
    "cleo": "a woman of 32 with long loose black curls, dark brown eyes, deep brown skin, athletic build",
}
# Matthew's base prompt, fitted to the two models: plain opaque clothes added, and the tattoo part only with references
STANCE = (
    "She stands upright facing the camera directly, full body visible from head to feet with a little empty space above and "
    "below, feet slightly apart, weight even on both legs. Arms relaxed straight down by her sides, hands open and visible, "
    "arms not overlapping the body and not touching the torso. She wears a plain, opaque, fitted charcoal tank top and plain "
    "opaque full-length black leggings, barefoot. Neutral relaxed facial expression, mouth closed, looking straight into the "
    "lens. Plain light-grey seamless studio background, even soft diffused lighting, no shadows on the face, photorealistic, "
    "sharp focus, natural skin texture with visible pores and fine hairs, no retouching, 85mm lens look, an unedited raw "
    "photograph from a full-frame camera."
)
INVENTED = "Full-length studio reference photograph of an invented adult woman: {who}. No tattoos. " + STANCE
REFERENCED = (
    "Use all the reference images as the same person, an adult woman. Make one single best reference image of this person: keep "
    "the exact face, facial features, skin tone, hair colour and hairstyle, and body type as shown across the references. "
    "Where the references differ in lighting or angle, follow the clearest one. Reproduce every tattoo visible in any "
    "reference exactly: same design, same place, same size, same linework and colour. Do not remove, move, redesign or invent "
    "tattoos. " + STANCE
)
KEEP = (
    " Change only her clothes. Keep the same woman, the exact same face, neutral expression, skin tone, hair, body type and any "
    "tattoos that the clothes leave visible, the same upright pose with her arms relaxed at her sides, the same size and "
    "position in the picture, the same soft light and the same plain light-grey seamless background. Photorealistic, natural "
    "skin texture, everyday fashion styling, all fabric opaque."
)
OUTFITS = {
    "ski": "Dress her in a stylish ski outfit: a fitted, zipped-up dark red ski jacket, black ski trousers and black ski boots. "
    "No helmet, no goggles, no skis, her hands and face stay visible." + KEEP,
    "evening": "Dress her in an elegant short black evening dress: fitted, ending a little above the knee, with a tasteful "
    "neckline, and black high heels." + KEEP,
}
NEGATIVE = (
    "different person, changed face, beautified face, altered features, smiling, expression, pose, crossed arms, hands in "
    "pockets, arms overlapping body, cropped body, cut off feet, busy background, dramatic lighting, shadows on face, plastic "
    "skin, airbrushed, cartoon, illustration, CGI look, blurry, deformed hands, extra fingers, teenager, minor, elderly, wrinkles, "
    "nudity, underwear, lingerie, sheer fabric, second person, text, watermark. "
    # the model's own recommended words against waxy, over-smooth, artificial pictures (Qwen-Image README)
    "低分辨率，低画质，肢体畸形，手指畸形，画面过饱和，蜡像感，人脸无细节，过度光滑，画面具有AI感。构图混乱。"
)
TATTOOS = ", missing tattoos, faded tattoos, moved tattoos, redesigned tattoos, invented tattoos"

run.RATE.update({"fetch-pictures": 4 * run.CORE + 32 * run.GIB, "paint": run.RATE["film"], "cut-pictures": run.RATE["cut"]})
run.START.update({"fetch-pictures": 60, "paint": 900, "cut-pictures": 300})
run.LIMIT.update({"fetch-pictures": 3500, "paint": 900, "cut-pictures": 600})
FETCH_S, LOAD_S, PICTURE_S, CUT_S = 1200, 240, 60, 60  # guesses until the first run


MODELS = {"qwen": "first", "zimage": "zimage"}  # who may invent her: worker.PAINTERS


def expected(pictures: int, cut: bool) -> float:
    """the models are downloaded once; that first time is counted here every time, so later runs cost less than this"""
    usd = FETCH_S * run.RATE["fetch-pictures"] + (LOAD_S + run.LINGER + pictures * PICTURE_S) * run.RATE["paint"]
    return usd + (60 + run.LINGER + CUT_S) * run.RATE["cut-pictures"] * cut


class Studio(AtModal):
    def __init__(self):
        import worker

        self.worker = worker

    def fetch(self, seconds):
        return self._wait(self.worker.fetch_picture_models.spawn(), seconds)

    def paint(self, seconds, kind, words, negative, seed, given):
        return self._wait(self.worker.Painter(kind=kind).paint.spawn(words, negative, seed, *SIZE, given), seconds)

    def cut(self, seconds, pictures):
        return self._wait(self.worker.cut_pictures.spawn(pictures), seconds)


def base(studio, purse: Purse, women: list[str], references: list[bytes], seeds: list[int], out: Path, model: str = "qwen") -> list[Path]:
    """neutral pictures to choose from: one per woman and seed, or one per seed from the references"""
    purse.run("fetch-pictures", "fetch-pictures", studio.fetch, "picture models")
    (out / "base").mkdir(parents=True, exist_ok=True)
    made = []
    for name in ["reference"] if references else women:
        kind, words = ("edit", REFERENCED) if references else (MODELS[model], INVENTED.format(who=WOMEN[name]))
        label = name if references or model == "qwen" else f"{name}-{model}"
        negative = NEGATIVE + TATTOOS if references else NEGATIVE
        for seed in seeds:
            data = purse.run("paint", "paint", lambda t: studio.paint(t, kind, words, negative, seed, references), f"{label}-{seed}")
            made.append(out / "base" / f"{label}-{seed}.png")
            made[-1].write_bytes(data)
    return made


def outfits(studio, purse: Purse, picture: Path, names: list[str], seed: int, out: Path) -> dict:
    """the chosen base picture in each outfit, then all of them cut out together"""
    raw = {"base": picture.read_bytes()}
    purse.run("fetch-pictures", "fetch-pictures", studio.fetch, "picture models")
    for name in names:
        raw[name] = purse.run(
            "paint", "paint", lambda t: studio.paint(t, "edit", OUTFITS[name], NEGATIVE + TATTOOS, seed, [raw["base"]]), name)
    report, files = purse.run("cut-pictures", "cut-pictures", lambda t: studio.cut(t, raw), "cut-out")
    (out / "looks").mkdir(parents=True, exist_ok=True)
    for look, data in files.items():
        (out / "looks" / f"{picture.stem}-{look}.webp").write_bytes(data)
    report = {"base": picture.name, "seed": seed, **report}
    (out / f"report-{picture.stem}-{seed}.json").write_text(json.dumps(report, indent=1))
    print(json.dumps(report))
    return report


def main(argv=None, studio=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("step", choices=("base", "outfits"))
    p.add_argument("--women", nargs="+", choices=list(WOMEN), default=["eva"])
    p.add_argument("--model", choices=list(MODELS), default="qwen", help="for base: which model invents her")
    p.add_argument("--reference", nargs="+", type=Path, default=[], help="for base: pictures of one AI-made woman that we may use")
    p.add_argument("--base", type=Path, help="for outfits: the chosen base picture")
    p.add_argument("--outfits", nargs="+", choices=list(OUTFITS), default=list(OUTFITS))
    p.add_argument("--seeds", nargs="+", type=int, default=[1, 2, 3, 4], help="more seeds, more base pictures to choose from")
    p.add_argument("--max-usd", type=float, default=6.0, help="counts every run into the same --out folder together")
    p.add_argument("--out", type=Path, default=HERE / "pictures-out")
    p.add_argument("--go", action="store_true", help="really run it, and spend")
    a = p.parse_args(argv)
    if a.step == "outfits" and not (a.base and a.base.exists()):
        p.error("outfits needs --base, the chosen base picture")
    a.out.mkdir(parents=True, exist_ok=True)
    purse = Purse(a.out / "spent.json", a.max_usd)
    if a.step == "base":
        words = [REFERENCED] if a.reference else [INVENTED.format(who=WOMEN[w]) for w in a.women]
        count = len(words) * len(a.seeds)
    else:
        words = [OUTFITS[o] for o in a.outfits]
        count = len(words)
    print(f"{count} pictures: at most about ${expected(count, a.step == 'outfits'):.2f}. "
          f"Counted before: ${purse.spent:.2f}. Limit: ${a.max_usd:.2f}.")
    if not a.go:
        print("\n" + "\n\n".join(words) + f"\n\nNot wanted: {NEGATIVE}\n\nNothing was run. Add --go to run it.")
        return 0
    try:
        with studio or Studio() as there:
            if a.step == "base":
                made = base(there, purse, a.women, [r.read_bytes() for r in a.reference], a.seeds, a.out, a.model)
                print("Base pictures:", *made)
            else:
                outfits(there, purse, a.base, a.outfits, a.seeds[0], a.out)
                print("Cut-outs:", a.out / "looks")
    except LimitReached as why:
        print(f"Stopped before spending more: {why}", file=sys.stderr)
        return 2
    print(f"${purse.spent:.2f} counted.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
