# Hướng Dẫn Thay Video Chuyển Tiếp (`Flow / Seedance 4K`) & Nhân Vật `Tripo Rigged 3D`

## 1. Thay Nhân Vật Chính 3D (Tripo Auto-Rig `.glb`)
1. Trên **Tripo 3D**, xuất nhân vật đã gắn xương (**Auto-Rig**) kèm hoạt cảnh `Walk` (bước đi) hoặc `Idle` dưới dạng `.glb`.
2. Chép file vào thư mục:
   `public/journey/avatar/tripo_architect.glb`
3. Mở `src/config/siteContent.js`, điền:
   `heroAvatarGlb: '/journey/avatar/tripo_architect.glb'`
   *(Hệ thống tự động căn gót chân chạm sàn `Y = 0`, bắt bóng đổ theo hướng nắng từng cảnh và điều khiển nhịp bước chân theo tốc độ con lăn chuột!)*

## 2. Thay Đại Cảnh 4K & Video Chuyển Tiếp (`Google Flow / Seedance`)
1. **Ảnh đại cảnh tĩnh 4K:** Thả vào `public/journey/stations/sc-01.webp` .. `sc-05.webp`.
2. **Video chuyển tiếp MP4 (Upscale 4K):** Chạy lệnh 1 chạm để tự động cắt `64` frame WebP mượt 60 FPS:
   ```powershell
   python tools/import_flow_seedance_and_tripo.py --video raw_drop/ten_video.mp4 --slot t-01-02 --frames 64
   ```
