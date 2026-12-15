# 📦 STATE SNAPSHOT — BẢN LỀ V15.0 (`v15.0-ban-le-still-light`)

- **Thời điểm đóng băng:** `2026-12-15T23:45:00+07:00`
- **Production URL (`Vercel`):** `https://hiepd5.com`
- **Showcase 3D Đính kèm (`Cloudflare Worker`):** `https://showcase.hiepd5.com` (`v2.2`)
- **Git Branch / Backup:** `main` · `backup/ban-le-v15.0` · Tag `v15.0-ban-le-still-light`
- **Bản Lề Dự Phòng Cũ (Bảo lưu nguyên trạng):**
  - `v14.0-ban-le-monograph-m2v3` (`commit 9bb571d` · `RESTORE_BAN_LE_V14_0.bat`)
  - `v6.1-ban-le-spatial-pro` (`commit e5bc3da` · `RESTORE_BAN_LE_V6_1.bat`)
  - `v3.0-ban-le-ai-architect` (`commit a847439` · `RESTORE_BAN_LE_V3.bat`)

## Các Thành Phần Cốt Lõi Của Bản Lề V15.0 ("Still-Light + Dual Showcase Sync")
1. **Trang chủ Still-Light (`/`, `/en/`):**
   - Thẩm mỹ sáng ấm Warm-Stone `#EDE6D6` / Dark `#0F0E0D` + font self-hosted `Newsreader` & `Be Vietnam Pro`, đồng bộ CSS `hd5-light.css` & chuyển động mượt `hd5-motion.js`.
   - Mật độ tối giản chuẩn editorial: Home VI `509` chữ (`46.33 KB`), Home EN `396` chữ (`45.74 KB`), `main_interactive_count: 20 <= 20`, hero video chạy mượt (`hero_has_video: true`).
   - Khối `#works` hợp nhất: **4 thẻ dự án chuẩn 1:1** (`plate-01..04.webp` lấy trực tiếp từ `/proof/real-04-skyline-4k.webp`, `real-01-tower-4k.webp`, `real-02-oculus-4k.webp`, `real-03-oval-4k.webp`) + **2 thẻ 3D Showcase nổi bật** (`.showcase-duo` → `https://showcase.hiepd5.com/?col=hotel` và `?col=commercial`) + **4 thẻ reel video** sáng rõ.
2. **Studio Hub & Case Studies (`/dich-vu/`, `/du-an/`):**
   - `/du-an/` gồm khối **`#khong-gian-3d`** spotlight **2 dự án 3D Tương tác** (*Khách Sạn & Clubhouse 5★* & *Tổ Hợp Thương Mại*) cùng **4 Case Studies chi tiết** (`/du-an/thap-thuong-mai-cau-di-bo/`, `/du-an/thap-doi-cau-oculus/`, `/du-an/sanh-gieng-troi-oval/`, `/du-an/quan-the-thap-ven-song/`).
   - Redirect `301` từ `/workflow` và `/workflow/` → `/du-an/` trong `vercel.json`.
   - Kiểm định `audit-all`: **`33/33` tệp HTML đạt `100/100`**, `23` URL trong `sitemap.xml`, `53` khối JSON-LD, `0` hard block / warning; thẩm định `@neon-stillform`: **`96/100`**.
3. **Hệ sinh thái 3 Plugin SketchUp (`/mapskp/`, `/renskp/`, `/higgskp/`) & Quy trình `.rbz`:**
   - **MapSKP v3.3.0 (`/mapskp/`):** tải công khai `/downloads/MapSKP_for_SketchUp.rbz` (`31.23 MB`), 301 `/plugins/mapskp/` → `/mapskp/`.
   - **RenSKP Free v3.7.6 (`/renskp/`, `/renskp/huong-dan/`):** tải công khai `/downloads/RenSkp_for_SketchUp.rbz` (`72.36 MB`), Zero-PII, tự học 10 phút.
   - **HiggSKP VIP v1.0.1 (`/higgskp/`):** `public_download: false` (Zalo-gated `0979 591 156`), bảng 5 bậc tặng VIP qua `/go/higgsfield`.
   - **Tuân thủ pháp lý VN 2026 (`ĐIỀU 8`):** `hkd_commercial_live: false`, `0` giá VND / `0` `0đ`, Luật BVDLCN `91/2025/QH15`, `© OpenStreetMap contributors (ODbL)`, miễn trừ Trimble.
