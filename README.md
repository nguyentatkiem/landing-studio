# LandingStudio — All-in-One Drag & Drop SaaS Landing Page Builder

Nền tảng thiết kế Landing Page **All-in-One Full SaaS** tự build engine kéo thả nhẹ với **React + `@dnd-kit` + `Zustand` + `Immer` + `Tailwind CSS`**, chạy trọn gói trên **Cloudflare Pages Functions + Cloudflare D1 + Cloudflare Workers AI**.

## Hoàn thiện đủ 4 Giai đoạn (Full All-in-One)

### Giai đoạn 1 — Core Visual Engine (MVP)
- Monorepo chuẩn SaaS (`@landing-studio/core`, `@landing-studio/blocks`, `@landing-studio/exporter`, `@landing-studio/web`).
- Visual Drag-and-Drop Editor với `@dnd-kit`, Undo/Redo 50 bước, Inline Text Editing, Layer Tree, Responsive Desktop/Tablet/Mobile, Export HTML/CSS/JS độc lập & Import/Export JSON.

### Giai đoạn 2 — Full SaaS Cloud & Kho Nội Dung Mở Rộng
- **Cloudflare D1 Database & Auth**: Đăng ký/Đăng nhập đa người dùng (`PBKDF2-SHA256`), đồng bộ dự án, xuất bản `/p/:slug` toàn cầu, đếm lượt xem & thu Lead CRM.
- **20 Atomic Blocks, 21 Pre-built Sections, 6 Template ngành & 6 Theme Presets**.
- **Asset Manager**: Upload ảnh tự động nén **WebP** + CDN Cache `/api/media/:id` + Kho ảnh Stock miễn phí.
- **Saved Personal Blocks**: Lưu khối cá nhân để kéo thả tái sử dụng trên mọi dự án.

### Giai đoạn 3 — Marketing, Chuyển đổi, Webhook & Xuất bản Nâng cao
- **Conversion Widgets**: Sticky Bar (Top/Bottom), Floating CTA (Hotline/Zalo/Messenger), Popup chuyển đổi (Delay / Exit-Intent / Scroll 45%) & Social Proof Toast.
- **Webhook Tự Động (Cloudflare Edge)**: Đẩy Lead về Google Sheets / Make / n8n / Telegram Bot / Zalo + Test trực tiếp + Webhook Logs.
- **Tracking Pixel & SEO**: GA4, Meta Pixel, TikTok Pixel, GTM, tự động bắn conversion event `Lead`, Custom `<head>`/`<body>`, Canonical, `noindex`, Schema JSON-LD.
- **Custom Domain & Versioning**: Tự nhận diện tên miền riêng qua CNAME + Lưu Snapshot & 1-click Rollback.

### Giai đoạn 4 — AI Builder, A/B Testing & Multi-Format Code Export
- **AI Landing Page Generator (Cloudflare Workers AI)**: Nhập mô tả sản phẩm → AI tự viết 10 khối nội dung chốt đơn & dựng trang hoàn chỉnh.
- **AI Copywriter & Translator trong Inspector**: 1-click viết lại tiêu đề/đoạn văn (*Chốt đơn*, *Ngắn gọn*, *FOMO*) hoặc dịch nhanh **VI ↔ EN**.
- **A/B Testing Engine (Cloudflare D1)**: Nhân bản Bản B, chia traffic tùy chỉnh (50/50), đo riêng Views/Leads/CR% từng bản & chọn bản thắng cuộc trong 1 click.
- **Export Code Studio**: Xem trước, copy và tải xuống **Static HTML/CSS/JS**, **React + Tailwind (`.tsx`)**, **Next.js App Router (`page.tsx`)** và **JSON Schema**.

### Giai đoạn 5 — Pro Visual Canvas & Motion (Chuẩn LadiPage / Figma)
- **Hybrid Free-Form `(x, y)` + Auto-Layout**: Chuyển đổi từng Section sang chế độ tự do kéo thả mọi vị trí, **Resize 8 góc**, **Xoay góc (Rotate)**, **Z-Index** và **Smart Guides** tự hít căn giữa/mép + hiển thị tọa độ/kích thước trực tiếp.
- **1-Click Tự động dàn trang Mobile (Auto-Mobile Layout)** cho Section Free-Form mà không ảnh hưởng bản Desktop.
- **Kéo chỉnh chiều cao Section trực tiếp** bằng thanh kéo ở cạnh dưới Section.
- **Menu chuột phải (Right-Click Context Menu)**: Copy/Paste Style, Nhân bản, Đưa lên trên/Đẩy xuống dưới, Lưu khối cá nhân, Khóa, Ẩn, Xóa.
- **Rich Text Toolbar trực tiếp trên Canvas**: Bôi đen từng từ để in đậm, gạch ngang giá gốc, đổi màu nhấn mạnh & highlight.
- **Scroll Reveal Animations, CTA Attention Effects (`Shine`, `Pulse`, `Shake`, `Bounce`), Shape Dividers (`Wave`, `Slant`, `Curve`, `Triangle`), Background Overlay, Sticker Sale & Shape Blocks** + 8 Google Fonts Tiếng Việt.

