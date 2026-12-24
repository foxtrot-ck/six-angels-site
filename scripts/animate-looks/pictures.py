"""Make the three still pictures of an invented woman (dress, coat, robe) at Modal, ready for run.py.

    python pictures.py                       the plan, the words and the price; contacts nobody
    python pictures.py --women ada bea --go  make these women
    python run.py --woman ada --looks-dir pictures-out/looks

Qwen-Image-2512 makes her in the dress; Qwen-Image-Edit-2511 changes only the outfit, so face and pose stay (both Apache
2.0; the newer Qwen-Image-2.1 has a research licence). Each picture is then cut out, checked and lined up with the dress.
Only invented, clearly adult women, dressed in every picture. Never a real person, and never a real person's photo as input.
"""
import argparse
import json
import sys
from pathlib import Path

import run
from run import AtModal, LimitReached, Purse
from shots import LOOKS

HERE = Path(__file__).parent
SIZE = (928, 1664)

# invented; the names are only file names
WOMEN = {
    "ada": "a woman of 34 with shoulder-length wavy chestnut hair, hazel eyes, fair warm skin with light freckles, slim and tall",
    "bea": "a woman of 38 with a sleek dark brown bob, brown eyes, olive skin with fine natural laugh lines, elegant medium build",
    "cleo": "a woman of 32 with long loose black curls, dark brown eyes, deep brown skin, athletic build",
}
FIRST = (
    "Full-length studio photograph of an invented adult woman: {who}. She stands upright facing the camera, weight even, arms "
    "relaxed at her sides, feet slightly apart, her whole body in the picture from the top of her head to her shoes, centred, "
    "with a little empty space above her head and below her feet. She wears an elegant dark green satin evening dress to "
    "mid-calf with a modest neckline and wide straps, and simple black heels. A calm, warm, confident expression. Even soft "
    "light from the front, no shadow. The background is one completely flat, plain light blue colour with nothing in it. "
    "Realistic photograph, natural skin texture, detailed face, tasteful, fully clothed."
)
KEEP = (
    " Change only her clothes. Keep the same woman, the same face, expression and hair, the same pose, the same size and "
    "position in the picture, the same light and the same flat plain light blue background without any shadow. Realistic "
    "photograph, tasteful, fully clothed."
)
EDITS = {
    "coat": "Put a long camel-coloured wool coat on her over the dress: closed, belted at the waist, long sleeves to the wrists, "
    "the hem below the knee, with the black heels still on her feet." + KEEP,
    "robe": "In place of the dress she wears an ivory silk robe, opaque, fully closed and tied at the waist with its own belt, a "
    "modest V neckline, sleeves to the elbow, the hem just above the knee. She is barefoot, standing on the same spot." + KEEP,
}
NEGATIVE = (
    "young-looking, teenager, nudity, underwear, lingerie, sheer fabric, open clothes, cleavage, sexual pose, second person, "
    "deformed hands, extra fingers, extra limbs, cropped feet, cropped head, shadow, floor line, gradient background, plastic "
    "skin, oversmoothed, oversaturated, text, watermark"
)

run.RATE.update({"fetch-pictures": 4 * run.CORE + 32 * run.GIB, "paint": run.RATE["film"], "cut-pictures": run.RATE["cut"]})
run.START.update({"fetch-pictures": 60, "paint": 900, "cut-pictures": 300})
run.LIMIT.update({"fetch-pictures": 3500, "paint": 900, "cut-pictures": 600})
FETCH_S, LOAD_S, PICTURE_S, CUT_S = 1200, 240, 60, 60  # guesses until the first run


def expected(women: int) -> float:
    pictures = 3 * women
    return (
        FETCH_S * run.RATE["fetch-pictures"]
        + (2 * (LOAD_S + run.LINGER) + pictures * PICTURE_S) * run.RATE["paint"]
        + (60 + run.LINGER + women * CUT_S) * run.RATE["cut-pictures"]
    )


class Studio(AtModal):
    def __init__(self):
        import worker

        self.worker = worker

    def fetch(self, seconds):
        return self._wait(self.worker.fetch_picture_models.spawn(), seconds)

    def paint(self, seconds, words, negative, seed):
        return self._wait(self.worker.Painter(kind="first").paint.spawn(words, negative, seed, *SIZE, None), seconds)

    def edit(self, seconds, words, negative, seed, picture):
        return self._wait(self.worker.Painter(kind="edit").paint.spawn(words, negative, seed, *SIZE, picture), seconds)

    def cut(self, seconds, pictures):
        return self._wait(self.worker.cut_pictures.spawn(pictures), seconds)


def make(studio, purse: Purse, women: list[str], seed: int, out: Path) -> list[dict]:
    """every woman's dress first, then every edit, then the cutting out: each machine starts only once"""
    purse.run("fetch-pictures", "fetch-pictures", studio.fetch, "picture models")
    raw = {}
    for w in women:
        raw[w] = {"dress": purse.run("paint", "paint", lambda t: studio.paint(t, FIRST.format(who=WOMEN[w]), NEGATIVE, seed), f"{w}: dress")}
    for w in women:
        for look, words in EDITS.items():
            raw[w][look] = purse.run("paint", "paint", lambda t: studio.edit(t, words, NEGATIVE, seed, raw[w]["dress"]), f"{w}: {look}")
    reports = []
    (out / "looks").mkdir(parents=True, exist_ok=True)
    for w in women:
        report, files = purse.run("cut-pictures", "cut-pictures", lambda t: studio.cut(t, raw[w]), f"{w}: cut-out")
        for look, data in files.items():
            (out / "looks" / f"{w}-{look}.webp").write_bytes(data)
        reports.append({"woman": w, "seed": seed, **report})
        print(json.dumps(reports[-1]))
    (out / f"report-{seed}.json").write_text(json.dumps(reports, indent=1))
    return reports


def main(argv=None, studio=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--women", nargs="+", choices=list(WOMEN), default=list(WOMEN))
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--max-usd", type=float, default=6.0, help="counts every run into the same --out folder together")
    p.add_argument("--out", type=Path, default=HERE / "pictures-out")
    p.add_argument("--go", action="store_true", help="really run it, and spend")
    a = p.parse_args(argv)
    a.out.mkdir(parents=True, exist_ok=True)
    purse = Purse(a.out / "spent.json", a.max_usd)
    print(f"{len(a.women)} women, {len(LOOKS)} pictures each: about ${expected(len(a.women)):.2f}, download included. "
          f"Counted before: ${purse.spent:.2f}. Limit: ${a.max_usd:.2f}.")
    if not a.go:
        for w in a.women:
            print(f"\n{w}: {FIRST.format(who=WOMEN[w])}")
        for look, words in EDITS.items():
            print(f"\n{look}: {words}")
        print("\nNothing was run. Add --go to run it.")
        return 0
    try:
        with studio or Studio() as there:
            make(there, purse, a.women, a.seed, a.out)
    except LimitReached as why:
        print(f"Stopped before spending more: {why}", file=sys.stderr)
        return 2
    print(f"${purse.spent:.2f} counted. Pictures: {a.out / 'looks'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
