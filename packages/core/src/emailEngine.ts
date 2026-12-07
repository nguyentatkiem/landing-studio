import type {
  EmailBlockNode,
  EmailBlockType,
  EmailTemplatePreset,
  OpportunityRecord,
  PipelineDefinition,
  PipelineStage,
} from './types';

function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function interpolateEmailVars(text: string, vars: Record<string, string>): string {
  return String(text || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => vars[key] ?? '');
}

export function createDefaultEmailBlock(type: EmailBlockType): EmailBlockNode {
  const id = `eb_${type}_${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case 'header':
      return {
        id,
        type,
        props: {
          brand: 'LandingStudio',
          tagline: 'Ưu đãi đặc quyền dành riêng cho bạn',
          bgColor: '#0f172a',
          textColor: '#ffffff',
        },
      };
    case 'hero':
      return {
        id,
        type,
        props: {
          badge: 'ƯU ĐÃI ĐỘC QUYỀN',
          heading: 'Xin chào {{fullName}}, quà tặng của bạn đã sẵn sàng!',
          subtitle:
            'Cảm ơn bạn đã quan tâm. Nhấn nút bên dưới để kích hoạt ưu đãi giảm ngay 30% trong 24 giờ tới.',
          imageUrl:
            'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80',
          accentColor: '#4f46e5',
        },
      };
    case 'text':
      return {
        id,
        type,
        props: {
          heading: '3 lý do khách hàng luôn tin chọn chúng tôi',
          body: '• Cam kết hiệu quả rõ rệt ngay từ lần trải nghiệm đầu tiên.\n• Đội ngũ chuyên viên đồng hành 1-1 qua Zalo & Hotline 24/7.\n• Chính sách hoàn tiền 100% trong 14 ngày nếu chưa hài lòng.',
        },
      };
    case 'button':
      return {
        id,
        type,
        props: {
          label: 'Nhận Ưu Đãi Ngay →',
          href: 'https://landing.takiuni.com',
          bgColor: '#4f46e5',
          textColor: '#ffffff',
        },
      };
    case 'coupon':
      return {
        id,
        type,
        props: {
          label: 'MÃ GIẢM GIÁ RIÊNG CHO BẠN',
          code: 'VIP30OFF',
          note: 'Áp dụng cho đơn hàng đặt trong hôm nay • Số lượng có hạn',
          bgColor: '#fef3c7',
          borderColor: '#f59e0b',
          textColor: '#92400e',
        },
      };
    case 'product':
      return {
        id,
        type,
        props: {
          title: 'Gói Combo Best-Seller 2026',
          price: '490.000đ',
          originalPrice: '890.000đ',
          description: 'Tặng kèm quà đặc biệt + Miễn phí giao hàng toàn quốc (Freeship).',
          imageUrl:
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
          ctaLabel: 'Đặt Mua Ngay',
          href: 'https://landing.takiuni.com',
        },
      };
    case 'divider':
      return {
        id,
        type,
        props: { color: '#e2e8f0' },
      };
    case 'footer':
      return {
        id,
        type,
        props: {
          company: 'LandingStudio Vietnam',
          address: 'Tòa nhà Innovation, Quận 1, TP. Hồ Chí Minh • Hotline: 1900 6868',
          unsubscribeLabel: 'Hủy nhận email này',
        },
      };
  }
}

export const EMAIL_TEMPLATE_PRESETS: EmailTemplatePreset[] = [
  {
    id: 'welcome-lead',
    name: 'Chào mừng Lead mới & Tặng quà',
    category: 'Chào mừng',
    subject: '🎁 Chào {{fullName}}! Tài liệu & ưu đãi đặc biệt của bạn đã sẵn sàng',
    preheader: 'Mở ngay để nhận ưu đãi riêng và hướng dẫn bắt đầu trong 3 phút.',
    accentColor: '#4f46e5',
    blocks: [
      { id: 'w1', type: 'header', props: { brand: '{{brand}}', tagline: 'Chào mừng thành viên mới', bgColor: '#0f172a', textColor: '#ffffff' } },
      { id: 'w2', type: 'hero', props: { badge: 'CHÀO MỪNG BẠN', heading: 'Cảm ơn {{fullName}} đã đăng ký!', subtitle: 'Chúng tôi vừa nhận được thông tin từ bạn. Dưới đây là món quà chào mừng và ưu đãi chỉ áp dụng trong 24h đầu tiên.', imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80', accentColor: '#4f46e5' } },
      { id: 'w3', type: 'coupon', props: { label: 'MÃ ƯU ĐÃI THÀNH VIÊN MỚI', code: 'WELCOME20', note: 'Giảm ngay 20% khi đặt lịch hoặc mua gói đầu tiên', bgColor: '#eef2ff', borderColor: '#6366f1', textColor: '#312e81' } },
      { id: 'w4', type: 'button', props: { label: 'Kích Hoạt Quà Tặng Ngay →', href: 'https://landing.takiuni.com', bgColor: '#4f46e5', textColor: '#ffffff' } },
      { id: 'w5', type: 'footer', props: { company: '{{brand}}', address: 'Hỗ trợ 24/7 qua Zalo & Hotline • TP. Hồ Chí Minh', unsubscribeLabel: 'Hủy nhận bản tin' } },
    ],
  },
  {
    id: 'abandoned-cart',
    name: 'Nhắc Giỏ Hàng Bỏ Quên (-10%)',
    category: 'TMĐT / Chốt đơn',
    subject: '⏳ {{fullName}} ơi, đơn hàng bạn chọn sắp hết suất ưu đãi!',
    preheader: 'Chúng tôi giữ giỏ hàng giúp bạn thêm 4 giờ và tặng thêm mã FREESHIP.',
    accentColor: '#e11d48',
    blocks: [
      { id: 'ac1', type: 'header', props: { brand: '{{brand}}', tagline: 'Đơn hàng của bạn đang chờ xác nhận', bgColor: '#881337', textColor: '#ffffff' } },
      { id: 'ac2', type: 'text', props: { heading: 'Bạn quên hoàn tất đơn hàng rồi!', body: 'Xin chào {{fullName}},\nSản phẩm bạn vừa xem hiện chỉ còn rất ít suất giá ưu đãi. Để giúp bạn chốt đơn tiết kiệm nhất, chúng tôi tặng riêng thêm mã giảm giá 10% ngay hôm nay.' } },
      { id: 'ac3', type: 'product', props: { title: 'Combo Ưu Đãi Bạn Đã Chọn', price: '449.000đ', originalPrice: '790.000đ', description: 'Miễn phí vận chuyển toàn quốc • Kiểm tra hàng trước khi thanh toán COD/VietQR.', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', ctaLabel: 'Hoàn Tất Đơn Hàng', href: 'https://landing.takiuni.com' } },
      { id: 'ac4', type: 'coupon', props: { label: 'MÃ GIẢM THÊM 10% + FREESHIP', code: 'BACK10', note: 'Hết hạn sau 4 giờ kể từ lúc nhận email này', bgColor: '#fff1f2', borderColor: '#e11d48', textColor: '#9f1239' } },
      { id: 'ac5', type: 'footer', props: { company: '{{brand}}', address: 'Hotline hỗ trợ đơn hàng: 1900 6868', unsubscribeLabel: 'Ngừng nhận email nhắc đơn' } },
    ],
  },
  {
    id: 'flash-sale-24h',
    name: 'Flash Sale 24H Bùng Nổ Doanh Số',
    category: 'Khuyến mãi',
    subject: '🔥 FLASH SALE 24H: Giảm tới 50% duy nhất hôm nay cho {{fullName}}',
    preheader: 'Chỉ mở trong 24 giờ — số lượng giới hạn 50 suất đầu tiên.',
    accentColor: '#ea580c',
    blocks: [
      { id: 'fs1', type: 'header', props: { brand: '{{brand}}', tagline: '⚡ FLASH SALE 24 GIỜ', bgColor: '#7c2d12', textColor: '#ffffff' } },
      { id: 'fs2', type: 'hero', props: { badge: 'GIẢM SỐC 50%', heading: 'Đại Tiệc Ưu Đãi Lớn Nhất Tháng!', subtitle: 'Chào {{fullName}}, toàn bộ bộ sưu tập bán chạy nhất đang giảm sâu chưa từng có. Nhanh tay trước khi hết suất!', imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1000&q=80', accentColor: '#ea580c' } },
      { id: 'fs3', type: 'coupon', props: { label: 'MÃ FLASH SALE', code: 'FLASH50', note: 'Áp dụng cho 50 đơn hàng đầu tiên trong ngày', bgColor: '#ffedd5', borderColor: '#ea580c', textColor: '#9a3412' } },
      { id: 'fs4', type: 'button', props: { label: 'Săn Deal Ngay Trước Khi Hết →', href: 'https://landing.takiuni.com', bgColor: '#ea580c', textColor: '#ffffff' } },
      { id: 'fs5', type: 'footer', props: { company: '{{brand}}', address: 'Hệ thống Showroom Toàn Quốc', unsubscribeLabel: 'Hủy đăng ký khuyến mãi' } },
    ],
  },
  {
    id: 'booking-reminder',
    name: 'Xác Nhận & Nhắc Lịch Hẹn (Spa/Clinic)',
    category: 'Lịch hẹn',
    subject: '📅 Xác nhận lịch hẹn của {{fullName}} + Quà tặng tại Showroom',
    preheader: 'Chuyên viên đã giữ khung giờ ưu tiên cho bạn, không cần chờ đợi.',
    accentColor: '#0284c7',
    blocks: [
      { id: 'br1', type: 'header', props: { brand: '{{brand}}', tagline: 'Xác nhận lịch hẹn VIP', bgColor: '#0c4a6e', textColor: '#ffffff' } },
      { id: 'br2', type: 'text', props: { heading: 'Lịch hẹn của {{fullName}} đã được xác nhận!', body: 'Cảm ơn bạn đã đặt lịch tư vấn/trải nghiệm cùng chuyên gia của chúng tôi.\n\n• Ưu tiên tiếp đón không cần chờ đợi.\n• Miễn phí kiểm tra & soi chiếu chuyên sâu trị giá 500.000đ.\n• Nếu cần dời lịch, vui lòng phản hồi trực tiếp email này hoặc gọi hotline.' } },
      { id: 'br3', type: 'button', props: { label: 'Xem Chỉ Đường & Chi Tiết Lịch Hẹn →', href: 'https://landing.takiuni.com', bgColor: '#0284c7', textColor: '#ffffff' } },
      { id: 'br4', type: 'footer', props: { company: '{{brand}}', address: 'Mở cửa 08:30 – 20:30 tất cả các ngày trong tuần', unsubscribeLabel: 'Hủy nhận thông báo' } },
    ],
  },
  {
    id: 'webinar-invite',
    name: 'Mời Tham Dự Workshop / Webinar Trực Tuyến',
    category: 'Giáo dục',
    subject: '🎥 [Thư Mời VIP] Link phòng Zoom Workshop đặc biệt dành cho {{fullName}}',
    preheader: '20:00 Tối Thứ 5 — Tặng bộ tài liệu thực chiến cho người tham dự đúng giờ.',
    accentColor: '#7c3aed',
    blocks: [
      { id: 'wi1', type: 'header', props: { brand: '{{brand}}', tagline: 'Workshop Thực Chiến 2026', bgColor: '#2e1065', textColor: '#ffffff' } },
      { id: 'wi2', type: 'hero', props: { badge: 'MIỄN PHÍ 100%', heading: 'Đừng Bỏ Lỡ Buổi Live Tối Nay!', subtitle: 'Chào {{fullName}}, chúng tôi sẽ chia sẻ trọn bộ công thức X3 chuyển đổi & tự động hóa phễu bán hàng từng bước một.', imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80', accentColor: '#7c3aed' } },
      { id: 'wi3', type: 'button', props: { label: 'Vào Phòng Zoom / Nhóm Zalo Ngay →', href: 'https://landing.takiuni.com', bgColor: '#7c3aed', textColor: '#ffffff' } },
      { id: 'wi4', type: 'footer', props: { company: '{{brand}}', address: 'Học viện Đào tạo Trực tuyến', unsubscribeLabel: 'Hủy nhận thư mời' } },
    ],
  },
  {
    id: 'vip-upsell',
    name: 'Chào Nâng Cấp Gói VIP (Post-Purchase Upsell)',
    category: 'Upsell / LTV',
    subject: '👑 Đặc quyền nâng cấp VIP giảm 40% riêng cho khách hàng {{fullName}}',
    preheader: 'Ưu đãi tri ân chỉ gửi riêng cho khách đã đăng ký trước đó.',
    accentColor: '#b45309',
    blocks: [
      { id: 'vu1', type: 'header', props: { brand: '{{brand}}', tagline: 'Đặc quyền thành viên VIP', bgColor: '#1c1917', textColor: '#fef3c7' } },
      { id: 'vu2', type: 'text', props: { heading: 'Cảm ơn {{fullName}} đã tin tưởng đồng hành!', body: 'Vì bạn đã là khách hàng của chúng tôi, bạn được mở khóa quyền nâng cấp lên Gói VIP với mức giá ưu đãi giảm ngay 40% cùng chế độ hỗ trợ 1-1 trọn đời.' } },
      { id: 'vu3', type: 'button', props: { label: 'Mở Khóa Gói VIP (-40%) →', href: 'https://landing.takiuni.com', bgColor: '#b45309', textColor: '#ffffff' } },
      { id: 'vu4', type: 'footer', props: { company: '{{brand}}', address: 'Chăm sóc Khách hàng VIP', unsubscribeLabel: 'Hủy nhận ưu đãi VIP' } },
    ],
  },
  {
    id: 'winback-customer',
    name: 'Kích Hoạt Lại Khách Hàng Cũ (Win-Back)',
    category: 'Chăm sóc lại',
    subject: '💌 Đã lâu không gặp {{fullName}} — Chúng tôi gửi tặng bạn voucher 200K!',
    preheader: 'Quay lại trải nghiệm phiên bản mới với món quà tri ân không điều kiện.',
    accentColor: '#059669',
    blocks: [
      { id: 'wb1', type: 'header', props: { brand: '{{brand}}', tagline: 'Món quà tri ân dành riêng cho bạn', bgColor: '#064e3b', textColor: '#ffffff' } },
      { id: 'wb2', type: 'text', props: { heading: 'Chúng tôi rất nhớ bạn, {{fullName}}!', body: 'Thời gian qua chúng tôi đã nâng cấp rất nhiều sản phẩm & dịch vụ mới vượt trội hơn hẳn. Mời bạn quay lại trải nghiệm cùng voucher tri ân trị giá 200.000đ.' } },
      { id: 'wb3', type: 'coupon', props: { label: 'VOUCHER TRI ÂN 200.000Đ', code: 'MISSYOU200', note: 'Áp dụng trực tiếp khi đặt hàng hoặc đến cửa hàng', bgColor: '#ecfdf5', borderColor: '#10b981', textColor: '#065f46' } },
      { id: 'wb4', type: 'button', props: { label: 'Sử Dụng Voucher Ngay →', href: 'https://landing.takiuni.com', bgColor: '#059669', textColor: '#ffffff' } },
      { id: 'wb5', type: 'footer', props: { company: '{{brand}}', address: 'Luôn sẵn sàng phục vụ bạn', unsubscribeLabel: 'Hủy đăng ký' } },
    ],
  },
  {
    id: 'weekly-newsletter',
    name: 'Bản Tin Giá Trị & Case Study Hàng Tuần',
    category: 'Newsletter',
    subject: '📰 Bản tin tuần này: 3 bí quyết tăng gấp đôi đơn hàng thực tế',
    preheader: 'Đọc nhanh trong 2 phút — áp dụng ngay cho chiến dịch tuần mới.',
    accentColor: '#2563eb',
    blocks: [
      { id: 'nl1', type: 'header', props: { brand: '{{brand}}', tagline: 'Bản Tin Chiến Lược Hàng Tuần', bgColor: '#1e3a8a', textColor: '#ffffff' } },
      { id: 'nl2', type: 'text', props: { heading: 'Chào tuần mới năng lượng, {{fullName}}!', body: 'Tuần này chúng tôi tổng hợp 3 case study thực tế giúp khách hàng tăng tỷ lệ chuyển đổi từ 3.2% lên 8.7% chỉ nhờ tối ưu 1 khối trên Landing Page và chuỗi Email chăm sóc tự động.' } },
      { id: 'nl3', type: 'divider', props: { color: '#cbd5e1' } },
      { id: 'nl4', type: 'button', props: { label: 'Đọc Trọn Bộ Case Study →', href: 'https://landing.takiuni.com', bgColor: '#2563eb', textColor: '#ffffff' } },
      { id: 'nl5', type: 'footer', props: { company: '{{brand}}', address: 'Bản tin kiến thức phát hành mỗi sáng Thứ Hai', unsubscribeLabel: 'Hủy nhận bản tin' } },
    ],
  },
];

export interface RenderEmailOptions {
  vars?: Record<string, string>;
  baseUrl?: string;
  campaignId?: string;
  eventToken?: string;
  recipientEmail?: string;
}

export function renderEmailBlocksToHtml(
  blocks: EmailBlockNode[],
  options: RenderEmailOptions = {}
): string {
  const vars: Record<string, string> = {
    fullName: 'Quý khách',
    phone: '',
    email: options.recipientEmail || '',
    brand: 'LandingStudio',
    ...(options.vars || {}),
  };

  const wrapClickUrl = (rawHref: string): string => {
    const clean = interpolateEmailVars(rawHref || 'https://landing.takiuni.com', vars).trim();
    if (options.baseUrl && options.campaignId && /^https?:\/\//i.test(clean)) {
      const qs = new URLSearchParams({
        cid: options.campaignId,
        eid: options.eventToken || 'ev',
        url: clean,
      });
      return `${options.baseUrl.replace(/\/$/, '')}/api/email/track/click?${qs.toString()}`;
    }
    return clean;
  };

  const unsubHref =
    options.baseUrl && options.campaignId
      ? `${options.baseUrl.replace(/\/$/, '')}/api/email/unsubscribe?cid=${encodeURIComponent(
          options.campaignId
        )}&email=${encodeURIComponent(options.recipientEmail || '')}`
      : '#unsubscribe';

  const renderedBlocks = blocks
    .map((block) => {
      const p = block.props || {};
      const t = (val: unknown) => escapeHtml(interpolateEmailVars(String(val ?? ''), vars));

      switch (block.type) {
        case 'header':
          return `<tr><td style="background:${escapeHtml(p.bgColor || '#0f172a')};color:${escapeHtml(
            p.textColor || '#ffffff'
          )};padding:24px 28px;text-align:center;">
            <div style="font-size:20px;font-weight:900;letter-spacing:-0.02em;">${t(p.brand || '{{brand}}')}</div>
            ${
              p.tagline
                ? `<div style="font-size:12px;opacity:0.85;margin-top:4px;">${t(p.tagline)}</div>`
                : ''
            }
          </td></tr>`;

        case 'hero':
          return `<tr><td style="padding:28px 28px 16px;text-align:center;">
            ${
              p.badge
                ? `<div style="display:inline-block;background:${escapeHtml(
                    p.accentColor || '#4f46e5'
                  )};color:#ffffff;font-size:11px;font-weight:800;padding:4px 12px;border-radius:999px;letter-spacing:0.05em;margin-bottom:14px;">${t(
                    p.badge
                  )}</div>`
                : ''
            }
            <h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:900;color:#0f172a;">${t(
              p.heading || ''
            )}</h1>
            ${
              p.subtitle
                ? `<p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#475569;">${t(
                    p.subtitle
                  )}</p>`
                : ''
            }
            ${
              p.imageUrl
                ? `<div style="margin-top:20px;"><img src="${escapeHtml(
                    p.imageUrl
                  )}" alt="Banner" style="width:100%;max-height:280px;object-fit:cover;border-radius:14px;display:block;" /></div>`
                : ''
            }
          </td></tr>`;

        case 'text':
          return `<tr><td style="padding:16px 28px;">
            ${
              p.heading
                ? `<h2 style="margin:0 0 10px;font-size:18px;font-weight:800;color:#0f172a;">${t(
                    p.heading
                  )}</h2>`
                : ''
            }
            <div style="font-size:14px;line-height:1.7;color:#334155;">${t(p.body || '').replace(
              /\n/g,
              '<br/>'
            )}</div>
          </td></tr>`;

        case 'button':
          return `<tr><td style="padding:18px 28px;text-align:center;">
            <a href="${escapeHtml(
              wrapClickUrl(p.href || 'https://landing.takiuni.com')
            )}" style="display:inline-block;background:${escapeHtml(
            p.bgColor || '#4f46e5'
          )};color:${escapeHtml(
            p.textColor || '#ffffff'
          )};text-decoration:none;font-size:15px;font-weight:800;padding:14px 30px;border-radius:12px;">${t(
            p.label || 'Xem ngay'
          )}</a>
          </td></tr>`;

        case 'coupon':
          return `<tr><td style="padding:14px 28px;">
            <div style="background:${escapeHtml(p.bgColor || '#fef3c7')};border:2px dashed ${escapeHtml(
            p.borderColor || '#f59e0b'
          )};border-radius:14px;padding:18px;text-align:center;">
              <div style="font-size:11px;font-weight:800;color:${escapeHtml(
                p.textColor || '#92400e'
              )};letter-spacing:0.08em;">${t(p.label || 'MÃ ƯU ĐÃI')}</div>
              <div style="margin-top:6px;font-size:26px;font-weight:900;font-family:monospace;letter-spacing:0.12em;color:#0f172a;">${t(
                p.code || 'VIP30'
              )}</div>
              ${
                p.note
                  ? `<div style="margin-top:6px;font-size:12px;color:#475569;">${t(p.note)}</div>`
                  : ''
              }
            </div>
          </td></tr>`;

        case 'product':
          return `<tr><td style="padding:16px 28px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
              <tr>
                <td width="40%" style="vertical-align:top;">
                  <img src="${escapeHtml(
                    p.imageUrl || ''
                  )}" alt="Product" style="width:100%;height:160px;object-fit:cover;display:block;" />
                </td>
                <td width="60%" style="padding:16px;vertical-align:top;">
                  <div style="font-size:16px;font-weight:800;color:#0f172a;">${t(p.title || '')}</div>
                  <div style="margin-top:6px;">
                    <span style="font-size:18px;font-weight:900;color:#e11d48;">${t(
                      p.price || ''
                    )}</span>
                    ${
                      p.originalPrice
                        ? `<span style="margin-left:8px;font-size:12px;color:#94a3b8;text-decoration:line-through;">${t(
                            p.originalPrice
                          )}</span>`
                        : ''
                    }
                  </div>
                  <p style="margin:8px 0 12px;font-size:12px;line-height:1.5;color:#475569;">${t(
                    p.description || ''
                  )}</p>
                  <a href="${escapeHtml(
                    wrapClickUrl(p.href || 'https://landing.takiuni.com')
                  )}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 16px;border-radius:8px;">${t(
            p.ctaLabel || 'Mua ngay'
          )}</a>
                </td>
              </tr>
            </table>
          </td></tr>`;

        case 'divider':
          return `<tr><td style="padding:12px 28px;"><hr style="border:0;border-top:1px solid ${escapeHtml(
            p.color || '#e2e8f0'
          )};margin:0;" /></td></tr>`;

        case 'footer':
          return `<tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 28px;text-align:center;font-size:12px;color:#64748b;">
            <div style="font-weight:700;color:#334155;">${t(p.company || '{{brand}}')}</div>
            <div style="margin-top:4px;">${t(p.address || '')}</div>
            <div style="margin-top:10px;"><a href="${escapeHtml(
              unsubHref
            )}" style="color:#64748b;text-decoration:underline;">${t(
            p.unsubscribeLabel || 'Hủy đăng ký nhận email'
          )}</a></div>
          </td></tr>`;
      }
    })
    .join('\n');

  const openPixel =
    options.baseUrl && options.campaignId
      ? `<img src="${escapeHtml(
          `${options.baseUrl.replace(/\/$/, '')}/api/email/track/open?cid=${encodeURIComponent(
            options.campaignId
          )}&eid=${encodeURIComponent(options.eventToken || 'ev')}`
        )}" width="1" height="1" alt="" style="display:block;border:0;width:1px;height:1px;" />`
      : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,0.08);">
    ${renderedBlocks}
  </table>
  ${openPixel}
