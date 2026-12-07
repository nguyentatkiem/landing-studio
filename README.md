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

### Giai đoạn 7 — Trang Chủ SaaS Flagship (`/`), Trang Đăng Nhập/Đăng Ký Riêng & Kho Template Công Khai
- **Trang chủ SaaS (`/`)**: Sticky Glass Navbar, Interactive Studio Preview Window (chuyển Desktop / Auto-Mobile), 5 Tab tính năng chuyên sâu, Live 54-Template Showcase có xem trước tương tác, Bảng so sánh minh bạch, Bảng giá SaaS 3 gói (Toggle Tháng/Năm -30%), Testimonials & FAQ.
- **Trang Đăng nhập / Đăng ký (`/login`, `/register`)**: Split-screen cao cấp, đo độ mạnh mật khẩu, ẩn/hiện mật khẩu, hỗ trợ vào thẳng Guest Sandbox.
- **Trang Kho 54 Template Công Khai (`/templates`)**: Tìm kiếm, lọc 10 ngành & bố cục Hero, Xem trước Desktop/Mobile và dùng mẫu ngay 1 click.

### Giai đoạn 8 — Real-Time Edge Analytics, UTM Attribution, Lead CRM Kanban & Quản Lý Thư Mục
- **Edge Analytics Pro (`/api/analytics` + `/api/public/:slug/track`)**: Tự động ghi nhận `pageview`, `cta_click`, `form_submit`, nguồn **UTM (`utm_source`, `utm_campaign`)**, thiết bị (`Mobile/Desktop`) và quốc gia từ Cloudflare Edge. Biểu đồ theo ngày, Phễu chuyển đổi (Funnel), Top Landing Page.
- **Lead CRM Pipeline (Kanban & Bảng)**: Kéo/chuyển trạng thái `Lead Mới` → `Đã Liên Hệ` → `Tiềm Năng` → `Đã Chốt Đơn` → `Hủy`, ghi chú Sales chi tiết, lọc tìm & xuất CSV.
- **Folders, Yêu thích, QR Code & UTM Share, Cài đặt Tài khoản & Gói SaaS**.

### Giai đoạn 9 — Editor Pro Power-User Suite
- **Command Palette (`Cmd/Ctrl + K`)**: Tìm và thực thi mọi lệnh, thêm nhanh 35 Section hoặc nhảy thẳng tới bất kỳ khối nào trên trang.
- **Live SEO & CRO Auditor**: Chấm điểm trực tiếp 0–100 trên 13 tiêu chí SEO/CRO/Mobile/Tracking kèm nút sửa nhanh 1 click.
- **Brand Kit & 1-Click Sync**: 8 bộ phối màu chuẩn Designer + 1 click đồng bộ màu thương hiệu lên toàn bộ nút CTA.
- **Tự động lưu (Auto-Save)** & **Phím mũi tên di chuyển chính xác (Free-Form Nudge `1px`/`10px`)**.

### Giai đoạn 10 — 35 Atomic Blocks & 35 Sections, Team Workspace & Code Splitting
- **5 Block chuyển đổi mới (Tổng 35 Blocks & 35 Sections)**:
  - **Thẻ Sản Phẩm Chọn Biến Thể (`product-showcase`)**: Gallery ảnh, chọn Combo/Size, số lượng, tự tính % giảm giá & đặt nhanh.
  - **Bảng Giá Toggle Tháng / Năm (`pricing-toggle`)**: Chuyển chu kỳ thanh toán giảm 30%.
  - **Combo Mua Kèm (`order-bump`)**: Checkbox mua kèm tự cộng tổng đơn tăng AOV.
  - **Bản Đồ Showroom (`google-map`)**: Nhúng Google Maps + Địa chỉ, Hotline, Giờ mở cửa.
  - **Thanh Chữ Chạy Vô Hạn (`marquee-ticker`)**: Hiệu ứng chạy ngang mượt mà.
