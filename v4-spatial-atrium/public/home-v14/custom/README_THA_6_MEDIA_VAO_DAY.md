# Khay Thả 6 Media Độc Bản Trang Chủ `M2-V3` (`public/home-v14/custom/`)

Thư mục này là **khay chờ nâng cấp tự động** cho trang chủ **`hiepd5.com/`** (`/` và `/en/`).

- **Cơ chế `Zero-404` Ngay Ngày 1:** Món nào chưa có file trong thư mục này, bộ build tự động dùng ảnh render 2K Clean-IP chính chủ của **HD5 Studio** làm phương án dự phòng (`0` lỗi 404, `0` vỡ hình).
- **Cách nâng cấp tức thì:** Khi Sếp gen xong file nào, chỉ cần đặt đúng tên bên dưới vào thư mục này rồi nháy đúp file **`E:\HIEP_OS\00_COMMAND_CENTER\mapskp_seo_team\CHAY_CAP_NHAT_TRANG_CHU_M2V3.bat`** (hoặc chạy `python -X utf8 E:\HIEP_OS\00_COMMAND_CENTER\mapskp_seo_team\home_monograph_cli.py build-and-audit`).

---

## Bảng Tên File Chuẩn & Thông Số Tối Ưu `4G`

| Mã | Tên file đặt vào đây | Kích thước & Tỷ lệ | Trần dung lượng | Quy tắc đạo diễn |
| :--- | :--- | :--- | :--- | :--- |
| **`GEN-01a`** | `gen-01-hero-poster.webp` | `1600×900` hoặc `1920×1080` (`16:9`) | `<= 120 KB` | **Bắt buộc là ảnh 4K Hoàng Hôn hoàn thiện** (khung `t = 0.0s`), không để khối xám làm ảnh mở màn. |
| **`GEN-01b`** | `gen-01-hero-loop.mp4` | `1600×900` (`16:9`), `5.5s–6s`, `24fps`, tắt tiếng | `<= 1.3 MB` | Chu trình `4K Hoàng hôn (0s) → tia X-Ray lộ khối 1:1 (1.8–3.4s) → 4K Hoàng hôn (5.5s)`. Tự động nạp ngầm trên Desktop sau LCP. |
| **`GEN-02`** | `gen-02-hero-mobile-9x16.webp` | `900×1600` (`9:16` dọc) | `<= 95 KB` | Bố cục 1/3 dưới tối trầm (`#08090C`) để chữ H1 + nút CTA trắng/Champagne nổi sắc nét trên điện thoại 4G. |
| **`GEN-03a`** | `gen-03-proof-clay.webp` | `1600×1000` (`16:10` hoặc `16:9`) | `<= 115 KB` | Ảnh khối trắng nét mảnh SketchUp (tắt thanh công cụ + trục tọa độ), **khóa cứng 1 góc camera** với `gen-03-proof-4k.webp`. |
| **`GEN-03b`** | `gen-03-proof-4k.webp` | Cùng đúng độ phân giải với `gen-03-proof-clay.webp` | `<= 115 KB` | Ảnh render 4K hoàn thiện đúng góc camera `1:1` ở trên. |
| **`GEN-04a`** | `gen-04-plugin-mapskp.webp` | `1280×800` (`16:10`) | `<= 90 KB` | Ảnh chụp **kết quả thật** mô hình đô thị/địa hình 3D xuất từ **MapSKP** (cấm dùng AI bịa giao diện giả). |
| **`GEN-04b`** | `gen-04-plugin-higgskp.webp` | `1280×800` (`16:10`) | `<= 90 KB` | Ảnh chụp **kết quả thật** render từ **HiggSKP VIP** (không nung chữ YouTube đè góc). |
| **`GEN-04c`** | `gen-04-plugin-renskp.webp` | `1280×800` (`16:10`) | `<= 90 KB` | Ảnh chụp chia chéo `50/50` khối thô → ảnh hoàn thiện thật từ **RenSKP Free**. |
| **`GEN-05`** | `gen-05-plate-01.webp` .. `gen-05-plate-05.webp` | `900×1200` (`3:4` dọc) | `<= 95 KB` / tấm | **5 bìa dự án dọc `0%` chữ nung sẵn trong ảnh** (HTML tự phủ tiêu đề VI/EN sắc nét bên trên). `01` MapSKP · `02` Hotel 5★ · `03` Tháp Thương Mại · `04` TVC 4K · `05` Nội thất 10 phút. |
| **`GEN-06`** | `gen-06-kts-portrait.webp` | `960×1200` (`4:5` dọc) | `<= 80 KB` | Chân dung thật KTS. Vương Đắc Hiệp chỉnh ánh sáng studio ấm (`3200K`) trên nền tối `#121318`, bỏ ánh đèn LED xanh. |

---

## Lệnh Nén Video Hero `< 1.3 MB` Bằng FFmpeg (Chạy Trên Máy Local Sau Khi Xuất Từ Higgsfield)

```powershell
ffmpeg -y -i raw_hero.mp4 -an -vf "scale=1600:900:flags=lanczos,fps=24" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart gen-01-hero-loop.mp4
```
