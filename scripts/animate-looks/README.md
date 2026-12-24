# Animate her three looks

Turns an invented woman's three still cut-outs (coat, dress, robe) into five short transparent clips: a small idle movement
for each look, and the change from one look to the next. The change back up the page is the same clip in reverse.

**Only for invented, clearly adult women, dressed in every frame. Never for a real woman's photos.** The clips keep the
"AI-generated" label her pictures have.

## Set up, once

1. `pip install modal pillow` and Python 3.13 on the computer that starts it (the models run at Modal).
2. Put `MODAL_TOKEN_ID` and `MODAL_TOKEN_SECRET` in the environment. Never in a file here.
3. In Modal, under Settings, Usage & Billing, set the workspace budget. That is the hard stop. `--max-usd` is a second one.

## Use

```
python run.py                          # the plan, the words and the price; contacts nobody
python run.py --shots coat-idle --go   # one test clip: shows the real price and time
python run.py --go                     # all five clips
python run.py --takes 3 --seed 2 --go  # more takes to choose from
python run.py --preview-only --pick coat-dress=coat-dress-quick-3
python -m http.server -d out/preview   # look at them
```

Each take gets a strip of nine moments (`out/takes/<take>/<clip>.jpg`). **A person must look at it before anything goes on a
page**: the automatic check only catches the obvious, and nothing measures whether the change looks good.

`quick` (4 steps) is full size, so a good take is finished as it is. `fine` (40 steps) is a different take, not a better copy
of the quick one, and costs about 12 times the filming.

## Make her pictures first

```
python pictures.py                                      # the plan, the words and the price
python pictures.py --women ada --go                     # one invented woman: dress, coat, robe
python run.py --woman ada --looks-dir pictures-out/looks
```

Qwen-Image-2512 makes her in the dress, Qwen-Image-Edit-2511 changes only the outfit, then she is cut out and the coat and
robe pictures are lined up with the dress one. `pictures-out/report-<seed>.json` says how far each had to be moved (`null`:
no match found, look at it). Pictures the automatic check doubts are held back. Invented adults only, dressed, and never a
real person's photo.

## How it works

| Step | File | Where |
| --- | --- | --- |
| The words, sizes and lengths | `shots.py` | |
| Film: Wan 2.2 I2V-A14B, given the first and the last picture | `models.py`, `worker.py` | H100 (an L4 is too small) |
| Put the original pictures back as the first and last frame | `finish.py`, `lock_ends` | |
| Cut out: SAM 2.1 follows her, ViTMatte does hair and edges | `models.py` | L4 |
| Calm the edges, take the blue out, encode | `finish.py` | processor only |
| Spending, takes, preview | `run.py` | here |
| Play on a page | `player.js`, `preview.html` | browser |

A clip is an ordinary H.264 or AV1 video, colour in the top half, transparency in the bottom half. `player.js` joins them on
a canvas, because Safari and Chrome share no transparent video format.

All models are Apache 2.0. MatAnyone 2 and VideoMaMa cut out well too, but their licences forbid commercial use.

## Not tried yet

At Modal only the animation models were downloaded; nothing was filmed and no picture was made. `test_animate.py` checks the chain on made-up shapes, and the model steps on tiny models with random
weights. Open until the first real clip: that the Lightning speed-up files load, real time and price, and how it looks. The
clips were played in Chrome only, not in Safari or on a phone.
