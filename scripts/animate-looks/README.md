# One invented woman: outfits, cut-out and animated clips

`recipes/dana30.json` holds everything that was asked of the models, in order: every prompt, the unwanted words, the seed,
the model and the settings. `run.py` works through it.

| Kind of step | What it does | Starts from |
| --- | --- | --- |
| `picture` | invents her, from words only (Z-Image or Qwen-Image) | nothing |
| `outfit` | the same woman in other clothes (Qwen-Image-Edit) | the base picture |
| `cutout` | takes the background away and lines the outfits up with the base | all her pictures |
| `clip` | a small movement or one full turn, in one outfit, background removed | the cut-out |
| `change` | one outfit into the next: a hard cut from her turn in the first to her turn in the second (no model) | two turns |

**Only for invented, clearly adult women, dressed in every frame. Never for a real woman's photos.** She turns round
and wears the next outfit, she never undresses. The clips keep the "AI-generated" label her pictures have.

## Set up, once

1. `pip install modal pillow` and Python 3.13 on the computer that starts it (the models run at Modal).
2. Sign in to Modal there. A token never goes into a file here.
3. In Modal, under Settings, Usage & Billing, set the workspace budget. That is the hard stop. `--max-usd` is a second one.

## Use

```
python run.py recipes/dana30.json                                          # all steps, words and prices; contacts nobody
python run.py recipes/dana30.json --steps base --seeds 1 2 3 4 --go        # four base pictures to choose from
python run.py recipes/dana30.json --steps everyday ski evening cutout --go # the outfits, cut out
python run.py recipes/dana30.json --steps ski-idle --go                    # one test clip: shows the real price and time
python -m http.server -d out/dana30/preview                                # look at the clips
```

Everything lands in `out/<name>/`: `pictures/<step>-<seed>.png`, `looks/<look>.webp`, `clips/<step>-<quality>-<seed>/`, and
`log.jsonl` with the words and settings behind every result. **The seed in the recipe is the chosen one**: after trying
`--seeds`, write the best number there and the next steps use it.

**Another woman:** copy the recipe, change `name` and the description in the base prompt, make base pictures, choose one.
**Another outfit:** add an `outfit` step, name it in the cut-out's `needs`, and add its clips. No clothes in the colour of the
`backdrop`, and none as pale grey as the studio.

A person must look at every picture and at the strip of nine moments of each clip before anything goes on a page: the
automatic check only catches the obvious, and what it doubts is held back. `quick` (4 steps) is full size, so a good take is
finished as it is; `fine` (40 steps) is a different take and costs about 12 times the filming.

## How it works

| Step | File | Where |
| --- | --- | --- |
| The words, seeds and settings | `recipes/` | |
| The sizes everything shares | `shots.py` | |
| Pictures and their cut-out | `worker.py` | H100, L4 |
| Film: Wan 2.2 I2V-A14B, given the first and the last picture | `models.py`, `worker.py` | H100 (an L4 is too small) |
| Put the original pictures back as the first and last frame | `finish.py`, `lock_ends` | |
| Cut out: SAM 2.1 follows her, ViTMatte does hair and edges | `models.py` | L4 |
| Calm the edges, take the blue out, encode | `finish.py` | processor only |
| Spending, takes, preview | `run.py` | here |
| Play on a page | `player.js`, `preview.html` | browser |

A clip is an ordinary H.264 or AV1 video, colour in the top half, transparency in the bottom half. `player.js` joins them on
a canvas, because Safari and Chrome share no transparent video format.

All models are Apache 2.0. MatAnyone 2 and VideoMaMa cut out well too, but their licences forbid commercial use.

## What real runs showed (2026-12-24)

- Pictures and outfits: $0.08 to $0.17 each. Four pictures cut out: about $0.05. One quick clip: about $0.34, all in.
- **`quick` ignores the unwanted words** (it runs without guidance). So the prompt itself must say that she is fully clothed in
  every frame, and the check on every frame matters.
- The film model cannot change an outfit well by itself. Asked to let the cloth ripple, it faded between the two pictures with a
  double image; asked for a turn, it made a good turn but changed the clothes in patches. So each outfit gets its own turn and
  `change` cuts between them in mid-movement. One turn per outfit is enough for every pair.
- Some light grey studio background stays between blonde curls after the cut-out.

- Repainting the studio background light blue before the cut-out made her hair look painted and left a blue rim.

- The cut must fall while she is seen from behind (`between` in the recipe, frames 24 to 37 for these turns); near the front it
  jerks. Cutting again costs nothing: `finish.join_turns` runs on any computer with ffmpeg.

Not tried: `fine`, Safari, phones.
