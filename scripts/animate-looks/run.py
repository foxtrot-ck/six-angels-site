"""Take one invented woman through a recipe: base picture, outfits, cut-out, animated clips.

    python run.py recipes/dana30.json                              every step with its words and price; contacts nobody
    python run.py recipes/dana30.json --steps ski evening --go     really do these steps, and spend
    python run.py recipes/dana30.json --steps base --seeds 1 2 3 4 --go      four to choose from

Every prompt, seed, model and setting is in the recipe. The seed written there is the chosen one: a step uses that picture or
clip from the steps it needs. For another woman, copy the recipe and change its name and words. Look at the results of one
step before you start the next. The spending limit counts every run into the same --out folder together.
"""
import argparse
import json
import shutil
import sys
import time
from pathlib import Path

from shots import FRAMES

HERE = Path(__file__).parent

# Modal's prices per second, read on modal.com/pricing on 2026-12-24: card, processor core, GiB of memory
H100, A100, CORE, GIB = 0.001192, 0.000608, 0.0000131, 0.00000222
RATE = {
    "fetch": 4 * CORE + 64 * GIB,
    "paint": H100 + 4 * CORE + 96 * GIB,
    "film": H100 + 4 * CORE + 96 * GIB,
    "cut": A100 + 2 * CORE + 16 * GIB,  # the dearest of worker.CUT_CARDS; usually it is an L4 at a third of that
    "finish": 8 * CORE + 16 * GIB,
}
# Seconds each part may take before it is stopped (START to load, LIMIT to work), and what it is expected to take.
# Measured on 2026-12-24, on 19 pictures and one quick clip. Only film-fine is still a guess: the Wan team's own 1041.5 s for
# 40 steps on one H100.
START = {"fetch": 60, "paint": 600, "film": 600, "cut": 300, "finish": 60}
LIMIT = {"fetch": 3500, "paint": 300, "film-quick": 300, "film-fine": 2100, "cut": 900, "finish": 600}
EXPECT = {"paint": 60, "film-quick": 100, "film-fine": 1080, "cut": 35, "finish": 50}
EXPECT_START = {"paint": 45, "film": 60, "cut": 30, "finish": 5}
LINGER = 30  # a machine stays up this long after its last job

KINDS = {"picture": {"z-image", "qwen-image"}, "outfit": {"qwen-image-edit"}, "cutout": {"sam-2.1 + vitmatte"}, "clip": {"wan-2.2"}, "change": {"cut"}}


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


def read_recipe(path: Path) -> dict:
    """the recipe, or a plain sentence about what is wrong with it"""
    recipe = json.loads(path.read_text())
    steps: dict[str, dict] = {}
    for s in recipe["steps"]:
        name, kind = s["id"], s["kind"]

        def need(ok, what):
            if not ok:
                raise SystemExit(f"{path.name}, step {name}: {what}")

        need(name not in steps, "the id is used twice")
        need(kind in KINDS and s["model"] in KINDS[kind], f"{kind} with {s['model']} is not possible")
        need(all(n in steps for n in s["needs"]), "it needs a step that does not come before it")
        kinds = [steps[n]["kind"] for n in s["needs"]]
        if kind == "picture":
            need(not kinds, "a picture is made from words only")
            need("adult woman" in s["prompt"] and "invented" in s["prompt"], "say that she is an invented adult woman")
        if kind == "outfit":
            need(kinds in (["picture"], ["outfit"]), "it needs exactly one picture")
        if kind in ("picture", "outfit"):
            need("opaque" in s["prompt"], "say that her clothes are opaque")
        if kind == "cutout":
            need(kinds and set(kinds) <= {"picture", "outfit"}, "it needs pictures")
        if kind == "clip":
            need(kinds == ["cutout"], "it needs exactly the cut-out")
            looks = steps[s["needs"][0]]["needs"]
            need(s["settings"]["first"] in looks and s["settings"]["last"] in looks, "first and last must be looks that are cut out")
            need(s["settings"]["quality"] in ("quick", "fine"), "quality is quick or fine")
            need((s["settings"]["frames"] - 1) % 4 == 0, f"frames must be a multiple of 4, plus 1 ({FRAMES} is best)")
            need("adult woman" in s["prompt"] and "fully clothed in every frame" in s["prompt"], "say that she is an adult woman, fully clothed in every frame")
        if kind == "change":
            need(kinds == ["clip", "clip"], "it needs two clips: the same turn in the first and in the second outfit")
            need(all(steps[n]["settings"]["first"] == steps[n]["settings"]["last"] for n in s["needs"]), "a turn starts and ends in the same look")
        if kind not in ("cutout", "change"):
            need("nudity" in s["unwanted"] and "child" in s["unwanted"], "keep nudity and child among the unwanted words")
        steps[name] = s
    return {**recipe, "steps": steps}


