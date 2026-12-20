# 6 Angels: example profile photos

**AI-generated, no real person.** Every woman in these pictures is invented. None of them is, or is modelled on, a real
person, and none is one of 6 Angels' own women. They stand in for the club's invented example profiles
(`clubs/six-angels/examples.ts`) until a real woman is shown, and every page that shows them carries the
"KI-generiert" / "AI-generated" label.

- Model: ByteDance Seedream 5.5 through NanoGPT: `bytedance/seedream-v5.5` (text to image, the portrait) and
  `bytedance/seedream-v5.5/edit` (the three-quarter and the full-length or seated shot, with her portrait as the
  reference, so she stays the same person).
- Date: 2026-12-09.
- 18 generated, 18 kept, 0 discarded or retried. Cost USD 0.456 (6 × 0.020 + 12 × 0.028).
- Files: `<name>-1.webp` (portrait), `-2` (three-quarter), `-3` (full length or seated), 912 × 1140 (4:5, the model's
  1K output cropped to an exact 4:5), and an 800 × 1000 copy `<name>-<n>-800.webp`. WebP, quality 80.
- Reviewed one by one for artefacts (hands, eyes), for anyone who could read as under 25, and for a match with her
  other two pictures.

## Prompts

Every prompt ended with: *"Natural skin, minimal retouching, … shallow depth of field, muted warm film colour grade …
Non-explicit, tasteful, fully clothed. No text, no watermark."* and set her in a dim hotel room or apartment, warm low
lamp light, dark charcoal and brown background.

The portrait (text to image), per woman:

- **Mila (29)**: "Editorial head-and-shoulders portrait photograph of an invented adult Swiss woman, 29 years old, long
  straight dark brown hair parted in the middle, warm brown eyes, light olive skin with natural texture and faint
  freckles, slim build, wearing an elegant black silk slip evening dress with thin straps, small gold stud earrings."
- **Lea (33)**: "… an invented adult Spanish woman, 33 years old, shoulder-length wavy black hair, dark brown eyes, warm
  tan Mediterranean skin …, curvy figure, wearing an elegant deep burgundy satin wrap evening dress with long sleeves,
  small gold hoop earrings."
- **Sanna (39)**: "… an invented adult German woman, 37 years old, chin-length straight ash-blonde bob, blue-grey eyes,
  fair skin with natural texture and fine laugh lines, tall athletic build, wearing an elegant midnight-blue velvet
  evening dress with a high round neckline and long sleeves, small silver earrings."
- **Vera (31)**: "… an invented adult Brazilian woman, 31 years old, long voluminous dark brown curly hair, dark brown
  eyes, warm medium-brown skin …, curvy figure, wearing an elegant emerald-green satin one-shoulder evening dress, small
  gold earrings."
- **Noa (41)**: "… an invented adult Italian woman, 41 years old, long wavy auburn red hair worn loose over one shoulder,
  green eyes, fair warm skin with … light freckles and fine lines around the eyes, slender build, wearing an elegant
  champagne-coloured silk evening dress with a softly draped cowl neckline and wide straps, a thin gold necklace."
- **Ines (34)**: "… an invented adult French woman of West African descent, 34 years old, very short close-cropped
  natural black hair, dark brown eyes, deep dark brown skin …, athletic build, long neck, wearing an elegant black
  tailored tuxedo-style evening dress with satin lapels, large thin gold hoop earrings."

The other two (edit, her portrait as the reference): "The same woman as in the reference image (same face, same hair,
same eyes, same dress and jewellery), now a three-quarter length photograph: she stands …" and "… now a full-length
photograph: she sits …", each with one calm pose (by a window, a bookshelf, a fireplace, in a doorway; on a sofa, an
armchair, a bench, a chaise longue, a bar stool).
