import type { BlockType } from '@landing-studio/core';

export interface BlockDefinition {
  type: BlockType;
  label: string;
  category: 'layout' | 'content' | 'media' | 'conversion';
  description: string;
  icon: string;
}

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  // Layout
  { type: 'section', label: 'Section', category: 'layout', description: 'Khối bố cục toàn chiều rộng', icon: 'LayoutTemplate' },
  { type: 'container', label: 'Container', category: 'layout', description: 'Khung chứa căn giữa nội dung', icon: 'Square' },
  { type: 'columns', label: 'Cột (Grid)', category: 'layout', description: 'Chia 2–4 cột chuẩn responsive', icon: 'Columns3' },
  { type: 'navbar', label: 'Navbar', category: 'layout', description: 'Thanh menu đầu trang + nút CTA', icon: 'PanelTop' },
  { type: 'spacer', label: 'Khoảng trống', category: 'layout', description: 'Tạo khoảng cách dọc linh hoạt', icon: 'MoveVertical' },
  { type: 'divider', label: 'Đường kẻ', category: 'layout', description: 'Đường phân cách các khối', icon: 'Minus' },

  // Content
  { type: 'heading', label: 'Tiêu đề', category: 'content', description: 'Tiêu đề H1 / H2 / H3 nổi bật', icon: 'Heading' },
  { type: 'text', label: 'Đoạn văn', category: 'content', description: 'Nội dung mô tả có chỉnh sửa trực tiếp', icon: 'AlignLeft' },
  { type: 'button', label: 'Nút bấm CTA', category: 'content', description: 'Nút kêu gọi hành động gắn link', icon: 'MousePointerClick' },
  { type: 'badge', label: 'Nhãn (Badge)', category: 'content', description: 'Nhãn nhỏ nhấn mạnh ưu đãi', icon: 'Tag' },
  { type: 'icon-box', label: 'Thẻ tính năng', category: 'content', description: 'Icon + tiêu đề + mô tả ngắn', icon: 'Sparkles' },
  { type: 'testimonial', label: 'Đánh giá', category: 'content', description: 'Nhận xét 5 sao + ảnh khách hàng', icon: 'Quote' },
  { type: 'stats', label: 'Con số KPI', category: 'content', description: '4 chỉ số thành tựu nổi bật', icon: 'BarChart3' },
  { type: 'accordion', label: 'FAQ Hỏi đáp', category: 'content', description: 'Danh sách câu hỏi mở/đóng', icon: 'ListCollapse' },
  { type: 'logo-cloud', label: 'Logo đối tác', category: 'content', description: 'Thanh thương hiệu khách hàng', icon: 'Award' },

  // Media
  { type: 'image', label: 'Hình ảnh', category: 'media', description: 'Ảnh sản phẩm, banner, minh họa', icon: 'Image' },
  { type: 'gallery', label: 'Thư viện ảnh', category: 'media', description: 'Lưới nhiều ảnh sản phẩm đẹp mắt', icon: 'Images' },
  { type: 'video', label: 'Video', category: 'media', description: 'Nhúng YouTube, Vimeo hoặc MP4', icon: 'PlayCircle' },
  { type: 'sticker', label: 'Sticker Sale', category: 'media', description: 'Nhãn -50%, HOT, FREESHIP nổi bật', icon: 'BadgePercent' },
  { type: 'shape', label: 'Hình khối', category: 'media', description: 'Khối tròn / gradient trang trí nền', icon: 'Shapes' },

  // Conversion
  { type: 'countdown', label: 'Đếm ngược', category: 'conversion', description: 'Đồng hồ đếm ngược thúc đẩy mua', icon: 'Timer' },
  { type: 'form', label: 'Form Lead', category: 'conversion', description: 'Form thu thập thông tin khách hàng', icon: 'ClipboardList' },
  { type: 'before-after', label: 'Trước / Sau', category: 'conversion', description: 'Kéo so sánh ảnh Before & After', icon: 'SlidersHorizontal' },
  { type: 'lucky-spin', label: 'Vòng quay', category: 'conversion', description: 'Vòng quay may mắn tặng Voucher', icon: 'Gift' },
  { type: 'shopee-reviews', label: 'Review 4.9★', category: 'conversion', description: 'Đánh giá kiểu Shopee kèm ảnh zoom', icon: 'Star' },
  { type: 'video-reels', label: 'Reels 9:16', category: 'conversion', description: 'Lưới video dọc TikTok / Shorts', icon: 'Clapperboard' },
  { type: 'comparison-table', label: 'So sánh ✓/✕', category: 'conversion', description: 'Bảng so sánh ưu thế với đối thủ', icon: 'Table2' },
  { type: 'timeline', label: 'Lộ trình', category: 'conversion', description: 'Quy trình / Lộ trình từng bước', icon: 'GitCommitHorizontal' },
  { type: 'progress-bar', label: 'Khan hiếm', category: 'conversion', description: 'Thanh tiến độ suất còn lại', icon: 'Gauge' },
  { type: 'tabs', label: 'Tab Switcher', category: 'conversion', description: 'Chuyển tab thông số / bảng size', icon: 'FolderKanban' },
  { type: 'product-showcase', label: 'Thẻ Sản Phẩm', category: 'conversion', description: 'Chọn biến thể, số lượng & đặt nhanh', icon: 'ShoppingBag' },
  { type: 'pricing-toggle', label: 'Bảng Giá Toggle', category: 'conversion', description: 'Chuyển đổi Tháng/Năm giảm 30%', icon: 'CreditCard' },
  { type: 'order-bump', label: 'Combo Mua Kèm', category: 'conversion', description: 'Tick chọn mua kèm tăng giá trị đơn', icon: 'Gift' },
  { type: 'vn-checkout', label: 'Checkout VN', category: 'conversion', description: 'Tỉnh/Huyện/Xã + SĐT VN + COD/VietQR', icon: 'ShoppingBag' },
  { type: 'quiz-funnel', label: 'Quiz Funnel', category: 'conversion', description: 'Form khảo sát nhiều bước tăng 2x CR', icon: 'ClipboardList' },
  { type: 'google-map', label: 'Bản Đồ Showroom', category: 'media', description: 'Nhúng Google Maps + Giờ mở cửa', icon: 'MapPin' },
  { type: 'marquee-ticker', label: 'Chữ Chạy Marquee', category: 'content', description: 'Thanh ưu đãi chạy vô hạn bắt mắt', icon: 'Sparkles' },
  { type: 'booking-calendar', label: 'Lịch Đặt Hẹn', category: 'conversion', description: 'Chọn dịch vụ, ngày & khung giờ kiểu Calendly + Google Calendar', icon: 'ClipboardList' },
];

export const BLOCK_CATEGORY_LABELS: Record<BlockDefinition['category'], string> = {
  layout: 'Bố cục (Layout)',
  content: 'Nội dung & Social Proof',
  media: 'Hình ảnh & Video',
  conversion: 'Chuyển đổi (Conversion)',
};
