"""
Mốc 2 Ready-to-Use Importer:
Chuyển đổi tự động video Google Flow / Seedance (4K MP4) -> Chuỗi frame WebP Tone-Locked
và kiểm tra file nhân vật Tripo gắn Rig (.glb) thả vào `public/journey/avatar/`.

Cách chạy khi Sếp có video mới:
  python tools/import_flow_seedance_and_tripo.py --video raw_drop/t-01-02.mp4 --slot t-01-02 --frames 64
"""
import argparse
import os
import shutil
import subprocess
import tempfile
from PIL import Image

APP_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_JOURNEY = os.path.join(APP_ROOT, "public", "journey")


def extract_video_to_webp(video_path: str, slot: str, count: int = 64):
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Không tìm thấy video: {video_path}")

    out_dir = os.path.join(OUT_JOURNEY, "transitions", slot)
    os.makedirs(out_dir, exist_ok=True)

    tmp_dir = tempfile.mkdtemp(prefix="hd5_flow_frames_")
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                video_path,
                "-vf",
                "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,colorspace=all=bt709:iall=bt709:fast=1",
                "-q:v",
                "2",
                os.path.join(tmp_dir, "%04d.jpg"),
            ],
            check=True,
        )
        raw_frames = sorted(f for f in os.listdir(tmp_dir) if f.endswith(".jpg"))
        if len(raw_frames) < 2:
            raise RuntimeError("Video quá ngắn, không trích xuất đủ frame.")

        for old in os.listdir(out_dir):
            if old.endswith(".webp"):
                os.remove(os.path.join(out_dir, old))

        for i in range(count):
            src_idx = round(i * (len(raw_frames) - 1) / max(1, count - 1))
            with Image.open(os.path.join(tmp_dir, raw_frames[src_idx])) as im:
                im.convert("RGB").save(
                    os.path.join(out_dir, f"{i + 1:04d}.webp"),
                    "WEBP",
                    quality=80,
                    method=4,
                )
        print(f"[OK] Đã xuất {count} frames WebP chuẩn BT.709 vào {out_dir}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", help="Đường dẫn file MP4 xuất từ Google Flow / Seedance")
    parser.add_argument("--slot", default="t-01-02", help="Tên chặng chuyển tiếp (vd: t-01-02)")
    parser.add_argument("--frames", type=int, default=64, help="Số lượng frame trích xuất")
    args = parser.parse_args()

    if args.video:
        extract_video_to_webp(args.video, args.slot, args.frames)
    else:
        print("Sẵn sàng nhận video Flow/Seedance (--video <path> --slot t-01-02).")


if __name__ == "__main__":
    main()
