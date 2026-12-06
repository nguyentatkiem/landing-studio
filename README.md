# LandingStudio — All-in-One Drag & Drop SaaS Landing Page Builder

Nền tảng thiết kế Landing Page **All-in-One Full SaaS** tự build engine kéo thả nhẹ với **React + `@dnd-kit` + `Zustand` + `Immer` + `Tailwind CSS`**, sẵn sàng triển khai trên **Cloudflare Pages**.

## Tính năng Giai đoạn 1 (Phase 1 — Core MVP)

- **Monorepo chuẩn SaaS (`pnpm workspace`)**:
  - `@landing-studio/core`: JSON Schema chuẩn hóa, Tree Engine, Zustand + Immer Store, Undo/Redo 50 bước, SaaS Workspace & Lead Store.
  - `@landing-studio/blocks`: 14 Block lõi (`Section`, `Container`, `Columns`, `Heading`, `Text`, `Button`, `Badge`, `Image`, `Video`, `IconBox`, `Divider`, `Spacer`, `Countdown`, `Form`) + 5 Khối dựng sẵn (Hero, Features 3 cột, Bảng giá 3 gói, Đếm ngược + Form, Footer).
  - `@landing-studio/exporter`: Biên dịch trực tiếp Page JSON ra file **HTML/CSS/JS độc lập** (chuẩn responsive, SEO meta, countdown & form chạy độc lập) và Export/Import JSON Template.
  - `@landing-studio/web`: SaaS Dashboard, Visual Drag-and-Drop Editor (Responsive Desktop/Tablet/Mobile, Layer Tree, Inline Text Editing, Inspector Panel, Global Theme & SEO) và Live Route (`/p/:slug`).
- **Cloudflare Pages Ready**: Kèm `_redirects` SPA routing và Pages Functions (`/api/health`) chuẩn bị cho D1 + R2 ở Giai đoạn 2–3.

## Chạy cục bộ (Local Development)

```bash
pnpm install
pnpm dev
```

## Build & Deploy lên Cloudflare Pages

```bash
pnpm build
pnpm deploy
```

## Lộ trình tiếp theo

- **Giai đoạn 2**: Kho 20+ Pre-built Sections, Asset Manager (Cloudflare R2 + nén WebP), Auth & Multi-tenant D1 Database.
- **Giai đoạn 3**: Webhook (Google Sheets / Telegram / Zalo), Popup / Floating CTA, Tracking Pixel (GA4, Meta, TikTok), Custom Domain SSL.
- **Giai đoạn 4**: AI Landing Page Generator, A/B Testing, Export mã nguồn React/Next.js + Tailwind.
