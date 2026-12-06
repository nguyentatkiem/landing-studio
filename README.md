# LandingStudio — All-in-One Drag & Drop SaaS Landing Page Builder

Nền tảng thiết kế Landing Page **All-in-One Full SaaS** tự build engine kéo thả nhẹ với **React + `@dnd-kit` + `Zustand` + `Immer` + `Tailwind CSS`**, kết nối trực tiếp **Cloudflare Pages Functions + Cloudflare D1**.

## Tính năng đã hoàn thiện

### Giai đoạn 1 — Core MVP
- Monorepo chuẩn SaaS (`@landing-studio/core`, `@landing-studio/blocks`, `@landing-studio/exporter`, `@landing-studio/web`).
- Visual Drag-and-Drop Editor với `@dnd-kit`, Undo/Redo 50 bước, Inline Text Editing, Layer Tree, Responsive Desktop/Tablet/Mobile, Export HTML/CSS/JS độc lập & Import/Export JSON.

### Giai đoạn 2 — Full SaaS Cloud & Kho Nội Dung Mở Rộng
- **Cloudflare D1 Database (`landing-studio-db`) & Pages Functions API**:
  - Đăng ký / Đăng nhập đa người dùng (mã hóa PBKDF2-SHA256 + Session Token).
  - Đồng bộ dự án, xuất bản link `/p/:slug` công khai toàn cầu kèm đếm lượt xem và thu Lead khách hàng tự động vào D1.
- **20 Atomic Blocks & 21 Pre-built Sections** phân loại 8 nhóm (`Navbar`, `Hero`, `Social Proof`, `Features`, `Pricing`, `FAQ Accordion`, `Conversion`, `Footer`).
- **6 Complete Industry Templates**: SaaS Launch, Flash Sale E-Commerce, Khóa học/Workshop, Bất Động Sản, Agency B2B, Trang trắng.
- **6 Global Theme Presets** (đổi bộ màu & font toàn trang trong 1 click).
- **Asset Manager (Kho Media)**: Kéo thả upload ảnh tự động nén sang **WebP** siêu nhẹ (lưu D1/R2 kèm CDN cache vĩnh viễn `/api/media/:id`) + kho ảnh Stock miễn phí.
- **Saved Personal Blocks**: Lưu bất kỳ khối nào thành khối cá nhân để tái sử dụng ở mọi dự án.

## Lệnh phát triển & Triển khai

```bash
pnpm install
pnpm dev
pnpm build
pnpm deploy
```

## Lộ trình tiếp theo

- **Giai đoạn 3**: Webhook tự động (Google Sheets / Telegram / Zalo), Popup / Sticky Bar / Floating CTA, Tracking Pixel (GA4, Meta, TikTok), Custom Domain SSL.
- **Giai đoạn 4**: AI Landing Page Generator, A/B Testing, Export mã nguồn React/Next.js + Tailwind.
