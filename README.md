# LandingStudio — All-in-One Drag & Drop SaaS Landing Page Builder

Nền tảng thiết kế Landing Page **All-in-One Full SaaS** tự build engine kéo thả nhẹ với **React + `@dnd-kit` + `Zustand` + `Immer` + `Tailwind CSS`**, chạy trên **Cloudflare Pages Functions + Cloudflare D1**.

## Tính năng đã hoàn thiện

### Giai đoạn 1 — Core MVP
- Monorepo chuẩn SaaS (`@landing-studio/core`, `@landing-studio/blocks`, `@landing-studio/exporter`, `@landing-studio/web`).
- Visual Drag-and-Drop Editor với `@dnd-kit`, Undo/Redo 50 bước, Inline Text Editing, Layer Tree, Responsive Desktop/Tablet/Mobile, Export HTML/CSS/JS độc lập & Import/Export JSON.

### Giai đoạn 2 — Full SaaS Cloud & Kho Nội Dung Mở Rộng
- **Cloudflare D1 Database & Auth**: Đăng ký/Đăng nhập đa người dùng (`PBKDF2-SHA256`), đồng bộ dự án, xuất bản `/p/:slug` toàn cầu, đếm lượt xem & thu Lead CRM.
- **20 Atomic Blocks, 21 Pre-built Sections, 6 Template ngành & 6 Theme Presets**.
- **Asset Manager**: Upload ảnh tự động nén **WebP** + CDN Cache `/api/media/:id` + Kho ảnh Stock miễn phí.
- **Saved Personal Blocks**: Lưu khối cá nhân để kéo thả tái sử dụng trên mọi dự án.

### Giai đoạn 3 — Marketing, Chuyển đổi, Webhook & Xuất bản Nâng cao
- **Conversion Widgets** (chạy cả trên Preview, Live Page & file HTML xuất ra):
  - Thanh thông báo ghim (**Sticky Bar** Top/Bottom).
  - Nút liên hệ nổi (**Floating CTA**: Hotline gọi ngay, Zalo, Messenger).
  - **Popup chuyển đổi** (Delay X giây, Exit-Intent chuẩn bị thoát trang, hoặc Cuộn xuống 45%).
  - **Social Proof Toast** (Thông báo khách vừa đặt hàng xoay vòng).
- **Webhook & Thông báo Lead (Cloudflare Edge)**:
  - Đẩy Lead tự động về **Google Sheets / Make / n8n / CRM**, **Telegram Bot** và **Zalo/Slack/Lark**.
  - Nút **Gửi thử Webhook ngay** trong Editor + **Lịch sử gửi Webhook (Webhook Logs)** trên Dashboard.
- **Tracking Pixel & SEO nâng cao**:
  - 1-click dán **GA4, Meta Pixel, TikTok Pixel, Google Tag Manager**, tự động bắn sự kiện chuyển đổi `Lead` khi submit form, hỗ trợ Custom `<head>` / `<body>` code, Canonical URL, `noindex` và **Schema JSON-LD**.
- **Custom Domain & Lịch sử Phiên bản (Versioning)**:
  - Gắn tên miền riêng (CNAME trỏ Cloudflare Pages tự nhận diện `/api/public/by-domain`) + lưu Snapshot & **Khôi phục phiên bản cũ (1-click Rollback)**.

## Lệnh phát triển & Triển khai

```bash
pnpm install
pnpm dev
pnpm build
pnpm deploy
```

## Lộ trình tiếp theo

- **Giai đoạn 4**: AI Landing Page Generator (tạo trang từ prompt), A/B Testing chia traffic 50/50, Export mã nguồn React/Next.js + Tailwind.
