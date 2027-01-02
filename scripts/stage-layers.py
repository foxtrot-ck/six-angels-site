# The home page's stage picture in three layers (clubs/six-angels/houses.ts, HERO_LAYERS): the curtain, the floor with the
# seats, and the women. For each shape it reads hero-stage-*.webp and writes hero-{curtain,floor,women}[-tall]-<width>.webp:
#
#   pip install numpy pillow opencv-python-headless onnxruntime
#   curl -LO https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-epoch_244.onnx    (973 MB, MIT)
#   python3 scripts/stage-layers.py BiRefNet-general-epoch_244.onnx wide
#   python3 scripts/stage-layers.py BiRefNet-general-epoch_244.onnx tall
#
# Nobody has to look at the picture for it: BiRefNet finds the women, and what they hide is filled from around them. A new
# picture needs its own SHAPES, FLOOR and CLEAN below.
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

model, kind = sys.argv[1:3]
ART = Path(__file__).resolve().parent.parent / "public/club-art/six-angels"
picture = Image.open(ART / {"wide": "hero-stage-2576.webp", "tall": "hero-stage-tall-1080.webp"}[kind]).convert("RGB")


def women(im):
    """how much of each pixel is a woman, 0 to 1"""
    options = ort.SessionOptions()
    options.enable_cpu_mem_arena = options.enable_mem_pattern = False  # else it takes more than 15 GB
    session = ort.InferenceSession(model, options, providers=["CPUExecutionProvider"])
    x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    y = 1 / (1 + np.exp(-session.run(None, {session.get_inputs()[0].name: x})[-1][0, 0]))
    return np.asarray(Image.fromarray((y * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC), np.float32) / 255


I = np.asarray(picture, np.float32) / 255
H, W = I.shape[:2]
a = np.clip((women(picture) - .04) / .92, 0, 1)
S = H / 900  # the shapes below were read off a 900px tall copy


def blur(x, s):
    """a soft one is made small, blurred and made large again: the same to the eye, and quick"""
    sigma, k = s * S, max(1, int(s * S / 4))
    small = cv2.resize(x, (W // k, H // k), interpolation=cv2.INTER_AREA) if k > 1 else x
    small = cv2.GaussianBlur(small, (0, 0), sigma / k)
    return cv2.resize(small, (W, H), interpolation=cv2.INTER_LINEAR) if k > 1 else small


# the seats and the see-through boxes, as loose shapes with soft edges: the cloth around them comes along unseen
SHAPES = {
    "wide": [[(178, 352), (490, 352), (490, 690), (178, 690)], [(915, 432), (1068, 432), (1068, 680), (915, 680)],
             [(560, 505), (885, 505), (885, 690), (560, 690)], [(1130, 440), (1266, 440), (1266, 740), (1130, 740)]],
    "tall": [[(5, 348), (215, 348), (215, 690), (5, 690)], [(390, 430), (495, 430), (495, 680), (390, 680)],
             [(170, 462), (390, 462), (390, 690), (170, 690)], [(335, 425), (400, 425), (400, 600), (335, 600)], [(425, 515), (520, 515), (520, 760), (425, 760)]],
}[kind]
FLOOR = 603  # where the cloth meets the boards
CLEAN = (150, 288)  # rows with nothing but cloth, from edge to edge

seats = np.zeros((H, W), np.float32)
for s in SHAPES:
    cv2.fillPoly(seats, [np.int32(np.array(s) * S)], 1)
ys = np.arange(H, dtype=np.float32)[:, None] / S
floor = np.clip((ys - (FLOOR - 4)) / 8, 0, 1) * np.ones((1, W), np.float32)
floorA = np.maximum(floor, np.clip(blur(seats, 5) * 1.6, 0, 1))

# what the women hide: the average of what is around it, spread inwards
def spread(img, known):
    res = img * known[..., None]
    done = known.copy()
    acc = res.copy()
    for s in (4, 10, 24, 60, 140):
        k = blur(known, s)
        fill = blur(img * known[..., None], s) / np.maximum(k, 1e-4)[..., None]
        w = np.clip(k * 6, 0, 1) * (1 - done)
        acc += fill * w[..., None]
        done += w
    return acc / np.maximum(done, 1e-3)[..., None]

hidden = cv2.dilate((a > .02).astype(np.uint8), np.ones((int(7 * S),) * 2)).astype(np.float32)
behind = spread(I, 1 - hidden)

# the curtain, all the way down: its light from what is seen of it, its folds from the clean rows, mirrored downwards
y0, y1 = [int(v * S) for v in CLEAN]
fold = (I / np.maximum(blur(I, 26), .02))[y0:y1]
n = y1 - y0
idx = np.abs((np.arange(H) - y1 + 1))
idx = idx % (2 * n)
idx = np.where(idx < n, n - 1 - idx, idx - n)
folds = np.clip(fold[idx], .4, 2)
gone = np.clip(np.maximum(hidden, np.maximum(floor, (blur(seats, 5) > .02))), 0, 1)
light = spread(blur(I, 1), 1 - gone)
light = blur(light, 20)
g = np.clip(blur(gone, 6) * 2, 0, 1)[..., None]
curtain = I * (1 - g) + light * folds * g

# the women's own colours: take out what shines through at their edges
under = curtain * (1 - floorA[..., None]) + behind * floorA[..., None]
A = a[..., None]
F = np.where(A > .05, np.clip((I - (1 - A) * under) / np.maximum(A, .05), 0, 1), I)

def save(rgb, alpha, name, widths, q):
    x = (np.clip(rgb, 0, 1) * 255).round().astype(np.uint8)
    im = Image.fromarray(x if alpha is None else np.dstack([x, (alpha * 255).round().astype(np.uint8)]))
    for w in widths:
        im.resize((w, round(H * w / W)), Image.LANCZOS).save(ART / f"{name}-{w}.webp", quality=q, method=6, alpha_quality=90)

t = "-tall" if kind == "tall" else ""
ws = (720, 1080) if kind == "tall" else (1288, 2576)
save(curtain, None, "hero-curtain" + t, ws, 80)
save(behind, floorA, "hero-floor" + t, ws, 84)
save(F, a, "hero-women" + t, ws, 88)
back = F * A + under * (1 - A)
print(kind, "the layers put together differ from the picture by", round(float(np.abs(back - I).mean() * 255), 2), "of 255, at worst 1% of pixels", round(float(np.percentile(np.abs(back - I).max(2), 99) * 255), 1))
