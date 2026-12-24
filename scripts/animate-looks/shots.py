"""What to film: the picture geometry, the five clips and their words. No heavy imports, so every other file can use it."""
from dataclasses import dataclass

# The model's portrait size. Her cut-out (810 x 2490, public/club-art/six-angels/looks) stands inside it at (LEFT, TOP).
FRAME_W, FRAME_H = 720, 1280
FIG_W, FIG_H = 406, 1248
LEFT, TOP = (FRAME_W - FIG_W) // 2, (FRAME_H - FIG_H) // 2
# The finished clip keeps this part of the frame: wider than her cut-out, so a swinging coat is not cut off.
CROP_X, CROP_W = 80, 560

# Flat light blue behind her while the clip is made. Measured on Vera's three looks: none of her colours comes near it.
# (Her dress is green, so no green screen; a paler blue starts to match the ivory robe.)
BACKDROP = (168, 196, 226)

FRAMES = 81  # the length Wan 2.2 is made for; it must be a multiple of 4, plus 1

LOOKS = ("coat", "dress", "robe")  # top first, as in clubs/six-angels/looks.ts


@dataclass(frozen=True)
class Shot:
    name: str
    first: str
    last: str
    fps: int  # how fast the page plays it; the model itself thinks in 16 frames a second
    prompt: str

    @property
    def seconds(self) -> float:
        return FRAMES / self.fps


SCENE = (
    "Full-length studio fashion shot of an adult woman in her thirties, facing the camera, arms relaxed at her sides. "
)
END = " She is fully clothed in every frame. Locked camera, constant soft light, plain flat light blue background."

WORN = {
    "coat": "a long camel wool coat, closed and belted, over a green evening dress, with black heels",
    "dress": "a green evening dress to mid-calf, with black heels",
    "robe": "an ivory silk robe, closed and tied at the waist, ending just above the knee, barefoot",
}


def _idle(look: str, move: str) -> Shot:
    return Shot(
        f"{look}-idle", look, look, 24,
        f"{SCENE}She wears {WORN[look]}, the same throughout. {move} Then she returns to exactly the starting pose and "
        f"looks at the camera. Her feet stay planted.{END}",
    )


SHOTS = {
    s.name: s
    for s in (
        _idle("coat", "She breathes calmly and slowly turns her head slightly to one side. Her hair barely moves."),
        _idle("dress", "She breathes calmly, shifts her weight a little and tilts her head slightly, with a faint smile."),
        _idle("robe", "She breathes calmly, glances softly to one side and blinks. The silk barely moves."),
        Shot(
            "coat-dress", "coat", "dress", 32,
            f"{SCENE}Her camel coat smoothly becomes a green evening dress: the cloth ripples once from the shoulders to "
            "the hem, changes colour as it goes and settles as the dress, one garment blending straight into the other. "
            f"Calm expression, a small shift of weight, feet planted.{END}",
        ),
        Shot(
            "dress-robe", "dress", "robe", 32,
            f"{SCENE}Her green evening dress smoothly becomes a closed ivory silk robe, tied at the waist and ending just "
            "above the knee: the cloth ripples once, lightens from green to ivory and settles, one garment blending "
            f"straight into the other. Calm expression, feet planted.{END}",
        ),
    )
}

NEGATIVE = (
    "undressing, taking clothes off, opening clothes, falling clothes, bare torso, nudity, underwear, lingerie, sheer fabric, "
    "sexual pose, young-looking, teenager, second person, changing face, extra fingers, extra limbs, walking, "
    "camera movement, zoom, cut, flicker, changing light, shadow on the background, text, watermark"
)