def parts(step: dict) -> list[tuple[str, str]]:
    """the machines a step uses: (rate, limit)"""
    if step["kind"] == "clip":
        return [("film", f"film-{step['settings']['quality']}"), ("cut", "cut"), ("finish", "finish")]
    if step["kind"] == "change":
        return [("finish", "finish")]
    return [("cut", "cut")] if step["kind"] == "cutout" else [("paint", "paint")]


def expected(steps: list[dict], times: int = 1) -> float:
    """what these steps should cost together; the first use of each machine also pays for its start"""
    usd, up = 0.0, set()
    for s in steps:
        for rate, limit in parts(s):
            usd += times * EXPECT[limit] * RATE[rate]
            machine = (rate, s["model"], s["kind"] == "cutout")
            if machine not in up:
                usd += (EXPECT_START[rate] + LINGER) * RATE[rate]
                up.add(machine)
    return usd


class AtModal:
    """the real thing"""

    def __init__(self):
        import worker

        self.worker = worker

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

    def fetch(self, seconds, pictures: bool):
        """the picture models lean on the others' check and cut-out models, so those always come first"""
        self._wait(self.worker.fetch_models.spawn(), seconds)
        if pictures:
            self._wait(self.worker.fetch_picture_models.spawn(), seconds)

    def paint(self, seconds, model, *args):
        return self._wait(self.worker.Painter(model=model).paint.spawn(*args), seconds)

    def cut_pictures(self, seconds, pictures):
        return self._wait(self.worker.cut_pictures.spawn(pictures), seconds)

    def film(self, seconds, quality, *args):
        return self._wait(self.worker.Camera(quality=quality).film.spawn(*args), seconds)

    def cut(self, seconds, *args):
        return self._wait(self.worker.cut_out.spawn(*args), seconds)

    def finish(self, seconds, *args):
        return self._wait(self.worker.finish.spawn(*args), seconds)

    def join(self, seconds, *args):
        return self._wait(self.worker.join.spawn(*args), seconds)


