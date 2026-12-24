"""Animate one woman's three looks. Without --go it only shows the plan and the price, and contacts nobody.

    python run.py                                  the plan for all five clips
    python run.py --shots coat-idle --go           one test clip
    python run.py --takes 3 --go                   three takes of every clip
    python run.py --shots coat-dress --quality fine --seed 12 --go

Needs MODAL_TOKEN_ID and MODAL_TOKEN_SECRET in the environment. The spending limit counts every run into the same --out
folder together, so running it again does not start from zero.
"""
import argparse
import json
import shutil
import sys
import time
from pathlib import Path

from shots import LOOKS, SHOTS

HERE = Path(__file__).parent
LOOKS_DIR = HERE.parents[1] / "public/club-art/six-angels/looks"

# Modal's prices per second, read on modal.com/pricing on 2026-12-24: card, processor core, GiB of memory
H100, L4, CORE, GIB = 0.001192, 0.000206, 0.0000131, 0.00000222
RATE = {
    "fetch": 4 * CORE + 64 * GIB,
    "film": H100 + 4 * CORE + 96 * GIB,
    "cut": L4 + 2 * CORE + 16 * GIB,
    "finish": 8 * CORE + 16 * GIB,
}
# Seconds each step may take before it is stopped, and seconds it is expected to take. The film times come from the Wan
# team's own 1041.5 s for 40 steps on one H100 (two passes a step; the quick way is 4 single passes) plus loading and saving.
START = {"fetch": 60, "film": 900, "cut": 300, "finish": 60}
LIMIT = {"fetch": 3500, "film-quick": 480, "film-fine": 2100, "cut": 900, "finish": 600}
EXPECT = {"fetch": 1800, "film-quick": 90, "film-fine": 1080, "cut": 120, "finish": 90}
EXPECT_START = {"fetch": 0, "film": 240, "cut": 60, "finish": 15}
LINGER = 30  # a machine stays up this long after its last clip

HOLD_BACK = 0.5  # a clip that scores above this in the "safe to show" check is not brought back


class LimitReached(Exception):
    pass


class Purse:
    """Counts what has been spent, always rounding up: the whole wait is charged, even time spent queueing."""

    def __init__(self, path: Path, limit: float):
        self.path, self.limit = path, limit
        self.entries = json.loads(path.read_text()) if path.exists() else []

    @property
    def spent(self) -> float:
        return sum(e["usd"] for e in self.entries)

    def run(self, step: str, limit_key: str, call, label: str):
        """make the call only if even its worst case stays inside the limit"""
        seconds = LIMIT[limit_key] + START[step] + LINGER
        worst = seconds * RATE[step]
        if self.spent + worst > self.limit:
            raise LimitReached(f"{label} could cost up to ${worst:.2f}; ${self.spent:.2f} of ${self.limit:.2f} is already counted")
        began = time.monotonic()
        try:
            return call(LIMIT[limit_key] + START[step])
        finally:
            usd = (time.monotonic() - began + LINGER) * RATE[step]
            self.entries.append({"what": label, "usd": round(usd, 4)})
            self.path.write_text(json.dumps(self.entries, indent=1))


def expected(shots: list[str], takes: int, quality: str, fetch: bool) -> float:
    n = len(shots) * takes
    total = n * sum(EXPECT[k] * RATE[r] for r, k in (("film", f"film-{quality}"), ("cut", "cut"), ("finish", "finish")))
    total += n * sum(LINGER * RATE[r] for r in ("film", "cut", "finish")) + sum(EXPECT_START[r] * RATE[r] for r in ("film", "cut", "finish"))
    return total + (EXPECT["fetch"] * RATE["fetch"] if fetch else 0)


class AtModal:
    """the real thing"""

    def __init__(self, quality: str):
        import worker

        self.worker, self.camera = worker, worker.Camera(quality=quality)

    def __enter__(self):
        self.running = self.worker.app.run()
        self.running.__enter__()
        return self

    def __exit__(self, *why):
        return self.running.__exit__(*why)

    @staticmethod
    def _wait(job, seconds: int):
        try:
            return job.get(timeout=seconds)
        except BaseException:  # also Ctrl-C: never leave a paid machine running
            job.cancel(terminate_containers=True)
            raise

    def fetch(self, seconds):
        return self._wait(self.worker.fetch_models.spawn(), seconds)

    def film(self, seconds, *args):
        return self._wait(self.camera.film.spawn(*args), seconds)

    def cut(self, seconds, *args):
        return self._wait(self.worker.cut_out.spawn(*args), seconds)

    def finish(self, seconds, *args):
        return self._wait(self.worker.finish.spawn(*args), seconds)