- **Team Workspace & Activity Logs (`/api/team`)**: Mời thành viên phân quyền `Admin`/`Editor`/`Viewer` + nhật ký hoạt động trên Cloudflare D1.
- **Vite Code-Splitting & Route Lazy Loading**: Chia nhỏ bundle vendor & dữ liệu 54 template giúp tải trang cực nhanh.

### Giai đoạn 11 — Thương Mại Hóa SaaS, Thanh Toán VietQR, Quota, Affiliate 30% & Super Admin
- **Thanh toán tự động VietQR + SePay/Casso Webhook** (`/api/billing/checkout`, `/api/billing/webhook`): Tạo mã QR chuyển khoản động, kiểm soát quota gói `Starter` / `Pro` / `Agency`.
- **Chương trình Đối tác Affiliate 30%** (`/api/affiliate`): Tự cấp mã giới thiệu `?ref=CODE`, tự động tính hoa hồng 30% khi khách nâng gói.
- **Super Admin Control Tower (`/admin`)**: Quản trị doanh thu, duyệt đơn VietQR, quản lý người dùng và nâng gói.

### Giai đoạn 12 — TMĐT Việt Nam Chuyên Sâu (Tỉnh/Huyện/Xã + VietQR), Ads DTR, Funnel Upsell & Anti-Spam
- **Block #36 `vn-checkout`**: Form đặt hàng TMĐT VN có chọn **Tỉnh/Thành → Quận/Huyện → Phường/Xã**, kiểm tra SĐT VN (`03/05/07/08/09`), tính Freeship tự động, chọn COD hoặc quét VietQR ngay trên trang.
- **Dynamic Text Replacement (DTR)**: Tự động thay tiêu đề/nội dung theo từ khóa Ads (`{{kw|...}}`, `{{city|...}}`).
- **Multi-Step Funnel & 1-Click Upsell**: Popup Upsell đếm ngược xuất hiện ngay sau khi đặt hàng + chuyển hướng trang Cảm ơn.
- **Anti-Spam Lead Guard**: Honeypot chống bot + chặn trùng SĐT trong 10 phút.

### Giai đoạn 13 — AI Thế Hệ Mới (URL Cloner, Flux Image Generator & AI Sales Chatbot 24/7)
- **Clone từ URL bất kỳ (`/api/ai/clone-url`)**: Dán link website/sản phẩm → AI trích xuất & dựng lại Landing Page kéo thả.
- **Tạo ảnh AI Flux (`/api/ai/generate-image`)**: Sinh ảnh quảng cáo ngay trong Kho Media bằng Cloudflare Workers AI (`flux-1-schnell`).
- **AI Sales Chatbot 24/7 (`/api/public/:slug/chat`)**: Bong bóng tư vấn AI đọc hiểu nội dung trang + xin SĐT đẩy thẳng vào CRM.

### Giai đoạn 14 — Click Heatmap, Scroll Depth & Global Header/Footer Sync
- **Click Heatmap & Scroll Depth Retention (`/api/public/:slug/heatmap`, `/api/analytics/heatmap`)**: Bản đồ nhiệt tọa độ click & biểu đồ độ sâu cuộn trang (`25/50/75/100%`) ngay trong Analytics Pro.
- **Global Navbar & Footer Sync**: 1-click đồng bộ Header/Footer sang toàn bộ dự án khác trong Workspace.

### Giai đoạn 15 — Kết Nối POS Việt Nam (Pancake/Haravan/Sapo/KiotViet/Zalo ZNS) & Khôi Phục Mật Khẩu
- **POS & ZNS Connectors**: Payload chuẩn cho **Pancake POS**, **Haravan/Sapo**, **KiotViet** và **Zalo OA ZNS**.
- **Khôi phục mật khẩu (`/api/auth/forgot-password`)**: Luồng Quên mật khẩu an toàn ngay trên trang `/login` (tự động gửi Email thật qua Resend khi cấu hình `RESEND_API_KEY`).

