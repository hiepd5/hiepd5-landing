# 📦 STATE SNAPSHOT — BẢN LỀ V16.0 (`v16.0-ban-le-atelier`)

- **Thời điểm đóng băng:** `2026-12-16T14:54:00+07:00`
- **Production URL (`Vercel`):** `https://hiepd5.com`
- **Showcase 3D Đính kèm (`Cloudflare Worker`):** `https://showcase.hiepd5.com` (`v2.3`)
- **Git Branch / Backup:** `main` · `backup/ban-le-v16.0` · Tag `v16.0-ban-le-atelier`
- **Các Bản Lề Dự Phòng Cũ (Bảo lưu nguyên trạng):**
  - `v15.0-ban-le-still-light` (`commit 9160410` · `v15.0.1-menu-hotfix` `08cca41` · `RESTORE_BAN_LE_V15_0.bat`)
  - `v14.0-ban-le-monograph-m2v3` (`commit 9bb571d` · `RESTORE_BAN_LE_V14_0.bat`)
  - `v6.1-ban-le-spatial-pro` (`commit e5bc3da` · `RESTORE_BAN_LE_V6_1.bat`)
  - `v3.0-ban-le-ai-architect` (`commit a847439` · `RESTORE_BAN_LE_V3.bat`)

## Các Nâng Cấp Cốt Lõi Của Bản Lề V16.0 ("Atelier Hero + Showreel Cinema + Showcase v2.3")
1. **Trang chủ V16 Atelier (`/`, `/en/`):**
   - Tích hợp từ gói nâng cấp Astra 6.3 (`HIEPD5_TEAM_20261216.zip`, kiểm định `331/331` SHA-256) qua `home_atelier.py` & `home_monograph_cli.py`, kèm vá lỗi CSS mobile `#hdDrawer.is-open` (bỏ `animation: lift .92s` để menu đục hoàn toàn `opacity: 1` và khít sát thanh header `y: 70px`).
   - Hero full-screen tương tác **4 cảnh công trình** (`01..04`: *Tháp đôi Oculus*, *Clubhouse*, *Sảnh giếng trời Oval*, *Tháp ven sông*), bấm đổi cảnh trực tiếp, `Clubhouse ↗` mở thẳng `?col=hotel&stop=04`.
   - Rạp chiếu Showreel **`<dialog id="cinema">`** xem 4 đoạn phim + nhạc nền + thanh chương.
   - Đích neo khứ hồi **`#tour-hotel`** và **`#tour-commercial`** trong `#khong-gian-3d`, chữ tối giản (**`359` từ VI**, `278` từ EN), `main_interactive_count: 20 <= 20`.
2. **Điều hướng, Hiệu ứng chuyển trang & Schema toàn site:**
   - Thanh Desktop Nav có trực tiếp **`Không gian 3D ↗`**, biểu tượng kiến trúc `HIỆPD5`, `@view-transition` nối ảnh tác phẩm với 4 case study `/du-an/...`.
   - Làm sạch Schema giá dùng thử trên `/mapskp/` và trỏ CTA bài `/blog/` về đúng hub `/mapskp/`, `/renskp/huong-dan/`, `/higgskp/`, `/dich-vu/`.
   - Kiểm định `audit-all`: **`33/33` HTML đạt `100/100`** (`23` URL sitemap, `53` khối JSON-LD, `0` hard_blocks / warnings), `pytest`: **`5 passed`**, `vite build` + `33/33` route HTTP `200`, Playwright Desktop + Mobile `0` lỗi.
3. **Kinh doanh & Pháp lý VN 2026 (`ĐIỀU 8`):**
   - Giữ `hkd_commercial_live: false` (`0` giá công khai / `0` `0đ`), HiggSKP VIP `public_download: false` qua Zalo `0979 591 156` + 5 bậc `/go/higgsfield`, MapSKP (`31.23 MB`) & RenSKP Free (`72.36 MB`) tải tĩnh tại `/downloads/`, Luật `91/2025/QH15`, miễn trừ Trimble & OSM.