class Run:
    """one woman's folder: pictures/<step>-<seed>.png, looks/<look>.webp, clips/<step>-<quality>-<seed>/, log.jsonl"""

    def __init__(self, recipe: dict, backend, purse: Purse, out: Path):
        self.recipe, self.steps, self.backend, self.purse, self.out = recipe, recipe["steps"], backend, purse, out

    def log(self, step: dict, seed: int, report: dict):
        """what was asked and what came of it, so any result can be made again"""
        with (self.out / "log.jsonl").open("a") as f:
            f.write(json.dumps({**step, "seed": seed, "result": report}, ensure_ascii=False) + "\n")
        print(f"{step['id']}-{seed}: {report.get('held_back') or report.get('warnings') or 'ok'}  (${self.purse.spent:.2f} counted so far)")

    def picture(self, name: str) -> Path:
        return self.out / "pictures" / f"{name}-{self.steps[name]['seed']}.png"

    def look(self, name: str) -> Path:
        return self.out / "looks" / f"{name}.webp"

    def film_file(self, name: str) -> Path:
        s = self.steps[name]
        return self.out / "clips" / f"{name}-{s['settings']['quality']}-{s['seed']}" / f"{name}.mp4"

    def missing(self, step: dict) -> list[Path]:
        """the files a step starts from that are not there yet"""
        if step["kind"] == "clip":
            files = [self.look(step["settings"][end]) for end in ("first", "last")]
        elif step["kind"] == "change":
            files = [self.film_file(n) for n in step["needs"]]
        else:
            files = [self.picture(n) for n in step["needs"]]
        return [f for f in files if not f.exists()]

    def paint(self, step: dict, seed: int):
        given = [self.picture(n).read_bytes() for n in step["needs"]]
        report, data = self.purse.run("paint", "paint", lambda t: self.backend.paint(
            t, step["model"], step["prompt"], step["unwanted"], seed, step["settings"], given), f"{step['id']}-{seed}")
        if data:
            (self.out / "pictures").mkdir(exist_ok=True)
            (self.out / "pictures" / f"{step['id']}-{seed}.png").write_bytes(data)
        self.log(step, seed, report)

    def cutout(self, step: dict):
        raw = {n: self.picture(n).read_bytes() for n in step["needs"]}
        report, files = self.purse.run("cut", "cut", lambda t: self.backend.cut_pictures(t, raw), step["id"])
        (self.out / "looks").mkdir(exist_ok=True)
        for look in raw:
            self.look(look).unlink(missing_ok=True)  # never leave an older cut-out beside new ones
        for look, data in files.items():
            self.look(look).write_bytes(data)
        self.log(step, step["seed"], {**report, "from": {n: self.steps[n]["seed"] for n in raw}})

    def clips(self, jobs: list[tuple[dict, int]]):
        """Film everything first, then cut everything out, then finish everything: each machine starts only once. When the
        limit is near, what is already filmed is still finished if that fits."""
        back, why, filmed, cut = self.recipe["backdrop"], None, [], []
        for step, seed in jobs:
            s = step["settings"]
            take, ends = f"{step['id']}-{s['quality']}-{seed}", [self.look(s[e]).read_bytes() for e in ("first", "last")]
            try:
                got = self.purse.run("film", f"film-{s['quality']}", lambda t: self.backend.film(
                    t, s["quality"], step["prompt"], step["unwanted"], seed, s["frames"], take, *ends, back), f"{take}: film")
            except LimitReached as stop:
                why = stop
                break
            filmed.append((step, seed, take, ends, {"film": got}))
        for step, seed, take, ends, report in filmed:
            try:
                report["cut"] = self.purse.run("cut", "cut", lambda t: self.backend.cut(t, take, *ends, back), f"{take}: cut-out")
            except LimitReached as stop:
                why = why or stop
                break
            if "held_back" in report["cut"]:
                self.log(step, seed, {**report, "take": take, "held_back": report["cut"]["held_back"]})
            else:
                cut.append((step, seed, take, ends, report))
        for step, seed, take, ends, report in cut:
            s = step["settings"]
            try:
                done, files = self.purse.run("finish", "finish", lambda t: self.backend.finish(
                    t, step["id"], take, s["fps"], s["first"] != s["last"], *ends, back), f"{take}: finish")
            except LimitReached as stop:
                why = why or stop
                break
            (self.out / "clips" / take).mkdir(parents=True, exist_ok=True)
            for file, data in files.items():
                (self.out / "clips" / take / Path(file).name).write_bytes(data)
            self.log(step, seed, {**report, **done, "take": take})
        if why:
            raise why

    def change(self, step: dict):
        """one outfit into the next: cut from her turn in the first to her turn in the second"""
        turns = [self.film_file(n).read_bytes() for n in step["needs"]]
        report, files = self.purse.run("finish", "finish", lambda t: self.backend.join(
            t, step["id"], step["settings"]["fps"], *turns, step["settings"]["between"]), step["id"])
        take = f"{step['id']}-{'-'.join(str(self.steps[n]['seed']) for n in step['needs'])}"
        (self.out / "clips" / take).mkdir(parents=True, exist_ok=True)
        for file, data in files.items():
            (self.out / "clips" / take / Path(file).name).write_bytes(data)
        self.log(step, step["seed"], {**report, "take": take})

    def preview(self) -> Path | None:
        """a page to try the chosen clips on"""
        rows = [json.loads(x) for x in (self.out / "log.jsonl").read_text().splitlines()]
        clips = {r["id"]: r for r in rows if "files" in r["result"] and r["id"] in self.steps and r["seed"] == self.steps[r["id"]]["seed"]}
        if not clips:
            return None
        page = self.out / "preview"
        page.mkdir(exist_ok=True)
        looks = [n for s in self.steps.values() if s["kind"] == "cutout" for n in s["needs"]]
        used = {self.steps[n]["settings"]["first"] for r in clips.values() for n in ([r["id"]] if r["kind"] == "clip" else r["needs"])}
        used |= {r["settings"]["last"] for r in clips.values() if r["kind"] == "clip"}
        looks = [n for n in looks if n in used]
        for r in clips.values():
            for file in r["result"]["files"]:
                shutil.copy(self.out / "clips" / r["result"]["take"] / file, page / file)
        for look in looks:
            shutil.copy(self.look(look), page / f"{look}.webp")
        for file in ("player.js", "preview.html"):
            shutil.copy(HERE / file, page / file)
        about = {c: {"seconds": r["result"]["frames"] / r["result"]["fps"], "take": r["result"]["take"]} for c, r in clips.items()}
        (page / "clips.json").write_text(json.dumps({"looks": looks, "clips": about}, indent=1))
        return page