### Giai đoạn 16 — Edge SEO OG Middleware, Quiz Funnel #37, Full Inspector, Template Clone Link & Automated Tests
- **Cloudflare Edge OG Meta Middleware (`functions/_middleware.ts`)**: Tự động nhúng `<title>`, `og:title`, `og:description`, `og:image`, `twitter:card` & Google Fonts trực tiếp từ D1 vào HTML trả về cho mọi link `/p/:slug` (hiển thị đẹp khi share Facebook, Zalo, Telegram).
- **Dynamic `/sitemap.xml` & `/robots.txt`**: Tự động liệt kê toàn bộ Landing Page đã xuất bản.
- **Block #37 `quiz-funnel` (Form Khảo Sát Nhiều Bước)** + **Inspector trực quan cho toàn bộ 7 Block mới** (`vn-checkout`, `product-showcase`, `pricing-toggle`, `order-bump`, `google-map`, `marquee-ticker`, `quiz-funnel`).
- **Shareable Template Clone Link (`/clone/:slug`)**: Gửi link chia sẻ để khách hàng/học viên nhân bản nguyên mẫu vào Workspace chỉ với 1 click.
- **Bộ Kiểm Thử Tự Động (`pnpm test`)**: Kiểm chứng 54 Templates, 37 Blocks, 37 Sections, DTR, VN Checkout & 3 trình xuất mã nguồn.

### Giai đoạn 17 — Đại Nâng Cấp: Giao Diện Sáng / Tối, Trung Tâm Chiến Dịch & Visual Automation Workflows
- **Hệ thống Giao diện Sáng / Tối (Light & Dark Mode)** (`apps/web/src/lib/uiTheme.tsx`): Chuyển đổi 1 click giữa Dark Mode và Light Mode chuẩn Stripe/Linear trên toàn bộ Trang chủ, Đăng nhập, Kho Template, Dashboard, Editor & Super Admin (giữ nguyên màu gốc của Canvas Landing Page).
- **Trung Tâm Quản Lý Chiến Dịch (`CampaignsPanel` + `/api/campaigns`)**: Gom nhiều Landing Page theo chiến dịch quảng cáo, theo dõi ngân sách Ads, KPI Leads, CPL trung bình, tự sinh link UTM theo từng kênh (`Facebook`, `TikTok`, `Google`, `Zalo`, `Email`) + 4 mẫu chiến dịch khởi tạo 1 click.
- **Visual Automation Workflow Studio (`WorkflowsPanel` + `/api/workflows` + `workflowEngine.ts`)**: Thiết kế luồng tự động hóa trực quan chạy trực tiếp trên Cloudflare Edge mỗi khi có Lead / Đơn VN Checkout / Quiz / Upsell:
  - Hỗ trợ 8 loại node: `Điều kiện nhánh (If)`, `Workers AI chấm điểm Lead Hot/Warm`, `Chuyển trạng thái CRM`, `Gắn ghi chú CRM`, `Cảnh báo Telegram Sales`, `Gửi Email Resend tự động`, `Gửi Zalo OA ZNS`, `Gọi HTTP Webhook`.
  - Kèm 4 mẫu Workflow sẵn dùng, nút **Chạy thử ngay (Test Run)** xem log từng bước và **Lịch sử chạy Workflow (Execution Logs)** lưu trên D1.