</body>
</html>`;
}

// Phase 22: Default Sales Pipeline Blueprints & Weighted Revenue Forecast
export const DEFAULT_PIPELINE_BLUEPRINTS: Array<{
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  stages: PipelineStage[];
}> = [
  {
    id: 'pipe_sales_main',
    name: 'Pipeline Bán Hàng Chính (TMĐT & B2B)',
    description: 'Theo dõi cơ hội từ lúc vào phễu tới khi chốt hợp đồng / thanh toán VietQR',
    isDefault: true,
    stages: [
      { id: 'stg_new', name: 'Lead Mới Vào', color: '#0ea5e9', winProbability: 15 },
      { id: 'stg_contacted', name: 'Đã Tư Vấn', color: '#6366f1', winProbability: 35 },
      { id: 'stg_proposal', name: 'Đã Gửi Báo Giá', color: '#f59e0b', winProbability: 65 },
      { id: 'stg_negotiation', name: 'Chốt Đơn / Chờ CK', color: '#ec4899', winProbability: 85 },
      { id: 'stg_won', name: 'Đã Thu Tiền (Won)', color: '#10b981', winProbability: 100 },
    ],
  },
  {
    id: 'pipe_service_booking',
    name: 'Pipeline Tư Vấn Dịch Vụ / Spa / Clinic',
    description: 'Chăm sóc khách đặt lịch hẹn Booking Calendar tới khi chốt liệu trình VIP',
    isDefault: false,
    stages: [
      { id: 'stg_bk_new', name: 'Đặt Lịch Mới', color: '#0ea5e9', winProbability: 25 },
      { id: 'stg_bk_confirmed', name: 'Đã Xác Nhận Hẹn', color: '#8b5cf6', winProbability: 50 },
      { id: 'stg_bk_arrived', name: 'Đã Đến Showroom', color: '#f59e0b', winProbability: 75 },
      { id: 'stg_bk_closed', name: 'Chốt Liệu Trình VIP', color: '#10b981', winProbability: 100 },
    ],
  },
];

export interface PipelineForecastSummary {
  openCount: number;
  openValueVnd: number;
  weightedForecastVnd: number;
  wonCount: number;
  wonValueVnd: number;
  lostCount: number;
  winRatePct: number;
}

export function calculatePipelineForecast(
  pipeline: Pick<PipelineDefinition, 'stages'>,
  opportunities: OpportunityRecord[]
): PipelineForecastSummary {
  const stageProbMap = new Map<string, number>();
  for (const s of pipeline.stages || []) {
    stageProbMap.set(s.id, Number(s.winProbability || 0));
  }

  let openCount = 0;
  let openValueVnd = 0;
  let weightedForecastVnd = 0;
  let wonCount = 0;
  let wonValueVnd = 0;
  let lostCount = 0;

  for (const opp of opportunities) {
    const val = Math.max(0, Number(opp.valueVnd || 0));
    if (opp.status === 'won') {
      wonCount += 1;
      wonValueVnd += val;
    } else if (opp.status === 'lost') {
      lostCount += 1;
    } else {
      openCount += 1;
      openValueVnd += val;
      const prob = stageProbMap.get(opp.stageId) ?? 30;
      weightedForecastVnd += Math.round((val * prob) / 100);
    }
  }

  const closedTotal = wonCount + lostCount;
  const winRatePct = closedTotal > 0 ? Math.round((wonCount / closedTotal) * 100) : 0;

  return {
    openCount,
    openValueVnd,
    weightedForecastVnd,
    wonCount,
    wonValueVnd,
    lostCount,
    winRatePct,
  };
}
