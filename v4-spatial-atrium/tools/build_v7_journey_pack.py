import json
import os
from PIL import Image, ImageFilter
import numpy as np

APP_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKSPACE_ROOT = os.path.dirname(APP_ROOT)
LEGACY_ASSETS = os.path.join(WORKSPACE_ROOT, "assets")
OUT_ROOT = os.path.join(APP_ROOT, "public", "journey")

STATIONS = [
    ("sc-01", "scene-01.jpg"),
    ("sc-02", "scene-02.jpg"),
    ("sc-03", "scene-03.jpg"),
    ("sc-04", "scene-04.jpg"),
    ("sc-05", "scene-05.jpg"),
]

TRANSITIONS = [
    ("t-01-02", "sc-01", "sc-02", 64),
    ("t-02-03", "sc-02", "sc-03", 64),
    ("t-03-04", "sc-03", "sc-04", 64),
    ("t-04-05", "sc-04", "sc-05", 64),
]


def fit_16_9(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    img = img.convert("RGB")
    src_w, src_h = img.size
    target_ratio = target_w / target_h
    src_ratio = src_w / src_h
    if abs(src_ratio - target_ratio) > 0.01:
        if src_ratio > target_ratio:
            new_w = int(src_h * target_ratio)
            left = (src_w - new_w) // 2
            img = img.crop((left, 0, left + new_w, src_h))
        else:
            new_h = int(src_w / target_ratio)
            top = (src_h - new_h) // 2
            img = img.crop((0, top, src_w, top + new_h))
    return img.resize((target_w, target_h), Image.Resampling.LANCZOS)


def build_architectural_depth_map(rgb_img: Image.Image) -> Image.Image:
    small = rgb_img.resize((384, 216), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.float32) / 255.0
    h, w, _ = arr.shape

    # 1. Ground-to-horizon perspective ramp (near = 1.0 at bottom, far = 0.15 near upper-mid)
    y_norm = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    ground_ramp = np.clip((y_norm - 0.25) / 0.75, 0.0, 1.0) ** 1.35

    # 2. Sky / bright distant background suppression (bright blue-white upper regions = far 0.0)
    luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    blue_bias = np.clip(arr[:, :, 2] - arr[:, :, 0] * 0.85, 0.0, 1.0)
    sky_mask = np.clip((luma - 0.72) * 3.2 + blue_bias * 1.4, 0.0, 1.0) * (1.0 - y_norm)

    # 3. Foreground structural contrast (dark columns / trees / railings pop forward)
    dark_struct = np.clip(0.58 - luma, 0.0, 0.58) * 0.75

    depth = np.clip(0.18 + ground_ramp * 0.72 + dark_struct - sky_mask * 0.55, 0.0, 1.0)
    depth_u8 = (depth * 255.0).astype(np.uint8)
    depth_img = Image.fromarray(depth_u8, mode="L").filter(ImageFilter.GaussianBlur(radius=4.5))
    return depth_img


def match_endpoint_tone(frame_arr: np.ndarray, ref_arr: np.ndarray, strength: float) -> np.ndarray:
    if strength <= 0.001:
        return frame_arr
    f_mean = frame_arr.mean(axis=(0, 1), keepdims=True)
    r_mean = ref_arr.mean(axis=(0, 1), keepdims=True)
    shifted = frame_arr + (r_mean - f_mean) * strength
    blended = shifted * (1.0 - strength * 0.45) + ref_arr * (strength * 0.45)
    return np.clip(blended, 0.0, 255.0)


def main():
    stations_dir = os.path.join(OUT_ROOT, "stations")
    trans_root = os.path.join(OUT_ROOT, "transitions")
    avatar_dir = os.path.join(OUT_ROOT, "avatar")
    os.makedirs(stations_dir, exist_ok=True)
    os.makedirs(trans_root, exist_ok=True)
    os.makedirs(avatar_dir, exist_ok=True)

    station_720_refs = {}
    manifest = {"version": "7.0.0", "stations": {}, "transitions": {}}

    for sc_id, filename in STATIONS:
        src_path = os.path.join(LEGACY_ASSETS, "images", filename)
        with Image.open(src_path) as raw:
            hd_img = fit_16_9(raw, 1920, 1080)
            out_webp = os.path.join(stations_dir, f"{sc_id}.webp")
            hd_img.save(out_webp, "WEBP", quality=86, method=4)

            depth_img = build_architectural_depth_map(hd_img)
            out_depth = os.path.join(stations_dir, f"{sc_id}-depth.webp")
            depth_img.save(out_depth, "WEBP", quality=80, method=4)

            ref_720 = hd_img.resize((1280, 720), Image.Resampling.LANCZOS)
            station_720_refs[sc_id] = np.asarray(ref_720, dtype=np.float32)

            mean_rgb = [int(x) for x in station_720_refs[sc_id].mean(axis=(0, 1))]
            manifest["stations"][sc_id] = {
                "image": f"/journey/stations/{sc_id}.webp",
                "depth": f"/journey/stations/{sc_id}-depth.webp",
                "meanRgb": mean_rgb,
                "kb": round(os.path.getsize(out_webp) / 1024, 1),
            }

    total_frame_bytes = 0
    for tr_id, from_sc, to_sc, target_count in TRANSITIONS:
        src_dir = os.path.join(LEGACY_ASSETS, "frames", tr_id)
        src_files = sorted(f for f in os.listdir(src_dir) if f.lower().endswith((".jpg", ".png", ".webp")))
        n_src = len(src_files)
        assert n_src >= 2, f"Not enough frames in {src_dir}"

        out_dir = os.path.join(trans_root, tr_id)
        os.makedirs(out_dir, exist_ok=True)
        for old in os.listdir(out_dir):
            if old.endswith(".webp"):
                os.remove(os.path.join(out_dir, old))

        indices = np.linspace(0, n_src - 1, target_count).round().astype(int)
        ref_start = station_720_refs[from_sc]
        ref_end = station_720_refs[to_sc]

        tr_bytes = 0
        for out_idx, src_idx in enumerate(indices, start=1):
            fp = os.path.join(src_dir, src_files[int(src_idx)])
            with Image.open(fp) as im:
                fr = fit_16_9(im, 1280, 720)
                arr = np.asarray(fr, dtype=np.float32)

                # Smooth endpoint tone-lock (first 5 & last 5 frames) -> 0% jump-cut flicker
                if out_idx <= 5:
                    w_start = (6 - out_idx) / 6.0 * 0.72
                    arr = match_endpoint_tone(arr, ref_start, w_start)
                elif out_idx > target_count - 5:
                    w_end = (out_idx - (target_count - 5)) / 6.0 * 0.72
                    arr = match_endpoint_tone(arr, ref_end, w_end)

                final_im = Image.fromarray(arr.astype(np.uint8), mode="RGB")
                out_fp = os.path.join(out_dir, f"{out_idx:04d}.webp")
                final_im.save(out_fp, "WEBP", quality=78, method=4)
                tr_bytes += os.path.getsize(out_fp)

        total_frame_bytes += tr_bytes
        manifest["transitions"][tr_id] = {
            "dir": f"/journey/transitions/{tr_id}",
            "count": target_count,
            "from": from_sc,
            "to": to_sc,
            "totalKb": round(tr_bytes / 1024, 1),
        }

    manifest["totalTransitionMb"] = round(total_frame_bytes / (1024 * 1024), 2)
    manifest_path = os.path.join(OUT_ROOT, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(json.dumps({"status": "OK", "totalTransitionMb": manifest["totalTransitionMb"], "stations": len(STATIONS)}, indent=2))


if __name__ == "__main__":
    main()