### Giai đoạn 18 — Hệ Thống 10 Kiến Trúc Thiết Kế Độc Bản & 50 Mẫu Mới Đủ 12–13 Phần (Tổng 104 Template • 14 Ngành)
- **Động cơ Đa Kiến Trúc (`packages/core/src/templateArchitectures.ts`)**: Xây dựng **10 kiến trúc bố cục hoàn toàn khác nhau về cấu trúc & hệ thống bề mặt màu sắc (`SurfacePalette`)** — không còn tình trạng lặp lại màu sắc hay thứ tự section:
  1. `ecom-direct-checkout` (TMĐT Chốt Đơn VN 13 phần: Marquee → Hero → Khan hiếm → Chọn biến thể → Reels → Order Bump → Shopee Reviews → VN Checkout VietQR)
  2. `luxury-editorial-serif` (Luxury Serif 13 phần: Editorial → Báo chí → Heritage → Gallery → Tabs → Timeline → VIP Quiz → Showroom Map)
  3. `dark-cyber-saas` (Full Dark Cyber Neon 13 phần: Nền tối toàn trang + Pricing Toggle Tháng/Năm + Comparison Matrix)
  4. `clinic-trust-medical` (Y Tế & Thẩm Mỹ Chuẩn Clinic 13 phần: Before/After + Phác đồ + Sàng lọc Quiz + Bản đồ Phòng khám)
  5. `fnb-hospitality-warm` (F&B & Lưu Trú Ấm Áp 13 phần: Free-Form Sticker + Gallery + Menu Tabs + Vòng quay Voucher + Map)
  6. `education-cohort-funnel` (Giáo Dục Cohort 13 phần: Khan hiếm chỗ + Lộ trình 4 chặng + Video học viên + Bảng học phí)
  7. `b2b-swiss-minimal` (B2B Swiss Tương Phản Cao 13 phần: Viền sắc nét 2px + Ma trận năng lực + Quiz đánh giá nhu cầu)
  8. `flash-gamified-viral` (Viral Flash Sale 12 phần: Countdown + Sticker + Lucky Spin + Order Bump + VN Checkout)
  9. `local-service-geo` (Dịch Vụ Địa Phương DTR 13 phần: Tự động chèn tỉnh/TP `{{city}}` + Before/After + Quiz báo giá + Map)
  10. `event-creator-bold` (Sự Kiện & Thể Thao Nổi Bật 13 phần: Marquee + Countdown + Lịch trình + Hạng vé + Nhà tài trợ)
- **50 Mẫu Mới Hoàn Toàn (Tổng 104 Template trên 14 ngành kinh doanh)** chia gọn 3 file code-splitting (`templateDataPart3.ts`, `templateDataPart4.ts`, `templateDataPart5.ts`) với **38 bảng màu bề mặt độc lập** & **đủ 12–13 section chi tiết** cho từng mẫu (Nông sản hữu cơ, Cà phê rang mộc, Kim cương GIA, Kính mắt Nhật, Đồng hồ Thụy Sĩ, Nệm 100 đêm, Máy lọc Ion kiềm, Ghế Massage 5D, Matcha Uji, Yến Sào, Xe đẩy Mẹ Bé, PC Gaming RTX, Bàn nâng hạ Công thái học, Đồ Camping, Tiệm Nail Hàn, Đông Y Cột sống, Nhi khoa Vắc-xin, BV Thẩm mỹ, BV Mắt SMILE, Da liễu Trị mụn, Lái xe B1/B2, Học viện Piano, Pha chế Mở quán, Bootcamp UI/UX, Đầu tư Chứng khoán, Shophouse, Kho xưởng KCN, Nhà thông minh, Hồ cá Koi, Vệ sinh Máy lạnh, Chuyển nhà, Logistics XNK, Nhà máy OEM Mỹ phẩm, Xưởng In Bao bì, Nhà hàng Hải sản, Nhượng quyền Trà sữa, Hầm rượu Steakhouse, Ẩm thực Chay Thiền, Farmstay Đà Lạt, Visa Mỹ/Úc/Âu, Thuê xe tự lái, Ô tô lướt 176 điểm, Xe PKL, AI Agent SaaS, HRM Tính lương, POS Đa kênh, An ninh mạng SOC, Thẻ tín dụng Hoàn 10%, Sân Pickleball, Giải chạy Marathon).
- **Nâng cấp AI Multi-Architecture Hydrator (`aiHydrator.ts`)**: Trang do AI tự tạo giờ tự suy luận kiến trúc & bảng màu phù hợp ngành (Clinic / Luxury / F&B / Education / E-Com / Dark Cyber SaaS) với đầy đủ **13 section**.
- **Marketplace UI nâng cấp**: Bộ lọc 10 kiến trúc thiết kế, bộ lọc 14 ngành, chấm tròn bảng màu 3 tông (`Surface / Primary / Accent`) & huy hiệu số phần (`12–13 phần`) trên từng thẻ mẫu.