def main(argv=None, backend=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("recipe", type=Path)
    p.add_argument("--steps", nargs="+", metavar="ID", help="which steps; with --go you must name them")
    p.add_argument("--seeds", nargs="+", type=int, help="try these instead of the recipe's seed; then write the best one in the recipe")
    p.add_argument("--max-usd", type=float, default=6.0, help="stop before a step that could take the total past this")
    p.add_argument("--out", type=Path, default=HERE / "out")
    p.add_argument("--go", action="store_true", help="really run it, and spend")
    a = p.parse_args(argv)

    recipe = read_recipe(a.recipe)
    unknown = set(a.steps or []) - set(recipe["steps"])
    if unknown:
        p.error(f"no such step: {', '.join(sorted(unknown))}. There are: {', '.join(recipe['steps'])}")
    if a.go and not a.steps:
        p.error("with --go, name the --steps: look at one step's results before you pay for the next")
    todo = [s for s in recipe["steps"].values() if not a.steps or s["id"] in a.steps]
    out = a.out / recipe["name"]
    out.mkdir(parents=True, exist_ok=True)
    purse = Purse(a.out / "spent.json", a.max_usd)
    times = len(a.seeds or [1])
    if not a.go:
        for s in todo:
            print(f"\n## {s['id']}: {s['title']}  ({s['kind']}, {s['model']}, seed {s['seed']}, about ${expected([s], times):.2f} on its own)")
            print("needs:", ", ".join(s["needs"]) or "nothing", "| settings:", json.dumps(s["settings"]))
            if s["prompt"]:
                print(f"prompt: {s['prompt']}\nunwanted: {s['unwanted']}")
    print(f"\nTogether about ${expected(todo, times):.2f}. Counted before: ${purse.spent:.2f}. Limit: ${a.max_usd:.2f}.")
    if not a.go:
        print("Nothing was run. Add --go and name the --steps to run them.")
        return 0

    run = Run(recipe, backend, purse, out)
    pictures = [s for s in todo if s["kind"] in ("picture", "outfit")]
    try:
        # check what the first steps start from before anything is paid for; what this run makes itself is checked on the way
        made = {s["id"] for s in todo}
        for s in todo:
            if not made & set(s["needs"]):
                _have(run, s)
        run.backend = backend or AtModal()
        with run.backend:
            purse.run("fetch", "fetch", lambda t: run.backend.fetch(t, bool(pictures)), "models")
            for s in pictures:
                _have(run, s)
                for seed in a.seeds or [s["seed"]]:
                    run.paint(s, seed)
            for s in todo:
                if s["kind"] == "cutout":
                    _have(run, s)
                    run.cutout(s)
            clips = [s for s in todo if s["kind"] == "clip"]
            for s in clips:
                _have(run, s)
            if clips:
                run.clips([(s, seed) for s in clips for seed in a.seeds or [s["seed"]]])
            for s in todo:
                if s["kind"] == "change":
                    _have(run, s)
                    run.change(s)
    except LimitReached as why:
        print(f"Stopped before spending more: {why}. Raise --max-usd to go on.", file=sys.stderr)
        return 2
    page = run.preview()
    print(f"${purse.spent:.2f} counted. Results: {out}" + (f"\nPreview: {page}" if page else ""))
    return 0


def _have(run: Run, step: dict):
    gone = run.missing(step)
    if gone:
        raise SystemExit(f"{step['id']} needs {', '.join(map(str, gone))}, which is not there. Run that step first, or it was held back.")


if __name__ == "__main__":
    sys.exit(main())