def make(backend, purse: Purse, stills: dict[str, bytes], shots: list[str], seeds: list[int], quality: str, out: Path) -> LimitReached | None:
    """Film everything first, then cut everything out, then finish everything: each machine starts only once. When the limit
    is near, what is already filmed is still finished if that fits."""
    stopped = None

    def step(kind, limit_key, label, call):
        nonlocal stopped
        try:
            return purse.run(kind, limit_key, call, label)
        except LimitReached as why:
            stopped = stopped or why
            return None

    if step("fetch", "fetch", "models", backend.fetch) is None:
        return stopped
    filmed, cut = [], []
    for name, seed in ((n, seed) for seed in seeds for n in shots):
        take, ends = f"{name}-{quality}-{seed}", (stills[SHOTS[name].first], stills[SHOTS[name].last])
        got = step("film", f"film-{quality}", f"{take}: film", lambda t: backend.film(t, name, take, *ends, seed))
        if got is None:
            break
        filmed.append(({"take": take, "clip": name, "seed": seed, "quality": quality, **got}, ends))
        print(f"{take}: filmed  (${purse.spent:.2f} counted so far)")
    for row, ends in filmed:
        got = step("cut", "cut", f"{row['take']}: cut-out", lambda t: backend.cut(t, row["take"], *ends))
        if got is None:
            break
        row.update(got)
        if row["exposure_clip"] > max(HOLD_BACK, row["exposure_pictures"] + 0.15):
            row["held_back"] = "the check says she may not be dressed in every frame"
        cut.append((row, ends))
    for row, ends in cut:
        take = row["take"]
        if "held_back" not in row:
            got = step("finish", "finish", f"{take}: finish", lambda t: backend.finish(t, row["clip"], take, *ends))
            if got is None:
                break
            report, files = got
            row.update(report)
            (out / "takes" / take).mkdir(parents=True, exist_ok=True)
            for file, data in files.items():
                (out / "takes" / take / Path(file).name).write_bytes(data)
        with (out / "takes.jsonl").open("a") as log:
            log.write(json.dumps(row) + "\n")
        print(f"{take}: {row.get('held_back') or row['warnings'] or 'ok'}  (${purse.spent:.2f} counted so far)")
    return stopped


def choose(out: Path, stills: Path, woman: str, picks: dict[str, str]) -> Path:
    """a page to try the chosen takes on: the newest take of each clip, unless picked by name"""
    rows = [json.loads(x) for x in (out / "takes.jsonl").read_text().splitlines()]
    good = {r["take"]: r for r in rows if "files" in r}
    for clip, take in picks.items():
        if good.get(take, {}).get("clip") != clip:
            raise SystemExit(f"{take} is not a finished take of {clip}")
    chosen = {r["clip"]: r for r in good.values()}
    chosen.update({clip: good[take] for clip, take in picks.items()})
    page = out / "preview"
    page.mkdir(exist_ok=True)
    clips = {}
    for clip, r in chosen.items():
        clips[clip] = {"seconds": r["frames"] / r["fps"], "take": r["take"]}
        for file in r["files"]:
            shutil.copy(out / "takes" / r["take"] / file, page / file)
    for look in LOOKS:
        shutil.copy(stills / f"{woman}-{look}.webp", page / f"{look}.webp")
    for file in ("player.js", "preview.html"):
        shutil.copy(HERE / file, page / file)
    (page / "clips.json").write_text(json.dumps({"looks": LOOKS, "clips": clips}, indent=1))
    return page


def main(argv=None, backend=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--woman", default="vera", help="an INVENTED woman with three looks in the looks folder; never a real one")
    p.add_argument("--looks-dir", type=Path, default=LOOKS_DIR)
    p.add_argument("--shots", nargs="+", choices=list(SHOTS), default=list(SHOTS))
    p.add_argument("--takes", type=int, default=1)
    p.add_argument("--seed", type=int, default=1, help="the first take's number; the next takes count up from it")
    p.add_argument("--quality", choices=("quick", "fine"), default="quick", help="quick: 4 steps. fine: 40 steps, about 12 times the film time")
    p.add_argument("--max-usd", type=float, default=6.0, help="stop before a step that could take the total past this")
    p.add_argument("--out", type=Path, default=HERE / "out")
    p.add_argument("--pick", nargs="*", default=[], metavar="CLIP=TAKE", help="which take the preview page uses")
    p.add_argument("--preview-only", action="store_true", help="only build the preview page again; costs nothing")
    p.add_argument("--go", action="store_true", help="really run it, and spend")
    a = p.parse_args(argv)

    picks = dict(x.split("=", 1) for x in a.pick)
    a.out.mkdir(parents=True, exist_ok=True)
    if a.preview_only:
        print("preview:", choose(a.out, a.looks_dir, a.woman, picks))
        return 0
    stills = {look: (a.looks_dir / f"{a.woman}-{look}.webp").read_bytes() for look in LOOKS}
    purse = Purse(a.out / "spent.json", a.max_usd)
    first_time = not purse.entries
    guess = expected(a.shots, a.takes, a.quality, first_time)
    print(f"{len(a.shots) * a.takes} clip(s), {a.quality}: about ${guess:.2f}. Counted before: ${purse.spent:.2f}. Limit: ${a.max_usd:.2f}.")
    if not a.go:
        for name in a.shots:
            print(f"\n{name}: {SHOTS[name].first} -> {SHOTS[name].last}, {SHOTS[name].seconds:.1f} s\n  {SHOTS[name].prompt}")
        print("\nNothing was run. Add --go to run it.")
        return 0

    with backend or AtModal(a.quality) as there:
        stopped = make(there, purse, stills, a.shots, [a.seed + i for i in range(a.takes)], a.quality, a.out)
    log = a.out / "takes.jsonl"
    if log.exists() and any("files" in json.loads(x) for x in log.read_text().splitlines()):
        print("preview:", choose(a.out, a.looks_dir, a.woman, picks))
    if stopped:
        print(f"Stopped before spending more: {stopped}. Raise --max-usd to go on.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