### Miễn Phí 100% Trọn Đời & Tên Miền Chính Thức `landing.takiuni.com`
- **100% Miễn phí Không Giới Hạn (`0đ`)**: Gỡ bỏ toàn bộ paywall, giới hạn 3 trang, bảng giá thu phí & cổng VietQR nâng gói. Toàn bộ 104 Template, 38 Block, Workers AI, Custom Domain, Workflows, Phễu đa trang & Export Code đều mở khóa hoàn toàn.
- **Custom Domain `landing.takiuni.com`**: Đã gắn trực tiếp vào dự án Cloudflare Pages `landing-studio` và loại trừ khỏi custom-domain tenant router để vận hành làm ứng dụng SaaS chính thức.

### Giai đoạn 19 — AI Copilot Trực Tiếp Trong Visual Editor
- **Slide-Over AI Copilot Panel (`AiCopilotModal.tsx` + `/api/ai/copilot` + `copilotEngine.ts`)**:
  - **1-Click Đổi Phong Cách Toàn Trang**: 6 bộ Style Preset hoàn chỉnh (Luxury Kem Vàng, Dark Cyber Neon, Clinic Y Khoa, F&B Terracotta, Swiss Tối Giản, Thảo Mộc Organic) giữ nguyên 100% nội dung & hình ảnh.
  - **Ra Lệnh AI Tự Nhiên**: Gõ lệnh tiếng Việt tự nhiên để đổi style, chèn khối mới hoặc dịch trang.
  - **Chèn Section Cá Nhân Hóa Bằng AI**: Sinh nội dung khớp thương hiệu & chèn thẳng vào đúng vị trí trước Footer.
  - **Dịch Toàn Trang (`EN/VI/JP/KR`) & Viết Lại Văn Phong (`FOMO/Luxury/B2B`)** giữ nguyên bố cục + **AI CRO Audit & 1-Click Fix** (hỗ trợ Undo/Redo `Cmd+Z`).

### Giai đoạn 20 — Visual Multi-Page Funnel Builder & Block #38 `booking-calendar`
- **Block #38 `booking-calendar` (Lịch Đặt Hẹn chuẩn Calendly)**: Chọn dịch vụ/thời lượng, chọn ngày (10 ngày tới), chọn khung giờ, xác thực SĐT VN, lưu Lead vào CRM & xuất link **Thêm vào Google Calendar** 1 chạm (đầy đủ Inspector + HTML/React/Next.js Exporters).
- **Visual Multi-Page Funnel Builder (`FunnelsPanel.tsx` + `/api/funnels` + `/api/public/:slug/funnel` + `0009_phase20_funnels.sql`)**:
  - Thiết kế chuỗi phễu bán hàng đa trang trực quan (`Opt-in / Sales → Đặt Đơn / Booking → 1-Click Upsell → Downsell → Cảm Ơn`) với **3 Kịch Bản Phễu 1-Click**.
  - Tự động chuyển trang sang bước kế tiếp sau khi khách gửi form/booking trên `LivePage.tsx` và đo **Lượt vào → Chốt bước → Tỷ lệ CR% / Rơi rụng%** theo thời gian thực trên Cloudflare D1.

### Siêu Nâng Cấp Đợt 1 — GoHighLevel & ClickFunnels 2.0 Core (Phase 21 → 23)
- **Phase 21 — Unified Omnichannel Inbox & Smart Contacts 360°** (`InboxContactsPanel.tsx`, `/api/contacts`, `/api/inbox`, `/api/inbox/ai-suggest`, `crmSync.ts`):
  - Tự động gộp khách theo SĐT/Email vào Hồ sơ 360° kèm dòng thời gian hoạt động, LTV, Tags phân nhóm & Smart Lists.
  - Hộp thư hợp nhất 3 cột (Form Lead, Booking, AI WebChat, Email) + ghi chú nội bộ + **Cloudflare Workers AI gợi ý trả lời chốt đơn 1 chạm**.