### Giai đoạn 6 — LadiPage Conversion Arsenal & Template Marketplace
- **8 Block đặc sản chốt đơn mới (tổng 30 Atomic Blocks & 30 Pre-built Sections)**:
  - **Before / After Image Slider** (kéo so sánh Trước – Sau)
  - **Vòng Quay May Mắn (Lucky Spin)** SVG quay mượt + thu SĐT nhận mã Voucher
  - **Shopee-Style Review Box** (`4.9/5★`, phân bổ sao & Lightbox phóng to ảnh đánh giá)
  - **Video Reels dọc 9:16** (TikTok/Shorts)
  - **Comparison Table ✓ / ✕**, **Timeline Lộ trình**, **Scarcity Progress Bar** & **Tab Switcher**.
- **Multi-Popup Builder & Button Click Actions**: Tạo không giới hạn Popup (kèm Form thu Lead trực tiếp) và gắn vào bất kỳ nút bấm nào (`Mở Popup` / `Cuộn mượt` / `Gọi điện` / `Chat Zalo` / `Link`).
- **Kho 54 Template Đa Ngành Việt Nam (10 lĩnh vực chuyên sâu)** kèm thẻ ảnh mẫu, bộ lọc ngành, bộ lọc bố cục Hero (`Free-Form`, `Split 2 Cột`, `Editorial`, `Dark Pro`) & **Xem trước tương tác trực tiếp Desktop/Mobile**:
  - **TMĐT & Bán lẻ (8)**: Mỹ phẩm Skincare, Flash Sale Tai nghe, Thời trang Local Brand, Nước hoa Niche, Gia dụng Robot AI, Sneaker Drop, Mẹ & Bé, Thú cưng Pet Shop.
  - **Làm đẹp & Y tế (7)**: Nha khoa Dán sứ, Spa Trẻ hóa, Hair Salon, Đông trùng hạ thảo, Gym & PT, Yoga & Pilates, Phòng khám Đa khoa.
  - **Giáo dục & Coaching (6)**: Workshop AI, Trung tâm IELTS, Coding Bootcamp, Tiếng Anh trẻ em, Coaching CEO, Tư vấn Du học.
  - **BĐS & Nội thất (6)**: Chung cư Cao cấp, Biệt thự Nghỉ dưỡng, Đất nền Đầu tư, Thiết kế Nội thất, Xây nhà Trọn gói, Điện mặt trời.
  - **Ẩm thực & F&B (5)**: Nhà hàng Fine Dining, Nhượng quyền Cà phê, Eat Clean Meal Prep, Tiệm bánh Kem, Buffet Nướng BBQ.
  - **Du lịch & Resort (4)**: Khách sạn & Resort 5★, Tour Du lịch Châu Âu/Nhật, Du thuyền Hạ Long, Glamping Cắm trại.
  - **Ô tô & Công nghệ (4)**: Lái thử SUV Điện, Chăm sóc Detailing Ô tô, Xe máy điện, Ra mắt Smartphone Flagship.
  - **SaaS & Doanh nghiệp (6)**: Ra mắt SaaS, Creative Agency, CRM Zalo Automation, Kế toán & Thuế, Bảo hiểm Nhân thọ, Văn phòng Luật sư.
  - **Sự kiện & Cưới hỏi (4)**: Hội thảo Kinh doanh, Thiệp cưới Online, Studio Chụp ảnh cưới, Concert Âm nhạc.
  - **Cá nhân & Tuyển dụng (4)**: Chuyên gia Personal Brand, Bio-Link KOL/Creator, Tuyển dụng Nhân sự, Trang Trắng (Blank).

## Lệnh phát triển & Triển khai

```bash
pnpm install
pnpm dev
pnpm build
pnpm deploy
```
