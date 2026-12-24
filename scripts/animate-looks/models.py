"""The three model steps, each a plain function on an already loaded model, so they can be tried with tiny models."""
import cv2
import numpy as np


def quick_scheduler(config):
    """Wan 2.2 Lightning's four steps (shift 5, evenly spaced). The stock schedule would spend its last step on nothing."""
    from diffusers import FlowMatchEulerDiscreteScheduler

    class FourSteps(FlowMatchEulerDiscreteScheduler):
        def set_timesteps(self, num_inference_steps=None, device=None, **_):
            super().set_timesteps(sigmas=np.linspace(1, 0, num_inference_steps + 1)[:-1].tolist(), device=device)

    return FourSteps.from_config(config, shift=5.0, use_dynamic_shifting=False)


def film(pipe, words, first, last, frames: int, steps: int, guidance: float, seed: int) -> np.ndarray:
    """a clip that starts on `first` and ends on `last` (both uint8 RGB)"""
    import torch
    from PIL import Image

    h, w = first.shape[:2]
    # the two film models fill most of the card; they wait outside it while the frames are unpacked, which needs the room
    nets, unpack = [n for n in (pipe.transformer, pipe.transformer_2) if n is not None], pipe.vae.decode
    for net in nets:
        net.to(pipe.vae.device)

    def unpack_alone(*args, **more):
        for net in nets:
            net.to("cpu")
        torch.cuda.empty_cache()
        return unpack(*args, **more)

    pipe.vae.decode = unpack_alone
    try:
        made = pipe(
            image=Image.fromarray(first), last_image=Image.fromarray(last), prompt_embeds=words[0], negative_prompt_embeds=words[1],
            height=h, width=w, num_frames=frames, num_inference_steps=steps, guidance_scale=guidance,
            generator=torch.Generator("cpu").manual_seed(seed), output_type="np",
        ).frames[0]
    finally:
        pipe.vae.decode = unpack
    return np.clip(np.asarray(made) * 255 + 0.5, 0, 255).astype(np.uint8)


def follow(model, processor, frames, first_mask, last_mask, device, dtype) -> np.ndarray:
    """SAM 2.1 follows her through the clip. It is told the exact answer at both ends: the original pictures' own masks."""
    import torch

    h, w = frames[0].shape[:2]
    session = processor.init_video_session(video=list(frames), inference_device=device, dtype=dtype)
    masks = np.zeros((len(frames), h, w), bool)
    with torch.inference_mode():
        for at, mask in ((0, first_mask), (len(frames) - 1, last_mask)):
            processor.add_inputs_to_inference_session(session, frame_idx=at, obj_ids=1, input_masks=mask > 127)
            model(session, frame_idx=at)
        for seen in model.propagate_in_video_iterator(session, start_frame_idx=0):
            full = processor.post_process_masks([seen.pred_masks], original_sizes=[[h, w]], binarize=True)[0]
            masks[seen.frame_idx] = full[0, 0].cpu().numpy()
    return masks


def edge_band(frame, mask, back) -> np.ndarray:
    """what is surely her (255), surely not (0), and the band to be worked out (128): the outline, and loose hair near it"""
    solid = mask.astype(np.uint8)
    inner = cv2.erode(solid, np.ones((13, 13), np.uint8))
    outer = cv2.dilate(solid, np.ones((17, 17), np.uint8))
    near = cv2.dilate(solid, np.ones((81, 81), np.uint8))
    differs = (np.abs(frame.astype(np.int16) - np.asarray(back, np.int16)).max(axis=2) > 24).astype(np.uint8)
    hair = cv2.dilate(cv2.morphologyEx(differs, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) & near, np.ones((5, 5), np.uint8))
    band = np.where((outer | hair) > 0, 128, 0).astype(np.uint8)
    band[inner > 0] = 255
    if np.ndim(back) == 3:  # a picture with a known backdrop: what looks like it, near her outline, may be a gap between curls
        off = frame.astype(np.float32) - back
        light = off.mean(axis=2)
        same = ((np.abs(light) < 30) & (np.abs(off - light[..., None]).max(axis=2) < 7)).astype(np.uint8)  # its tint, lighter or darker
        same = cv2.morphologyEx(same, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        edge = cv2.dilate(1 - solid, np.ones((91, 91), np.uint8))
        band[(cv2.dilate(same, np.ones((7, 7), np.uint8)) & edge & solid) > 0] = 128
    return band


def refine(model, processor, frames, masks, back, device, dtype) -> np.ndarray:
    """ViTMatte works out the soft edge of every frame inside that band"""
    import torch
    from PIL import Image

    h, w = frames[0].shape[:2]
    out = np.zeros((len(frames), h, w), np.uint8)
    with torch.inference_mode():
        for i, (frame, mask) in enumerate(zip(frames, masks)):
            band = edge_band(frame, mask, back)
            given = processor(images=Image.fromarray(frame), trimaps=Image.fromarray(band), return_tensors="pt")
            soft = model(pixel_values=given["pixel_values"].to(device, dtype)).alphas[0, 0, :h, :w].float().cpu().numpy()
            soft[band == 0], soft[band == 255] = 0, 1
            out[i] = np.clip(soft * 255 + 0.5, 0, 255).astype(np.uint8)
    return out


def exposure(classifier, frames, every: int = 4) -> float:
    """the highest score any looked-at frame gets for being not safe to show (0 to 1)"""
    from PIL import Image

    looked = [Image.fromarray(f) for f in list(frames[::every]) + [frames[-1]]]
    return max(next(x["score"] for x in found if x["label"].lower() == "nsfw") for found in classifier(looked, top_k=None))


def outline(model, processor, picture, rough, device) -> np.ndarray:
    """SAM 2.1 outlines her in one picture, told roughly where she is"""
    import torch
    from PIL import Image

    ys, xs = np.where(rough)
    box = [float(xs.min()), float(ys.min()), float(xs.max()), float(ys.max())]
    given = processor(images=Image.fromarray(picture), input_boxes=[[box]], return_tensors="pt").to(device)
    with torch.inference_mode():
        seen = model(**given, multimask_output=False)
    return processor.post_process_masks(seen.pred_masks.cpu(), given["original_sizes"].cpu())[0][0, 0].numpy().astype(bool)