- **Phase 22 — Multi-Pipeline Opportunities & Dự Báo Doanh Thu** (`PipelinesPanel.tsx`, `/api/pipelines`, `/api/opportunities`):
  - Tạo nhiều Pipeline bán hàng tùy biến giai đoạn & `% xác suất thắng`, Kanban Deal theo giá trị VNĐ, tự tính **Doanh thu dự báo có trọng số (Weighted Forecast)**, nút Chốt Thắng (tự cộng LTV khách hàng) / Mất Đơn kèm lý do & BXH doanh số theo Sale.
- **Phase 23 — Visual Email Marketing Builder, Broadcast & Drip Sequences** (`EmailMarketingPanel.tsx`, `emailEngine.ts`, `/api/email/*`):
  - Trình thiết kế Email kéo thả 8 loại Block + **8 mẫu Email Marketing tiếng Việt** + Xem trước Desktop/Mobile + Chiến dịch Broadcast & Chuỗi Drip nhiều ngày.
  - **Cloudflare Edge Email Tracking**: Pixel `1×1` đo Open Rate (`/api/email/track/open`), Redirect 302 đo Click Rate (`/api/email/track/click`) & Hủy đăng ký tự động (`/api/email/unsubscribe`).
- **Dashboard Left Sidebar 4 Nhóm chuẩn GoHighLevel**: Tổ chức gọn 13 phân hệ thành 4 nhóm rõ ràng (*Xây Dựng & Phễu*, *CRM & Hội Thoại*, *Marketing & Tự Động*, *Phân Tích & Đội Nhóm*).

### Siêu Nâng Cấp Đợt 2 — LMS Membership, Calendar Suite & E-Commerce Store (Phase 24 → 26)
- **Phase 24 — Membership Portal & Khóa Học LMS** (`CoursesLmsPanel.tsx`, `PortalPage.tsx`, `/portal/:slug`, `/api/courses/*`): Tạo Chương → Bài học Video/Tài liệu, mở bài nhỏ giọt (**Drip Day**), quản lý học viên, theo dõi tiến độ `%` & tự động cấp **Chứng chỉ hoàn thành** có thể in/xuất PDF.
- **Phase 25 — Appointment Calendar Suite & Round-Robin** (`CalendarSuitePanel.tsx`, `/api/calendar/*`): Lịch hẹn 7 ngày + Danh sách đồng bộ tự động từ Block #38, **chặn trùng slot trên D1**, xoay vòng **Round-Robin** cho nhiều chuyên viên/bác sĩ, cấu hình Buffer Time & nhắc lịch hẹn 1 chạm.
- **Phase 26 — Product Catalog, Coupons, Orders & Cart Recovery** (`CommerceStorePanel.tsx`, `/api/commerce/*`, `/api/public/coupons/validate`): Kho Sản Phẩm trung tâm, Mã giảm giá (`%` / VNĐ, đơn tối thiểu, giới hạn lượt), quản lý Đơn hàng đồng bộ từ VN Checkout, xuất mã **VietQR hóa đơn** & nút **Thu hồi giỏ hàng bỏ quên (-5%)**.

### Siêu Nâng Cấp Đợt 3 — Reputation 5★, AI Social Planner & Agency White-Label (Phase 27 → 28)
- **Phase 27 — Reputation Management & AI Social Content Planner** (`ReputationSocialPanel.tsx`, `ReviewFunnelPage.tsx`, `/review/:userId`, `/api/reputation`, `/api/social/generate`):
  - Cổng xin đánh giá 5★ thông minh: khách chấm `4–5★` tự động mời sang Google Maps / Facebook Review; khách chấm `1–3★` giữ lại góp ý nội bộ cho CSKH + **Workers AI soạn phản hồi CSKH 1 chạm**.
  - **AI Social Planner**: 1-click biến bất kỳ Landing Page nào thành **6 bài viết Facebook / kịch bản TikTok Reels 45s / Zalo OA / LinkedIn** lên lịch sẵn cho cả tuần.
