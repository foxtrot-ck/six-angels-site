"""The sizes everything shares. No heavy imports, so every other file can use it. The words are in recipes/."""

# The model's portrait size. Her cut-out (810 x 2490, public/club-art/six-angels/looks) stands inside it at (LEFT, TOP).
FRAME_W, FRAME_H = 720, 1280
FIG_W, FIG_H = 406, 1248
LEFT, TOP = (FRAME_W - FIG_W) // 2, (FRAME_H - FIG_H) // 2
# The finished clip keeps this part of the frame: wider than her cut-out, so a swinging arm or coat is not cut off.
CROP_X, CROP_W = 80, 560

# Flat light blue behind her while a clip is made; a recipe can name another. None of her clothes may come near it.
BACKDROP = (168, 196, 226)

FRAMES = 81  # the length Wan 2.2 is made for; it must be a multiple of 4, plus 1