- **Phase 28 — Agency Sub-Accounts, 1-Click Industry Snapshots & Full White-Label** (`AgencyWhiteLabelPanel.tsx`, `/api/agency/*`):
  - Quản lý không giới hạn **Sub-Account** cho từng khách hàng/chi nhánh với bộ chuyển không gian làm việc ngay trên Header.
  - **5 Bộ Industry Snapshots 1-Click** (*Spa/Clinic, Nha khoa, TMĐT VietQR, Khóa học LMS, BĐS Luxury*) + phát hành mã Snapshot chia sẻ (`SNP-XXXX`).
  - **Full White-Label Branding**: Đổi tên nền tảng, màu nhận diện, tên miền quản trị riêng & ẩn nhãn gốc trực tiếp trên Dashboard.

### Siêu Nâng Cấp Đợt 4 — Tự Động Hóa Khép Kín, Visual Flow, Ký Điện Tử, Cộng Đồng Skool & PWA (Phase 29 → 33)
- **Phase 29 — Nối Tự Động 100% End-to-End**: Ô nhập **Mã Giảm Giá (Coupon)** thật ngay trong `vn-checkout` + trừ tiền trực tiếp lên mã VietQR + tự tăng `used_count`; **Auto-Enroll LMS** mở khóa `/portal/:slug` ngay sau đặt hàng; **Scheduled Edge Runner** (`/api/automation/run-scheduled`) tự bắn nhắc lịch hẹn 24h & Email Drip.
- **Phase 30 — Visual Flow Canvas Kéo Thả Rẽ Nhánh (`WorkflowFlowCanvas.tsx`)**: Bảng vẽ node-based kéo thả tự do chuẩn n8n/GoHighLevel, dây cong SVG phân màu nhánh ĐÚNG/SAI, zoom, căn đều + 3 node mới (`wait_delay`, `ab_split`, `auto_enroll_lms`).
- **Phase 31 — Báo Giá, Hợp Đồng Điện Tử & Ký Tên Online (`ProposalsPanel.tsx`, `/proposal/:slug`)**: Ký tay trực tiếp trên HTML5 Canvas, tự chốt Deal **WON**, tự tạo hóa đơn & hiện mã **VietQR Đặt Cọc** + in biên bản PDF.
- **Phase 32 — Cộng Đồng Thành Viên & Gamification (`CommunityPanel.tsx`, `/community/:slug`)**: Diễn đàn hỏi đáp chuẩn **Skool**, đăng bài (+10đ), bình luận (+3đ), thả tim (+2đ) & Bảng Xếp Hạng Level 1 → Level 5 gắn liền Khóa học LMS.
- **Phase 33 — PWA Mobile App & Onboarding 60 Giây**: `manifest.webmanifest` + Service Worker (`sw.js`) cài lên màn hình chính iPhone/Android như app riêng + Trình khởi động nhanh 60 giây & hướng dẫn kích hoạt Resend Email `@takiuni.com`.

## Cấu hình Secret Vận Hành Thực Tế (Tùy chọn)

```bash
# 1. Ngân hàng nhận tiền VietQR thật & khóa webhook SePay/Casso
wrangler pages secret put VIETQR_BANK_ID --project-name landing-studio
wrangler pages secret put VIETQR_ACCOUNT_NO --project-name landing-studio
wrangler pages secret put VIETQR_ACCOUNT_NAME --project-name landing-studio
wrangler pages secret put SEPAY_API_KEY --project-name landing-studio
wrangler pages secret put PRODUCTION_BILLING_STRICT --project-name landing-studio  # đặt "true" để khóa nút xác nhận demo

# 2. Gửi Email thật qua Resend (Quên mật khẩu)
wrangler pages secret put RESEND_API_KEY --project-name landing-studio
wrangler pages secret put EMAIL_FROM --project-name landing-studio
```

## Lệnh phát triển & Triển khai

```bash
pnpm install
pnpm dev
pnpm build
pnpm deploy
```
