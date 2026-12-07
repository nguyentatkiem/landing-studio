import { createNodeId, slugify } from './tree';
import { createPhase6IndustryTemplate, PHASE6_STARTER_SECTIONS } from './phase6Templates';
import type { BlockNode, BlockType, PageDocument, TemplateId, ThemeConfig, ThemePreset } from './types';

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: '#6366f1',
  secondaryColor: '#0ea5e9',
  backgroundColor: '#ffffff',
  textColor: '#0f172a',
  fontFamily: 'Be Vietnam Pro',
  borderRadius: '12px',
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'indigo-saas',
    name: 'Indigo SaaS',
    theme: {
      primaryColor: '#6366f1',
      secondaryColor: '#0ea5e9',
      backgroundColor: '#ffffff',
      textColor: '#0f172a',
      fontFamily: 'Be Vietnam Pro',
      borderRadius: '12px',
    },
  },
  {
    id: 'emerald-fintech',
    name: 'Emerald Fintech',
    theme: {
      primaryColor: '#10b981',
      secondaryColor: '#0284c7',
      backgroundColor: '#ffffff',
      textColor: '#064e3b',
      fontFamily: 'Plus Jakarta Sans',
      borderRadius: '14px',
    },
  },
  {
    id: 'rose-commerce',
    name: 'Rose E-Commerce',
    theme: {
      primaryColor: '#e11d48',
      secondaryColor: '#f59e0b',
      backgroundColor: '#ffffff',
      textColor: '#1e293b',
      fontFamily: 'Be Vietnam Pro',
      borderRadius: '10px',
    },
  },
  {
    id: 'amber-luxury',
    name: 'Amber Luxury (BĐS)',
    theme: {
      primaryColor: '#b45309',
      secondaryColor: '#d97706',
      backgroundColor: '#fffbeb',
      textColor: '#1c1917',
      fontFamily: 'Plus Jakarta Sans',
      borderRadius: '8px',
    },
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    theme: {
      primaryColor: '#818cf8',
      secondaryColor: '#38bdf8',
      backgroundColor: '#020617',
      textColor: '#f8fafc',
      fontFamily: 'Inter',
      borderRadius: '12px',
    },
  },
  {
    id: 'minimal-slate',
    name: 'Minimal Agency',
    theme: {
      primaryColor: '#0f172a',
      secondaryColor: '#475569',
      backgroundColor: '#ffffff',
      textColor: '#0f172a',
      fontFamily: 'Inter',
      borderRadius: '6px',
    },
  },
];

export function createDefaultBlock(type: BlockType): BlockNode {
  const id = createNodeId(type);
  switch (type) {
    case 'section':
      return {
        id,
        type: 'section',
        name: 'Section',
        props: { tag: 'section' },
        styles: {
          base: {
            width: '100%',
            paddingTop: '64px',
            paddingBottom: '64px',
            paddingLeft: '24px',
            paddingRight: '24px',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          },
          mobile: {
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        },
        children: [createDefaultBlock('container')],
      };

    case 'container':
      return {
        id,
        type: 'container',
        name: 'Container',
        props: {},
        styles: {
          base: {
            width: '100%',
            maxWidth: '1120px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            paddingTop: '12px',
            paddingBottom: '12px',
            paddingLeft: '12px',
            paddingRight: '12px',
          },
        },
        children: [],
      };

    case 'columns':
      return {
        id,
        type: 'columns',
        name: 'Columns Grid',
        props: { columns: 3 },
        styles: {
          base: {
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '24px',
          },
          tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
          mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        },
        children: [
          createDefaultBlock('icon-box'),
          createDefaultBlock('icon-box'),
          createDefaultBlock('icon-box'),
        ],
      };

    case 'navbar':
      return {
        id,
        type: 'navbar',
        name: 'Thanh điều hướng (Navbar)',
        props: {
          brand: 'LandingStudio',
          links: [
            { label: 'Tính năng', href: '#features' },
            { label: 'Bảng giá', href: '#pricing' },
            { label: 'Hỏi đáp', href: '#faq' },
          ],
          ctaLabel: 'Dùng thử ngay',
          ctaHref: '#register',
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            borderWidth: '0 0 1px 0',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            paddingTop: '14px',
            paddingBottom: '14px',
            paddingLeft: '24px',
            paddingRight: '24px',
          },
        },
      };

    case 'heading':
      return {
        id,
        type: 'heading',
        name: 'Tiêu đề',
        props: {
          text: 'Tạo Landing Page chuyển đổi cao chỉ trong 5 phút',
          level: 'h2',
        },
        styles: {
          base: {
            fontSize: '36px',
            fontWeight: '800',
            lineHeight: '1.2',
            color: '#0f172a',
            textAlign: 'center',
            marginBottom: '8px',
          },
          mobile: { fontSize: '26px' },
        },
      };

    case 'text':
      return {
        id,
        type: 'text',
        name: 'Đoạn văn',
        props: {
          text: 'Kéo thả trực quan, tùy biến mọi chi tiết và xuất bản ngay lập tức không cần viết một dòng code nào.',
        },
        styles: {
          base: {
            fontSize: '16px',
            fontWeight: '400',
            lineHeight: '1.65',
            color: '#475569',
            textAlign: 'center',
            maxWidth: '680px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
        },
      };

    case 'button':
      return {
        id,
        type: 'button',
        name: 'Nút bấm CTA',
        props: {
          label: 'Bắt đầu miễn phí ngay',
          href: '#register',
          openInNewTab: false,
          align: 'center',
        },
        styles: {
          base: {
            backgroundColor: '#6366f1',
            color: '#ffffff',
            fontSize: '16px',
            fontWeight: '600',
            paddingTop: '14px',
            paddingBottom: '14px',
            paddingLeft: '28px',
            paddingRight: '28px',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)',
          },
        },
      };

    case 'badge':
      return {
        id,
        type: 'badge',
        name: 'Nhãn nổi bật',
        props: {
          text: '✨ Phiên bản All-in-One 2026',
          align: 'center',
        },
        styles: {
          base: {
            backgroundColor: '#eef2ff',
            color: '#4f46e5',
            fontSize: '13px',
            fontWeight: '600',
            paddingTop: '6px',
            paddingBottom: '6px',
            paddingLeft: '14px',
            paddingRight: '14px',
            borderRadius: '9999px',
          },
        },
      };

    case 'image':
      return {
        id,
        type: 'image',
        name: 'Hình ảnh',
        props: {
          src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
          alt: 'Landing Page Preview',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '900px',
            height: '420px',
            objectFit: 'cover',
            borderRadius: '16px',
            marginLeft: 'auto',
            marginRight: 'auto',
            boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.2)',
          },
          mobile: { height: '240px' },
        },
      };

    case 'video':
      return {
        id,
        type: 'video',
        name: 'Video Embed',
        props: {
          url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          title: 'Video giới thiệu sản phẩm',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '840px',
            height: '460px',
            borderRadius: '16px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
          mobile: { height: '220px' },
        },
      };

    case 'icon-box':
      return {
        id,
        type: 'icon-box',
        name: 'Thẻ tính năng',
        props: {
          icon: 'zap',
          title: 'Kéo thả siêu tốc',
          description: 'Tối ưu quy trình dựng trang chỉ trong vài phút với hàng chục khối thiết kế sẵn.',
        },
        styles: {
          base: {
            backgroundColor: '#f8fafc',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '16px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
            textAlign: 'left',
          },
        },
      };

    case 'testimonial':
      return {
        id,
        type: 'testimonial',
        name: 'Đánh giá khách hàng',
        props: {
          quote:
            'Từ khi chuyển sang LandingStudio, team marketing của tôi tự dựng 10 chiến dịch mỗi tuần mà không cần chờ đội IT. Tỷ lệ chuyển đổi tăng gấp 2.4 lần!',
          author: 'Trần Minh Quân',
          role: 'CEO, TechViet Commerce',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          rating: 5,
        },
        styles: {
          base: {
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '16px',
            paddingTop: '26px',
            paddingBottom: '26px',
            paddingLeft: '24px',
            paddingRight: '24px',
            boxShadow: '0 8px 24px -10px rgba(15,23,42,0.08)',
          },
        },
      };

    case 'stats':
      return {
        id,
        type: 'stats',
        name: 'Con số nổi bật (KPI)',
        props: {
          items: [
            { value: '12,500+', label: 'Khách hàng đang dùng' },
            { value: '3.2x', label: 'Tăng tỷ lệ chốt đơn' },
            { value: '99.9%', label: 'Uptime Cloudflare CDN' },
            { value: '< 5 phút', label: 'Để xuất bản trang mới' },
          ],
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            borderRadius: '20px',
            paddingTop: '36px',
            paddingBottom: '36px',
            paddingLeft: '28px',
            paddingRight: '28px',
          },
        },
      };

    case 'accordion':
      return {
        id,
        type: 'accordion',
        name: 'Câu hỏi thường gặp (FAQ)',
        props: {
          items: [
            {
              question: 'Tôi không biết lập trình có dùng được không?',
              answer:
                'Hoàn toàn được! Mọi thành phần đều kéo thả trực quan và chỉnh sửa chữ trực tiếp ngay trên màn hình.',
            },
            {
              question: 'Landing Page xuất ra có tối ưu tốc độ và Mobile không?',
              answer:
                'Có. Hệ thống hỗ trợ tùy chỉnh riêng giao diện Desktop, Tablet, Mobile và xuất HTML siêu nhẹ chuẩn SEO.',
            },
            {
              question: 'Dữ liệu khách điền Form được lưu ở đâu?',
              answer:
                'Toàn bộ Leads được lưu tự động vào Dashboard SaaS trên Cloudflare D1 và bạn có thể xuất CSV bất kỳ lúc nào.',
            },
          ],
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '780px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
        },
      };

    case 'gallery':
      return {
        id,
        type: 'gallery',
        name: 'Thư viện ảnh (Gallery)',
        props: {
          columns: 3,
          images: [
            {
              src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
              caption: 'Dashboard phân tích trực quan',
            },
            {
              src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
              caption: 'Đội ngũ vận hành chuyên nghiệp',
            },
            {
              src: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=800&q=80',
              caption: 'Triển khai nhanh chóng đa thiết bị',
            },
          ],
        },
        styles: {
          base: { width: '100%', gap: '16px' },
        },
      };

    case 'logo-cloud':
      return {
        id,
        type: 'logo-cloud',
        name: 'Logo đối tác',
        props: {
          title: 'ĐƯỢC TIN DÙNG BỞI HƠN 500+ DOANH NGHIỆP & AGENCY',
          logos: ['TAKI GROUP', 'VIETTECH', 'CLOUDNOVA', 'FINFLOW', 'GROWTHLAB', 'SHOPMAX'],
        },
        styles: {
          base: {
            width: '100%',
            paddingTop: '16px',
            paddingBottom: '16px',
            textAlign: 'center',
            color: '#64748b',
          },
        },
      };

    case 'sticker':
      return {
        id,
        type: 'sticker',
        name: 'Nhãn Sale / Sticker',
        props: {
          text: 'GIẢM 50%',
          subtext: 'HÔM NAY',
          variant: 'starburst', // 'starburst' | 'pill' | 'ribbon'
        },
        styles: {
          base: {
            backgroundColor: '#e11d48',
            color: '#ffffff',
            fontSize: '18px',
            fontWeight: '800',
            borderRadius: '9999px',
            boxShadow: '0 14px 28px -6px rgba(225, 29, 72, 0.5)',
          },
        },
        animation: { entrance: 'zoom-in', attention: 'pulse', durationMs: 500, delayMs: 0 },
      };

    case 'shape':
      return {
        id,
        type: 'shape',
        name: 'Hình khối trang trí',
        props: {
          shape: 'rounded', // 'rounded' | 'circle' | 'pill' | 'blob'
        },
        styles: {
          base: {
            width: '180px',
            height: '180px',
            backgroundGradient: 'linear-gradient(135deg, rgba(99,102,241,0.28) 0%, rgba(14,165,233,0.22) 100%)',
            borderRadius: '28px',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'rgba(129, 140, 248, 0.35)',
          },
        },
      };

    case 'before-after':
      return {
        id,
        type: 'before-after',
        name: 'So sánh Trước / Sau',
        props: {
          beforeImage: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1000&q=80',
          afterImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
          beforeLabel: 'TRƯỚC',
          afterLabel: 'SAU 14 NGÀY',
          initialPosition: 50,
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '820px',
            height: '440px',
            borderRadius: '20px',
            marginLeft: 'auto',
            marginRight: 'auto',
            boxShadow: '0 20px 40px -12px rgba(15,23,42,0.2)',
          },
          mobile: { height: '280px' },
        },
      };

    case 'lucky-spin':
      return {
        id,
        type: 'lucky-spin',
        name: 'Vòng Quay May Mắn',
        props: {
          buttonText: 'QUAY NGAY',
          subtitle: 'Mỗi khách hàng có 1 lượt quay nhận mã giảm giá trực tiếp!',
          prizes: [
            { label: 'Giảm 50%', color: '#e11d48' },
            { label: 'Freeship', color: '#f59e0b' },
            { label: 'Voucher 200K', color: '#6366f1' },
            { label: 'Quà 300K', color: '#10b981' },
            { label: 'Giảm 30%', color: '#8b5cf6' },
            { label: 'Mua 1 Tặng 1', color: '#0ea5e9' },
          ],
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '680px',
            backgroundColor: 'rgba(255,255,255,0.08)',
            borderRadius: '24px',
            paddingTop: '32px',
            paddingBottom: '32px',
            paddingLeft: '24px',
            paddingRight: '24px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
        },
      };

    case 'shopee-reviews':
      return {
        id,
        type: 'shopee-reviews',
        name: 'Đánh Giá Shopee (4.9★)',
        props: {
          averageRating: 4.9,
          totalReviews: 2486,
          reviews: [
            {
              author: 'ngocanh_96',
              rating: 5,
              variant: 'Phân loại: Combo Tiết Kiệm',
              comment: 'Giao hàng siêu nhanh, đóng gói cực kỳ cẩn thận. Dùng thử thấy hiệu quả ngay từ tuần đầu tiên, chắc chắn sẽ ủng hộ shop dài dài!',
              date: '2 ngày trước',
              images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80'],
            },
            {
              author: 'minhquan.hn',
              rating: 5,
              variant: 'Phân loại: Bản Pro Chính Hãng',
              comment: 'Chất lượng vượt xa tầm giá, nhân viên tư vấn nhiệt tình 10 điểm. Đáng đồng tiền bát gạo!',
              date: '5 ngày trước',
              images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80'],
            },
            {
              author: 'thuytrang.sg',
              rating: 5,
              variant: 'Phân loại: Full Box Quà Tặng',
              comment: 'Đặt lần thứ 3 cho cả gia đình dùng. Hàng chính hãng check mã QR chuẩn đét nhé mọi người.',
              date: '1 tuần trước',
              images: [],
            },
          ],
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '20px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
          },
        },
      };

    case 'video-reels':
      return {
        id,
        type: 'video-reels',
        name: 'Video Reels 9:16',
        props: {
          items: [
            {
              title: 'Review thực tế sau 7 ngày',
              author: '@linhchi.beauty',
              views: '142K',
              poster: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
              videoUrl: '',
            },
            {
              title: 'Unbox & Test lực hút thực tế',
              author: '@namtech.review',
              views: '89.5K',
              poster: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80',
              videoUrl: '',
            },
            {
              title: 'Khách hàng phản hồi bất ngờ',
              author: '@hanhphuc.home',
              views: '210K',
              poster: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
              videoUrl: '',
            },
          ],
        },
        styles: { base: { width: '100%' } },
      };

    case 'comparison-table':
      return {
        id,
        type: 'comparison-table',
        name: 'Bảng So Sánh ✓ / ✕',
        props: {
          usTitle: 'Sản phẩm của chúng tôi',
          themTitle: 'Giải pháp thông thường',
          rows: [
            { feature: 'Hiệu quả rõ rệt ngay tuần đầu', us: true, them: false },
            { feature: 'Bảo hành 1 đổi 1 chính hãng 12 tháng', us: true, them: false },
            { feature: 'Miễn phí vận chuyển & kiểm tra hàng', us: true, them: false },
            { feature: 'Hỗ trợ chuyên gia 1-1 suốt quá trình dùng', us: true, them: false },
            { feature: 'Chi phí minh bạch, không phát sinh', us: true, them: true },
          ],
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
          },
        },
      };

    case 'timeline':
      return {
        id,
        type: 'timeline',
        name: 'Lộ Trình / Quy Trình',
        props: {
          steps: [
            { step: '01', title: 'Đăng ký & Tư vấn 1-1', desc: 'Chuyên viên tiếp nhận nhu cầu và phân tích giải pháp phù hợp nhất chỉ trong 15 phút.' },
            { step: '02', title: 'Thiết kế lộ trình riêng', desc: 'Xây dựng phương án tối ưu chi phí, minh bạch từng hạng mục và cam kết thời gian.' },
            { step: '03', title: 'Triển khai nhanh chóng', desc: 'Thực hiện chuẩn quy trình chuyên nghiệp, cập nhật tiến độ liên tục cho khách hàng.' },
            { step: '04', title: 'Nghiệm thu & Bảo hành dài hạn', desc: 'Bàn giao hoàn thiện, hướng dẫn chi tiết và đồng hành bảo hành trọn đời.' },
          ],
        },
        styles: { base: { width: '100%' } },
      };

    case 'progress-bar':
      return {
        id,
        type: 'progress-bar',
        name: 'Thanh Khan Hiếm Suất',
        props: {
          label: '🔥 Đã có 43/50 suất ưu đãi được đăng ký hôm nay — Chỉ còn 7 suất!',
          current: 43,
          total: 50,
          barColor: '#e11d48',
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#fecdd3',
            borderRadius: '14px',
            paddingTop: '16px',
            paddingBottom: '16px',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        },
      };

    case 'tabs':
      return {
        id,
        type: 'tabs',
        name: 'Tab Switcher',
        props: {
          tabs: [
            {
              label: 'Chi tiết nổi bật',
              title: 'Công nghệ & Chất liệu đạt chuẩn quốc tế',
              content: 'Sản phẩm được nghiên cứu tối ưu cho người Việt, kiểm định chất lượng nghiêm ngặt từng lô sản xuất trước khi giao tới tay khách hàng.',
            },
            {
              label: 'Hướng dẫn / Bảng Size',
              title: 'Dễ dàng lựa chọn & sử dụng trong 2 phút',
              content: 'Size S (45–53kg) • Size M (54–62kg) • Size L (63–72kg) • Size XL (73–85kg). Hỗ trợ đổi size tận nhà miễn phí trong 30 ngày.',
            },
            {
              label: 'Chính sách bảo hành',
              title: 'Cam kết 1 đổi 1 & Hoàn tiền minh bạch',
              content: 'Kiểm tra hàng thoải mái trước khi thanh toán. Bảo hành chính hãng 12 tháng, hoàn tiền 100% nếu phát hiện hàng kém chất lượng.',
            },
          ],
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '18px',
            paddingTop: '24px',
            paddingBottom: '24px',
            paddingLeft: '24px',
            paddingRight: '24px',
          },
        },
      };

    case 'divider':
      return {
        id,
        type: 'divider',
        name: 'Đường kẻ ngang',
        props: {},
        styles: {
          base: {
            width: '100%',
            height: '1px',
            backgroundColor: '#e2e8f0',
            marginTop: '16px',
            marginBottom: '16px',
          },
        },
      };

    case 'spacer':
      return {
        id,
        type: 'spacer',
        name: 'Khoảng trống',
        props: {},
        styles: { base: { width: '100%', height: '32px' } },
      };

    case 'countdown':
      return {
        id,
        type: 'countdown',
        name: 'Đếm ngược ưu đãi',
        props: { label: 'Ưu đãi kết thúc sau:', hoursFromNow: 24 },
        styles: {
          base: {
            backgroundColor: '#0f172a',
            color: '#ffffff',
            borderRadius: '14px',
            paddingTop: '20px',
            paddingBottom: '20px',
            paddingLeft: '24px',
            paddingRight: '24px',
            maxWidth: '520px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
        },
      };

    case 'form':
      return {
        id,
        type: 'form',
        name: 'Form đăng ký / Lead',
        props: {
          title: 'Đăng ký nhận tư vấn miễn phí',
          subtitle: 'Để lại thông tin, đội ngũ của chúng tôi sẽ liên hệ trong 15 phút.',
          submitText: 'Gửi đăng ký ngay',
          successMessage: 'Cảm ơn bạn! Thông tin đã được ghi nhận thành công.',
          fields: [
            { name: 'fullName', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A', required: true },
            { name: 'phone', label: 'Số điện thoại', type: 'tel', placeholder: '09xx xxx xxx', required: true },
            { name: 'email', label: 'Email', type: 'email', placeholder: 'ban@congty.vn', required: false },
          ],
        },
        styles: {
          base: {
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '16px',
            paddingTop: '32px',
            paddingBottom: '32px',
            paddingLeft: '28px',
            paddingRight: '28px',
            maxWidth: '540px',
            width: '100%',
            marginLeft: 'auto',
            marginRight: 'auto',
            boxShadow: '0 20px 35px -12px rgba(15, 23, 42, 0.12)',
          },
        },
      };

    case 'product-showcase':
      return {
        id,
        type: 'product-showcase',
        name: 'Thẻ Sản Phẩm Chọn Biến Thể',
        props: {
          badge: '🔥 BÁN CHẠY #1 THÁNG NÀY',
          title: 'Combo Serum Phục Hồi & Kem Chống Nắng Cao Cấp',
          rating: 4.9,
          soldCount: 3840,
          images: [
            'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80',
          ],
          variants: [
            { name: 'Lẻ 1 chai (30ml)', price: 490000, originalPrice: 690000, tag: 'Tiết kiệm 29%' },
            { name: 'Combo 2 chai + Tặng Mini', price: 890000, originalPrice: 1380000, tag: 'Bán chạy nhất' },
            { name: 'Liệu trình VIP 3 chai', price: 1190000, originalPrice: 2070000, tag: 'Giảm 42% + Freeship' },
          ],
          ctaText: 'Đặt mua nhanh ngay',
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
            boxShadow: '0 20px 40px -15px rgba(15,23,42,0.1)',
          },
        },
      };

    case 'pricing-toggle':
      return {
        id,
        type: 'pricing-toggle',
        name: 'Bảng Giá Tháng / Năm',
        props: {
          yearlyDiscountLabel: 'Tiết kiệm 30%',
          plans: [
            {
              name: 'Gói Cơ Bản',
              monthlyPrice: '299.000đ',
              yearlyPrice: '209.000đ',
              desc: 'Phù hợp shop mới khởi chạy quảng cáo',
              features: ['Tối đa 5 chiến dịch đồng thời', 'Báo cáo chuyển đổi cơ bản', 'Hỗ trợ qua Zalo giờ hành chính'],
              cta: 'Chọn gói Cơ Bản',
              featured: false,
            },
            {
              name: 'Gói Tăng Trưởng Pro',
              monthlyPrice: '599.000đ',
              yearlyPrice: '419.000đ',
              desc: 'Lựa chọn số 1 của đội Performance Marketing',
              features: ['Không giới hạn chiến dịch & Lead', 'Tích hợp Webhook Sheets & Telegram', 'A/B Testing + AI Copywriter', 'Hỗ trợ ưu tiên 24/7'],
              cta: 'Đăng ký gói Pro ngay',
              featured: true,
            },
            {
              name: 'Gói Doanh Nghiệp',
              monthlyPrice: '1.290.000đ',
              yearlyPrice: '899.000đ',
              desc: 'Dành cho Agency & hệ thống đa chi nhánh',
              features: ['Đa Workspace & 15 tài khoản nhân sự', 'Tên miền riêng không giới hạn', 'Đào tạo setup 1-1 chuyên sâu'],
              cta: 'Liên hệ tư vấn VIP',
              featured: false,
            },
          ],
        },
        styles: { base: { width: '100%' } },
      };

    case 'order-bump':
      return {
        id,
        type: 'order-bump',
        name: 'Combo Mua Kèm (Order Bump)',
        props: {
          heading: '🎁 Ưu Đãi Mua Kèm Chỉ Dành Riêng Cho Đơn Hàng Hôm Nay',
          baseProductName: 'Sản phẩm chính (Đã áp dụng giảm giá)',
          basePrice: 590000,
          addons: [
            { id: 'addon-1', title: 'Thêm Phiên bản Mini du lịch 15ml', price: 99000, originalPrice: 250000, badge: 'Giảm 60%' },
            { id: 'addon-2', title: 'Gói Bảo hành VIP 1 đổi 1 tận nhà 24 tháng', price: 79000, originalPrice: 199000, badge: 'Khuyên dùng' },
            { id: 'addon-3', title: 'Hộp quà tặng cao cấp + Thiệp viết tay', price: 49000, originalPrice: 120000, badge: 'Quà tặng' },
          ],
          submitText: 'Xác nhận đặt đơn với giá ưu đãi',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '720px',
            marginLeft: 'auto',
            marginRight: 'auto',
            backgroundColor: '#fffbeb',
            borderWidth: '2px',
            borderStyle: 'dashed',
            borderColor: '#f59e0b',
            borderRadius: '20px',
            paddingTop: '24px',
            paddingBottom: '24px',
            paddingLeft: '24px',
            paddingRight: '24px',
          },
        },
      };

    case 'google-map':
      return {
        id,
        type: 'google-map',
        name: 'Bản Đồ Showroom & Địa Chỉ',
        props: {
          title: 'Ghé Thăm Showroom Trải Nghiệm Trực Tiếp',
          address: 'Số 88 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          hotline: '1900 8868',
          hours: '08:30 – 21:30 (Tất cả các ngày trong tuần)',
          embedUrl: 'https://maps.google.com/maps?q=Ho%20Chi%20Minh%20City&t=&z=14&ie=UTF8&iwloc=&output=embed',
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            paddingTop: '20px',
            paddingBottom: '20px',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        },
      };

    case 'marquee-ticker':
      return {
        id,
        type: 'marquee-ticker',
        name: 'Thanh Chữ Chạy Vô Hạn (Marquee)',
        props: {
          items: [
            '⚡ MIỄN PHÍ GIAO HÀNG TOÀN QUỐC',
            '🎁 MUA 1 TẶNG 1 CHỈ HÔM NAY',
            '🛡️ BẢO HÀNH CHÍNH HÃNG 24 THÁNG',
            '⭐ 4.9/5 TỪ HƠN 15.000+ KHÁCH HÀNG',
            '🚀 KIỂM TRA HÀNG TRƯỚC KHI THANH TOÁN',
          ],
        },
        styles: {
          base: {
            width: '100%',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            paddingTop: '14px',
            paddingBottom: '14px',
          },
        },
      };

    case 'vn-checkout':
      return {
        id,
        type: 'vn-checkout',
        name: 'Form Chốt Đơn TMĐT VN (Tỉnh/Huyện/Xã + VietQR)',
        props: {
          heading: '🛒 Đặt Hàng Nhanh — Giao Tận Nhà Toàn Quốc',
          subtitle: 'Kiểm tra hàng thoải mái trước khi thanh toán • Miễn phí vận chuyển cho đơn từ 500K',
          freeShipThreshold: 500000,
          shippingFee: 30000,
          bankId: 'MB',
          accountNo: '0988886688',
          accountName: 'SHOP CHINH HANG',
          products: [
            { name: 'Combo 1 Hộp Dùng Thử', price: 390000, originalPrice: 550000 },
            { name: 'Combo 2 Hộp Tiết Kiệm (Freeship)', price: 690000, originalPrice: 1100000 },
            { name: 'Liệu Trình 3 Hộp + Quà VIP', price: 950000, originalPrice: 1650000 },
          ],
          submitText: 'Hoàn tất đặt hàng ngay',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '780px',
            marginLeft: 'auto',
            marginRight: 'auto',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '20px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
            boxShadow: '0 20px 40px -15px rgba(15,23,42,0.12)',
          },
        },
      };

    case 'quiz-funnel':
      return {
        id,
        type: 'quiz-funnel',
        name: 'Form Khảo Sát Nhiều Bước (Quiz Funnel)',
        props: {
          badge: '🎯 KHẢO SÁT 30 GIÂY — NHẬN BÁO GIÁ & LỘ TRÌNH RIÊNG',
          heading: 'Trả lời 2 câu hỏi nhanh để nhận phương án tối ưu nhất',
          steps: [
            {
              question: 'Bước 1: Nhu cầu ưu tiên hàng đầu của bạn hiện tại là gì?',
              options: [
                'Tư vấn giải pháp trọn gói tiết kiệm chi phí',
                'Tìm hiểu bảng giá & chính sách ưu đãi tháng này',
                'Đặt lịch trải nghiệm / khám thực tế trực tiếp',
                'Cần chuyên gia phân tích 1-1 theo nhu cầu riêng',
              ],
            },
            {
              question: 'Bước 2: Mức ngân sách dự kiến bạn đang cân nhắc?',
              options: [
                'Dưới 5 triệu đồng',
                'Từ 5 – 20 triệu đồng',
                'Từ 20 – 50 triệu đồng',
                'Trên 50 triệu đồng (Gói VIP ưu tiên)',
              ],
            },
          ],
          finalTitle: 'Hoàn tất! Nhập SĐT để nhận báo giá & quà tặng riêng',
          submitText: 'Nhận kết quả & ưu đãi ngay →',
          successMessage: 'Cảm ơn bạn! Chuyên viên đã nhận bảng khảo sát và sẽ gửi lộ trình chi tiết qua Zalo/SĐT ngay.',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '720px',
            marginLeft: 'auto',
            marginRight: 'auto',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '20px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
            boxShadow: '0 20px 40px -15px rgba(15,23,42,0.1)',
          },
        },
      };

    case 'booking-calendar':
      return {
        id,
        type: 'booking-calendar',
        name: 'Lịch Đặt Hẹn (Calendly)',
        props: {
          badge: '📅 ĐẶT LỊCH HẸN TRỰC TUYẾN 1-1',
          heading: 'Chọn Ngày & Khung Giờ Thuận Tiện Nhất Cho Bạn',
          subtitle: 'Xác nhận lịch ngay qua Zalo/SĐT • Hỗ trợ thêm tự động vào Google Calendar',
          services: [
            { name: 'Tư vấn chuyên sâu 1-1 (Miễn phí)', duration: '30 phút', price: 'Miễn phí' },
            { name: 'Trải nghiệm / Khám trực tiếp tại cơ sở', duration: '60 phút', price: 'Ưu đãi 0đ' },
            { name: 'Demo giải pháp riêng cho Doanh nghiệp', duration: '45 phút', price: 'VIP 1-1' },
          ],
          timeSlots: ['09:00', '10:00', '11:00', '14:00', '15:30', '17:00', '19:00'],
          location: 'Online Zoom / Trực tiếp tại Showroom',
          submitText: 'Xác nhận đặt lịch hẹn ngay',
          successMessage: 'Đặt lịch hẹn thành công! Chuyên viên sẽ gửi xác nhận & nhắc lịch trước 30 phút.',
        },
        styles: {
          base: {
            width: '100%',
            maxWidth: '860px',
            marginLeft: 'auto',
            marginRight: 'auto',
            backgroundColor: '#ffffff',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: '#e2e8f0',
            borderRadius: '22px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '24px',
            paddingRight: '24px',
            boxShadow: '0 20px 40px -15px rgba(15,23,42,0.1)',
          },
        },
      };
  }
}

/* ==================== 21 PRE-BUILT SECTIONS ==================== */

export interface StarterSectionPreset {
  id: string;
  label: string;
  description: string;
  category: 'header' | 'hero' | 'social' | 'features' | 'pricing' | 'faq' | 'conversion' | 'footer';
  build: () => BlockNode;
}

export function buildNavbarLight(): BlockNode {
  return createDefaultBlock('navbar');
}

export function buildNavbarDark(): BlockNode {
  const nav = createDefaultBlock('navbar');
  nav.name = 'Navbar Dark Glass';
  nav.styles.base.backgroundColor = '#0f172a';
  nav.styles.base.color = '#f8fafc';
  nav.styles.base.borderColor = '#1e293b';
  return nav;
}

export function buildHeroSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Hero Dark Gradient',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '88px',
        paddingBottom: '88px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundGradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: { paddingTop: '56px', paddingBottom: '56px', paddingLeft: '16px', paddingRight: '16px' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Hero Content',
        props: {},
        styles: {
          base: {
            width: '100%',
            maxWidth: '920px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
          },
        },
        children: [
          {
            ...createDefaultBlock('badge'),
            props: { text: '🚀 Nền tảng Landing Page All-in-One', align: 'center' },
            styles: {
              base: {
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                color: '#c7d2fe',
                fontSize: '13px',
                fontWeight: '600',
                paddingTop: '6px',
                paddingBottom: '6px',
                paddingLeft: '16px',
                paddingRight: '16px',
                borderRadius: '9999px',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'rgba(129, 140, 248, 0.4)',
              },
            },
          },
          {
            ...createDefaultBlock('heading'),
            props: { text: 'Thiết kế Landing Page kéo thả đẹp như Agency trong 10 phút', level: 'h1' },
            styles: {
              base: { fontSize: '48px', fontWeight: '800', lineHeight: '1.15', color: '#ffffff', textAlign: 'center' },
              mobile: { fontSize: '30px' },
            },
          },
          {
            ...createDefaultBlock('text'),
            props: {
              text: 'Mọi công cụ bạn cần trong một nơi duy nhất: kéo thả trực quan, chuẩn responsive, thu lead tự động về Cloudflare D1 và xuất HTML sạch chỉ với 1 cú click.',
            },
            styles: {
              base: { fontSize: '18px', lineHeight: '1.65', color: '#cbd5e1', textAlign: 'center', maxWidth: '680px' },
              mobile: { fontSize: '15px' },
            },
          },
          {
            ...createDefaultBlock('button'),
            props: { label: 'Dùng thử miễn phí ngay →', href: '#register', openInNewTab: false, align: 'center' },
            styles: {
              base: {
                backgroundColor: '#6366f1',
                color: '#ffffff',
                fontSize: '16px',
                fontWeight: '700',
                paddingTop: '16px',
                paddingBottom: '16px',
                paddingLeft: '32px',
                paddingRight: '32px',
                borderRadius: '12px',
                boxShadow: '0 14px 30px -6px rgba(99, 102, 241, 0.55)',
              },
            },
          },
        ],
      },
    ],
  };
}

export function buildHeroSplitSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Hero Split 2 Cột (Chữ + Ảnh)',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('columns'),
        type: 'columns',
        name: 'Split Grid',
        props: { columns: 2 },
        styles: {
          base: {
            width: '100%',
            maxWidth: '1120px',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '40px',
            alignItems: 'center',
          },
          mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        },
        children: [
          {
            id: createNodeId('container'),
            type: 'container',
            name: 'Left Copy',
            props: {},
            styles: { base: { display: 'flex', flexDirection: 'column', gap: '16px' } },
            children: [
              { ...createDefaultBlock('badge'), props: { text: '⚡ Tăng 300% hiệu suất bán hàng', align: 'left' } },
              {
                ...createDefaultBlock('heading'),
                props: { text: 'Biến mọi ý tưởng thành trang bán hàng hoàn chỉnh', level: 'h1' },
                styles: { base: { fontSize: '40px', fontWeight: '800', lineHeight: '1.18', color: '#0f172a', textAlign: 'left' }, mobile: { fontSize: '28px' } },
              },
              {
                ...createDefaultBlock('text'),
                props: { text: 'Hơn 20 khối dựng sẵn chuẩn UI/UX giúp doanh nghiệp triển khai chiến dịch quảng cáo chỉ trong vài phút.' },
                styles: { base: { fontSize: '16px', lineHeight: '1.65', color: '#475569', textAlign: 'left' } },
              },
              { ...createDefaultBlock('button'), props: { label: 'Khám phá ngay', href: '#register', align: 'left' } },
            ],
          },
          {
            ...createDefaultBlock('image'),
            props: {
              src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
              alt: 'Hero Split Preview',
            },
            styles: { base: { width: '100%', height: '380px', objectFit: 'cover', borderRadius: '20px', boxShadow: '0 24px 48px -15px rgba(15,23,42,0.22)' } },
          },
        ],
      },
    ],
  };
}

export function buildHeroVideoSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Hero Video Demo',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#020617',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Hero Video Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Xem cách tạo Landing Page chỉ trong 2 phút', level: 'h1' }, styles: { base: { fontSize: '40px', fontWeight: '800', color: '#ffffff', textAlign: 'center' }, mobile: { fontSize: '26px' } } },
          { ...createDefaultBlock('text'), props: { text: 'Video thực tế trải nghiệm kéo thả, tùy biến mobile và publish trực tiếp.' }, styles: { base: { fontSize: '16px', color: '#94a3b8', textAlign: 'center' } } },
          createDefaultBlock('video'),
        ],
      },
    ],
  };
}

export function buildHeroFlashSaleSection(): BlockNode {
  const hero = buildHeroSection();
  hero.name = 'Hero Flash Sale (Đỏ/Vàng)';
  hero.styles.base.backgroundGradient = 'linear-gradient(135deg, #7c2d12 0%, #be123c 100%)';
  const c = hero.children?.[0];
  if (c?.children) {
    c.children[0].props.text = '🔥 FLASH SALE GIẢM 50% DUY NHẤT HÔM NAY';
    c.children[1].props.text = 'Sở Hữu Bộ Sản Phẩm Best-Seller Với Giá Sốc';
    c.children[2].props.text = 'Miễn phí vận chuyển toàn quốc • Kiểm tra hàng trước khi thanh toán • Bảo hành 1 đổi 1.';
    c.children[3].props.label = 'Đặt hàng ngay — Giữ ưu đãi';
    c.children[3].styles.base.backgroundColor = '#f59e0b';
    c.children[3].styles.base.color = '#0f172a';
  }
  return hero;
}

export function buildLogoCloudSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Logo Đối Tác Tin Dùng',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '36px',
        paddingBottom: '36px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#f8fafc',
        borderWidth: '1px 0 1px 0',
        borderStyle: 'solid',
        borderColor: '#e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Logos Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px' } },
        children: [createDefaultBlock('logo-cloud')],
      },
    ],
  };
}

export function buildStatsSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thống Kê KPI (4 Con Số)',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '48px',
        paddingBottom: '48px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Stats Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px' } },
        children: [createDefaultBlock('stats')],
      },
    ],
  };
}

export function buildFeaturesSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Tính năng nổi bật (3 cột)',
    props: { tag: 'section', anchorId: 'features' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: { paddingTop: '48px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Features Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Mọi thứ bạn cần để bùng nổ chuyển đổi', level: 'h2' } },
          {
            ...createDefaultBlock('text'),
            props: { text: 'Không cần thuê designer hay lập trình viên. Kéo thả block dựng sẵn và tùy chỉnh theo nhận diện thương hiệu.' },
          },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: '3 Feature Cards',
            props: { columns: 3 },
            styles: {
              base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px', marginTop: '12px' },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              { ...createDefaultBlock('icon-box'), props: { icon: 'zap', title: 'Kéo thả không giới hạn', description: 'Tùy biến layout, màu sắc, khoảng cách và chỉnh sửa văn bản trực tiếp trên canvas.' } },
              { ...createDefaultBlock('icon-box'), props: { icon: 'smartphone', title: 'Tự động chuẩn Mobile', description: 'Xem trước và tinh chỉnh riêng giao diện Desktop, Tablet và Mobile.' } },
              { ...createDefaultBlock('icon-box'), props: { icon: 'rocket', title: 'Cloudflare Edge & D1', description: 'Publish toàn cầu siêu nhanh, lưu Lead tự động và xuất HTML sạch.' } },
            ],
          },
        ],
      },
    ],
  };
}

export function buildFeatureSplitShowcase(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Giới thiệu sản phẩm 2 cột',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('columns'),
        type: 'columns',
        name: 'Showcase 2 Col',
        props: { columns: 2 },
        styles: {
          base: { width: '100%', maxWidth: '1120px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '36px', alignItems: 'center' },
          mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        },
        children: [
          {
            ...createDefaultBlock('image'),
            props: { src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80', alt: 'Feature Showcase' },
            styles: { base: { width: '100%', height: '340px', objectFit: 'cover', borderRadius: '18px' } },
          },
          {
            id: createNodeId('container'),
            type: 'container',
            name: 'Feature Copy',
            props: {},
            styles: { base: { display: 'flex', flexDirection: 'column', gap: '14px' } },
            children: [
              { ...createDefaultBlock('badge'), props: { text: '🎯 Tối ưu tỷ lệ chốt đơn', align: 'left' } },
              { ...createDefaultBlock('heading'), props: { text: 'Quản lý tập trung toàn bộ chiến dịch & Leads', level: 'h2' }, styles: { base: { fontSize: '32px', fontWeight: '800', color: '#0f172a', textAlign: 'left' } } },
              { ...createDefaultBlock('text'), props: { text: 'Theo dõi lượt xem trực tiếp, nhận dữ liệu khách hàng đăng ký theo thời gian thực và xuất file CSV chỉ trong 1 click.' }, styles: { base: { fontSize: '15px', color: '#475569', textAlign: 'left', lineHeight: '1.7' } } },
            ],
          },
        ],
      },
    ],
  };
}

export function buildStepsProcessSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Quy trình 3 bước',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Steps Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Chỉ 3 bước để ra mắt trang bán hàng', level: 'h2' } },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: '3 Steps Grid',
            props: { columns: 3 },
            styles: {
              base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              { ...createDefaultBlock('icon-box'), props: { icon: 'sparkles', title: 'Bước 1: Chọn mẫu đẹp', description: 'Chọn từ kho Template theo ngành hoặc bắt đầu từ trang trắng.' } },
              { ...createDefaultBlock('icon-box'), props: { icon: 'zap', title: 'Bước 2: Kéo thả & Sửa chữ', description: 'Kéo thêm khối, thay ảnh từ Asset Manager và đổi màu nhận diện.' } },
              { ...createDefaultBlock('icon-box'), props: { icon: 'rocket', title: 'Bước 3: Xuất bản & Thu đơn', description: 'Nhấn Xuất bản lên link Live hoặc tải HTML đưa lên hosting bất kỳ.' } },
            ],
          },
        ],
      },
    ],
  };
}

export function buildGallerySection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thư viện ảnh sản phẩm',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Gallery Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Hình ảnh thực tế & Dự án nổi bật', level: 'h2' } },
          createDefaultBlock('gallery'),
        ],
      },
    ],
  };
}

export function buildPricingSection(): BlockNode {
  const makeTier = (name: string, price: string, desc: string, featured = false): BlockNode => ({
    id: createNodeId('container'),
    type: 'container',
    name: `Gói ${name}`,
    props: {},
    styles: {
      base: {
        backgroundColor: featured ? '#0f172a' : '#ffffff',
        borderWidth: featured ? '2px' : '1px',
        borderStyle: 'solid',
        borderColor: featured ? '#6366f1' : '#e2e8f0',
        borderRadius: '18px',
        paddingTop: '32px',
        paddingBottom: '32px',
        paddingLeft: '24px',
        paddingRight: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        boxShadow: featured ? '0 24px 48px -12px rgba(99,102,241,0.35)' : '0 4px 12px rgba(15,23,42,0.05)',
      },
    },
    children: [
      {
        ...createDefaultBlock('badge'),
        props: { text: featured ? '🔥 Phổ biến nhất' : name, align: 'left' },
        styles: {
          base: {
            backgroundColor: featured ? 'rgba(99,102,241,0.2)' : '#f1f5f9',
            color: featured ? '#a5b4fc' : '#334155',
            fontSize: '12px',
            fontWeight: '700',
            paddingTop: '5px',
            paddingBottom: '5px',
            paddingLeft: '12px',
            paddingRight: '12px',
            borderRadius: '9999px',
          },
        },
      },
      {
        ...createDefaultBlock('heading'),
        props: { text: price, level: 'h3' },
        styles: { base: { fontSize: '34px', fontWeight: '800', color: featured ? '#ffffff' : '#0f172a', textAlign: 'left' } },
      },
      {
        ...createDefaultBlock('text'),
        props: { text: desc },
        styles: { base: { fontSize: '14px', lineHeight: '1.6', color: featured ? '#cbd5e1' : '#64748b', textAlign: 'left' } },
      },
      {
        ...createDefaultBlock('button'),
        props: { label: `Chọn gói ${name}`, href: '#register', align: 'left' },
        styles: {
          base: {
            backgroundColor: featured ? '#6366f1' : '#0f172a',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '600',
            paddingTop: '12px',
            paddingBottom: '12px',
            paddingLeft: '20px',
            paddingRight: '20px',
            borderRadius: '10px',
            width: '100%',
          },
        },
      },
    ],
  });

  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Bảng giá (3 gói)',
    props: { tag: 'section', anchorId: 'pricing' },
    styles: {
      base: { width: '100%', paddingTop: '72px', paddingBottom: '72px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Pricing Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Bảng giá linh hoạt cho mọi quy mô', level: 'h2' } },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: 'Pricing Grid',
            props: { columns: 3 },
            styles: {
              base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px', marginTop: '12px' },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              makeTier('Starter', 'Miễn phí', 'Tạo tối đa 3 Landing Page, kéo thả đầy đủ block cơ bản và xuất HTML.'),
              makeTier('Pro SaaS', '299K/tháng', 'Không giới hạn trang, Cloud Sync D1, Asset Manager & Form Lead.', true),
              makeTier('Agency', '799K/tháng', 'Đa thành viên, White-label, Webhook CRM & hỗ trợ kỹ thuật ưu tiên.'),
            ],
          },
        ],
      },
    ],
  };
}

export function buildSingleOfferPricingSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thẻ Ưu Đãi Đơn (Chốt đơn)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Offer Card',
        props: {},
        styles: {
          base: {
            width: '100%',
            maxWidth: '580px',
            backgroundGradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            borderRadius: '24px',
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '32px',
            paddingRight: '32px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 25px 50px -12px rgba(15,23,42,0.35)',
          },
        },
        children: [
          { ...createDefaultBlock('badge'), props: { text: '🎁 COMBO TRỌN GÓI GIẢM 45%', align: 'center' } },
          { ...createDefaultBlock('heading'), props: { text: 'Chỉ 499.000đ (Giá gốc 890.000đ)', level: 'h2' }, styles: { base: { fontSize: '32px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } } },
          { ...createDefaultBlock('text'), props: { text: 'Tặng kèm bộ tài liệu hướng dẫn + Bảo hành 12 tháng + Miễn phí ship toàn quốc.' }, styles: { base: { fontSize: '15px', color: '#cbd5e1', textAlign: 'center' } } },
          { ...createDefaultBlock('button'), props: { label: 'Chốt đơn ưu đãi ngay', href: '#register', align: 'center' } },
        ],
      },
    ],
  };
}

export function buildTestimonialsSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Đánh giá khách hàng (3 cột)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '72px', paddingBottom: '72px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Testimonials Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Khách hàng nói gì về chúng tôi?', level: 'h2' } },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: 'Testimonials Grid',
            props: { columns: 3 },
            styles: {
              base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              createDefaultBlock('testimonial'),
              {
                ...createDefaultBlock('testimonial'),
                props: {
                  quote: 'Giao diện mượt, chỉnh Mobile riêng cực tiện. Xuất file HTML nhẹ tênh chạy quảng cáo Facebook rất rẻ.',
                  author: 'Lê Thảo Vy',
                  role: 'Founder, VyCosmetics',
                  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
                  rating: 5,
                },
              },
              {
                ...createDefaultBlock('testimonial'),
                props: {
                  quote: 'Agency bên tôi tiết kiệm 70% chi phí làm Landing Page cho khách nhờ tính năng Lưu Block cá nhân & Template.',
                  author: 'Phạm Hoàng Nam',
                  role: 'Director, GrowthMax Agency',
                  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                  rating: 5,
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function buildFaqSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Câu hỏi thường gặp (FAQ)',
    props: { tag: 'section', anchorId: 'faq' },
    styles: {
      base: { width: '100%', paddingTop: '72px', paddingBottom: '72px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'FAQ Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '820px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Câu hỏi thường gặp', level: 'h2' } },
          createDefaultBlock('accordion'),
        ],
      },
    ],
  };
}

export function buildCtaBannerSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'CTA Banner Nổi Bật',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '64px',
        paddingBottom: '64px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundGradient: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'CTA Box',
        props: {},
        styles: { base: { width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Sẵn sàng nhân đôi tỷ lệ chuyển đổi hôm nay?', level: 'h2' }, styles: { base: { fontSize: '36px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } } },
          { ...createDefaultBlock('text'), props: { text: 'Bắt đầu miễn phí ngay — không cần thẻ tín dụng, triển khai trong 5 phút.' }, styles: { base: { fontSize: '16px', color: '#e0f2fe', textAlign: 'center' } } },
          {
            ...createDefaultBlock('button'),
            props: { label: 'Tạo trang đầu tiên ngay →', href: '#register', align: 'center' },
            styles: { base: { backgroundColor: '#ffffff', color: '#0f172a', fontSize: '16px', fontWeight: '700', paddingTop: '14px', paddingBottom: '14px', paddingLeft: '28px', paddingRight: '28px', borderRadius: '12px' } },
          },
        ],
      },
    ],
  };
}

export function buildConversionFormSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Khối Đăng ký & Đếm ngược',
    props: { tag: 'section', anchorId: 'register' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundGradient: 'linear-gradient(180deg, #eef2ff 0%, #ffffff 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Conversion Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Nhận ưu đãi 50% chỉ trong hôm nay', level: 'h2' } },
          createDefaultBlock('countdown'),
          createDefaultBlock('form'),
        ],
      },
    ],
  };
}

export function buildNewsletterSection(): BlockNode {
  const form = createDefaultBlock('form');
  form.props.title = 'Tải miễn phí Ebook: 25 Mẫu Landing Page Tỷ Lệ Chuyển Đổi Cao';
  form.props.subtitle = 'Nhập email của bạn để nhận file PDF ngay lập tức.';
  form.props.submitText = 'Gửi Ebook cho tôi';
  form.props.fields = [
    { name: 'email', label: 'Địa chỉ Email', type: 'email', placeholder: 'email@congty.vn', required: true },
  ];
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Lead Magnet / Nhận Ebook',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '56px', paddingBottom: '56px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [form],
  };
}

export function buildFooterSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Footer Dark Pro',
    props: { tag: 'footer' },
    styles: {
      base: { width: '100%', paddingTop: '40px', paddingBottom: '40px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        ...createDefaultBlock('text'),
        props: { text: '© 2026 LandingStudio. Thiết kế nhanh bằng trình kéo thả All-in-One trên Cloudflare.' },
        styles: { base: { fontSize: '14px', color: '#94a3b8', textAlign: 'center' } },
      },
    ],
  };
}

export function buildFooterLightSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Footer Sáng Tối Giản',
    props: { tag: 'footer' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '32px',
        paddingBottom: '32px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        borderWidth: '1px 0 0 0',
        borderStyle: 'solid',
        borderColor: '#e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        ...createDefaultBlock('text'),
        props: { text: '© 2026 Thương hiệu của bạn • Hotline: 1900 xxxx • Email: contact@domain.vn' },
        styles: { base: { fontSize: '13px', color: '#64748b', textAlign: 'center' } },
      },
    ],
  };
}

export function buildFreeformHeroSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Canvas Tự Do (LadiPage Free-Form)',
    props: {
      tag: 'section',
      layoutMode: 'freeform',
      bottomDivider: { type: 'wave', color: '#ffffff', height: 64 },
    },
    styles: {
      base: {
        width: '100%',
        minHeight: '560px',
        backgroundGradient: 'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4f46e5 100%)',
        paddingTop: '0px',
        paddingBottom: '0px',
        paddingLeft: '0px',
        paddingRight: '0px',
      },
      mobile: {
        minHeight: '760px',
      },
    },
    children: [
      {
        ...createDefaultBlock('shape'),
        name: 'Khối nền Glow',
        props: { shape: 'circle' },
        styles: {
          base: {
            backgroundGradient: 'radial-gradient(circle, rgba(244,63,94,0.35) 0%, rgba(99,102,241,0) 70%)',
            borderRadius: '9999px',
          },
        },
        freeform: {
          desktop: { x: 640, y: 40, w: 420, h: 420, rotate: 0, zIndex: 1 },
          mobile: { x: 20, y: 360, w: 340, h: 340, rotate: 0, zIndex: 1 },
        },
      },
      {
        ...createDefaultBlock('badge'),
        name: 'Badge Flash Sale',
        props: { text: '🔥 CHẾ ĐỘ TỰ DO — KÉO THẢ MỌI VỊ TRÍ NHƯ LADIPAGE', align: 'left' },
        styles: {
          base: {
            backgroundColor: 'rgba(255,255,255,0.14)',
            color: '#fde68a',
            fontSize: '12px',
            fontWeight: '700',
            paddingTop: '6px',
            paddingBottom: '6px',
            paddingLeft: '14px',
            paddingRight: '14px',
            borderRadius: '9999px',
          },
        },
        freeform: {
          desktop: { x: 56, y: 72, w: 460, h: 38, rotate: 0, zIndex: 4 },
          mobile: { x: 16, y: 36, w: 358, h: 36, rotate: 0, zIndex: 4 },
        },
      },
      {
        ...createDefaultBlock('heading'),
        name: 'Tiêu đề Free-Form',
        props: {
          text: 'Thiết kế tự do từng pixel — Chốt đơn bùng nổ!',
          richHtml: 'Thiết kế tự do từng pixel — <span style="color:#fbbf24">Chốt đơn bùng nổ!</span>',
          level: 'h1',
        },
        styles: {
          base: { fontSize: '42px', fontWeight: '800', lineHeight: '1.16', color: '#ffffff', textAlign: 'left' },
          mobile: { fontSize: '28px', textAlign: 'center' },
        },
        animation: { entrance: 'fade-up', durationMs: 600, delayMs: 0 },
        freeform: {
          desktop: { x: 56, y: 126, w: 540, h: 118, rotate: 0, zIndex: 5 },
          mobile: { x: 16, y: 88, w: 358, h: 90, rotate: 0, zIndex: 5 },
        },
      },
      {
        ...createDefaultBlock('text'),
        name: 'Mô tả ưu đãi',
        props: {
          text: 'Kéo phóng to/thu nhỏ 8 góc, xoay sticker, tự hít đường gióng thông minh và bấm 1 nút để tự dàn đẹp trên Mobile.',
          richHtml:
            'Kéo phóng to/thu nhỏ 8 góc, xoay sticker, tự hít đường gióng thông minh. Giá gốc <s style="color:#94a3b8">1.590.000đ</s> nay chỉ <strong style="color:#34d399">790.000đ</strong>!',
        },
        styles: {
          base: { fontSize: '16px', lineHeight: '1.65', color: '#e2e8f0', textAlign: 'left' },
          mobile: { fontSize: '14px', textAlign: 'center' },
        },
        animation: { entrance: 'fade-up', durationMs: 600, delayMs: 120 },
        freeform: {
          desktop: { x: 56, y: 260, w: 510, h: 90, rotate: 0, zIndex: 5 },
          mobile: { x: 16, y: 192, w: 358, h: 86, rotate: 0, zIndex: 5 },
        },
      },
      {
        ...createDefaultBlock('button'),
        name: 'Nút CTA Hiệu Ứng Shine',
        props: { label: 'Đặt mua ngay — Giảm 50% →', href: '#register', align: 'left' },
        styles: {
          base: {
            backgroundColor: '#f59e0b',
            color: '#0f172a',
            fontSize: '16px',
            fontWeight: '800',
            paddingTop: '15px',
            paddingBottom: '15px',
            paddingLeft: '28px',
            paddingRight: '28px',
            borderRadius: '14px',
            boxShadow: '0 16px 32px -6px rgba(245, 158, 11, 0.55)',
          },
        },
        animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 550, delayMs: 220 },
        freeform: {
          desktop: { x: 56, y: 374, w: 300, h: 58, rotate: 0, zIndex: 6 },
          mobile: { x: 45, y: 294, w: 300, h: 56, rotate: 0, zIndex: 6 },
        },
      },
      {
        ...createDefaultBlock('image'),
        name: 'Ảnh Sản Phẩm Nổi',
        props: {
          src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
          alt: 'Sản phẩm nổi bật',
        },
        styles: {
          base: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '24px',
            boxShadow: '0 28px 56px -14px rgba(0, 0, 0, 0.5)',
          },
        },
        animation: { entrance: 'fade-left', durationMs: 700, delayMs: 120 },
        freeform: {
          desktop: { x: 650, y: 78, w: 420, h: 360, rotate: -2, zIndex: 3 },
          mobile: { x: 24, y: 382, w: 342, h: 270, rotate: 0, zIndex: 3 },
        },
      },
      {
        ...createDefaultBlock('sticker'),
        name: 'Sticker -50% Xoay Góc',
        props: { text: '-50%', subtext: 'FLASH SALE', variant: 'starburst' },
        styles: {
          base: {
            backgroundColor: '#e11d48',
            color: '#ffffff',
            fontSize: '22px',
            fontWeight: '800',
            borderRadius: '9999px',
            boxShadow: '0 14px 30px rgba(225, 29, 72, 0.55)',
          },
        },
        animation: { entrance: 'zoom-in', attention: 'pulse', durationMs: 500, delayMs: 300 },
        freeform: {
          desktop: { x: 990, y: 42, w: 112, h: 112, rotate: 12, zIndex: 10 },
          mobile: { x: 266, y: 356, w: 96, h: 96, rotate: 10, zIndex: 10 },
        },
      },
    ],
  };
}

export function buildBookingCalendarSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Lịch Đặt Hẹn Trực Tuyến (Booking)',
    props: { tag: 'section', anchorId: 'booking' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '56px',
        paddingBottom: '56px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: { paddingTop: '36px', paddingBottom: '36px', paddingLeft: '14px', paddingRight: '14px' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Booking Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '920px', display: 'flex', flexDirection: 'column', gap: '16px' } },
        children: [createDefaultBlock('booking-calendar')],
      },
    ],
  };
}

export const STARTER_SECTIONS: StarterSectionPreset[] = [
  // Freeform LadiPage Flagship
  {
    id: 'hero-freeform',
    label: '✨ Hero Tự Do (Free-Form)',
    description: 'Kéo thả tự do (x,y), resize 8 góc, xoay Sticker & đường cắt sóng',
    category: 'hero',
    build: buildFreeformHeroSection,
  },
  // Header
  { id: 'navbar-light', label: 'Navbar Sáng Modern', description: 'Logo + Menu + Nút CTA nền trắng', category: 'header', build: buildNavbarLight },
  { id: 'navbar-dark', label: 'Navbar Dark Glass', description: 'Thanh điều hướng tối sang trọng', category: 'header', build: buildNavbarDark },
  // Hero
  { id: 'hero-banner', label: 'Hero Dark Gradient', description: 'Tiêu đề lớn + Badge + CTA nổi bật', category: 'hero', build: buildHeroSection },
  { id: 'hero-split', label: 'Hero Split 2 Cột', description: 'Trái nội dung CTA + Phải ảnh lớn', category: 'hero', build: buildHeroSplitSection },
  { id: 'hero-video', label: 'Hero Video Demo', description: 'Tiêu đề + Video YouTube/MP4 trung tâm', category: 'hero', build: buildHeroVideoSection },
  { id: 'hero-flashsale', label: 'Hero Flash Sale', description: 'Nền đỏ cam chốt đơn cực mạnh', category: 'hero', build: buildHeroFlashSaleSection },
  // Social proof
  { id: 'logo-cloud', label: 'Logo Đối Tác', description: 'Thanh thương hiệu khách hàng tin dùng', category: 'social', build: buildLogoCloudSection },
  { id: 'stats-kpi', label: '4 Con Số KPI', description: 'Khối thống kê thành tựu nổi bật', category: 'social', build: buildStatsSection },
  { id: 'testimonials-3col', label: 'Đánh giá 3 cột', description: 'Feedback 5 sao kèm ảnh đại diện', category: 'social', build: buildTestimonialsSection },
  // Features
  { id: 'features-3col', label: 'Tính năng 3 cột', description: 'Lưới 3 thẻ tính năng chuẩn responsive', category: 'features', build: buildFeaturesSection },
  { id: 'feature-split', label: 'Showcase 2 Cột', description: 'Ảnh minh họa trái + Mô tả chi tiết phải', category: 'features', build: buildFeatureSplitShowcase },
  { id: 'process-steps', label: 'Quy trình 3 Bước', description: 'Hướng dẫn từng bước dễ hiểu', category: 'features', build: buildStepsProcessSection },
  { id: 'gallery-3col', label: 'Thư viện 3 Ảnh', description: 'Trưng bày ảnh sản phẩm / dự án', category: 'features', build: buildGallerySection },
  // Pricing
  { id: 'pricing-3tier', label: 'Bảng giá 3 gói', description: 'So sánh gói dịch vụ nổi bật gói Pro', category: 'pricing', build: buildPricingSection },
  { id: 'pricing-single', label: 'Thẻ Ưu Đãi Đơn', description: '1 gói combo chốt đơn tập trung', category: 'pricing', build: buildSingleOfferPricingSection },
  // FAQ
  { id: 'faq-accordion', label: 'FAQ Hỏi Đáp', description: 'Danh sách câu hỏi mở/đóng tương tác', category: 'faq', build: buildFaqSection },
  // Conversion
  { id: 'cta-banner', label: 'CTA Banner Gradient', description: 'Khối kêu gọi hành động nổi bật', category: 'conversion', build: buildCtaBannerSection },
  { id: 'conversion-form', label: 'Đếm ngược + Form Lead', description: 'Khối chốt đơn Countdown & Form', category: 'conversion', build: buildConversionFormSection },
  { id: 'newsletter-ebook', label: 'Nhận Ebook / Tài liệu', description: 'Form 1 trường thu email nhanh', category: 'conversion', build: buildNewsletterSection },
  // Footer
  { id: 'footer-dark', label: 'Footer Dark Pro', description: 'Chân trang nền tối hiện đại', category: 'footer', build: buildFooterSection },
  { id: 'footer-light', label: 'Footer Sáng Tối Giản', description: 'Chân trang trắng gọn gàng', category: 'footer', build: buildFooterLightSection },
  // Phase 6 Conversion Arsenal Sections
  ...PHASE6_STARTER_SECTIONS,
  // Phase 20 Booking Calendar Section (#38)
  {
    id: 'booking-calendar-section',
    label: '📅 Lịch Đặt Hẹn Trực Tuyến (Calendly)',
    description: 'Chọn dịch vụ, ngày & khung giờ trống + Thêm vào Google Calendar',
    category: 'conversion',
    build: buildBookingCalendarSection,
  },
];

export const SECTION_CATEGORY_LABELS: Record<StarterSectionPreset['category'], string> = {
  header: 'Header & Navbar',
  hero: 'Hero Banner',
  social: 'Social Proof & Reviews',
  features: 'Tính năng & Trưng bày',
  pricing: 'Bảng giá & Ưu đãi',
  faq: 'Hỏi đáp (FAQ)',
  conversion: 'Chuyển đổi & Form',
  footer: 'Chân trang (Footer)',
};

/* ==================== 6 COMPLETE INDUSTRY TEMPLATES ==================== */

export function createPageFromTemplate(templateId: TemplateId, customName?: string): PageDocument {
  const phase6 = createPhase6IndustryTemplate(templateId, customName);
  if (phase6) return phase6;

  const now = new Date().toISOString();
  const id = createNodeId('page');

  if (templateId === 'blank') {
    const name = customName || 'Landing Page Mới';
    return {
      id,
      name,
      slug: slugify(name),
      status: 'draft',
      meta: { title: name, description: 'Được tạo bởi LandingStudio' },
      theme: { ...DEFAULT_THEME },
      root: [createDefaultBlock('section')],
      createdAt: now,
      updatedAt: now,
    };
  }

  if (templateId === 'ecommerce-sale') {
    const name = customName || 'Flash Sale Sản Phẩm';
    const hero = buildHeroFlashSaleSection();
    const heroContainer = hero.children?.[0];
    if (heroContainer?.children) {
      heroContainer.children[1].props.text = 'Tai Nghe Chống Ồn Pro X — Âm Thanh Chuẩn Studio';
      heroContainer.children[2].props.text =
        'Pin 48 giờ, chống ồn chủ động ANC 45dB, bảo hành 1 đổi 1 trong 12 tháng. Miễn phí giao hàng toàn quốc.';
      heroContainer.children.push({
        ...createDefaultBlock('image'),
        props: {
          src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
          alt: 'Sản phẩm Tai Nghe Pro X',
        },
      });
    }
    return {
      id,
      name,
      slug: slugify(name),
      status: 'published',
      meta: { title: name, description: 'Ưu đãi Flash Sale cực sốc hôm nay' },
      theme: { ...DEFAULT_THEME, primaryColor: '#e11d48' },
      root: [
        buildNavbarDark(),
        hero,
        buildStatsSection(),
        buildFeaturesSection(),
        buildSingleOfferPricingSection(),
        buildTestimonialsSection(),
        buildConversionFormSection(),
        buildFooterSection(),
      ],
      createdAt: now,
      updatedAt: now,
    };
  }

  if (templateId === 'course-webinar') {
    const name = customName || 'Workshop AI Marketing 2026';
    const hero = buildHeroSection();
    hero.styles.base.backgroundGradient = 'linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #0284c7 100%)';
    const heroContainer = hero.children?.[0];
    if (heroContainer?.children) {
      heroContainer.children[0].props.text = '🎓 WORKSHOP TRỰC TUYẾN MIỄN PHÍ • 20H00 THỨ 6';
      heroContainer.children[1].props.text = 'Làm Chủ Hệ Thống Tự Động Hóa Doanh Thu Với AI';
      heroContainer.children[2].props.text =
        '3 giờ thực chiến cầm tay chỉ việc giúp bạn xây phễu bán hàng, viết nội dung và chạy quảng cáo tiết kiệm 80% thời gian.';
      heroContainer.children[3].props.label = 'Giữ suất học miễn phí ngay';
      heroContainer.children[3].styles.base.backgroundColor = '#10b981';
    }
    return {
      id,
      name,
      slug: slugify(name),
      status: 'draft',
      meta: { title: name, description: 'Đăng ký giữ suất Workshop miễn phí' },
      theme: { ...DEFAULT_THEME, primaryColor: '#10b981' },
      root: [
        buildNavbarLight(),
        hero,
        buildLogoCloudSection(),
        buildStepsProcessSection(),
        buildTestimonialsSection(),
        buildFaqSection(),
        buildConversionFormSection(),
        buildFooterSection(),
      ],
      createdAt: now,
      updatedAt: now,
    };
  }

  if (templateId === 'real-estate') {
    const name = customName || 'Dự Án BĐS The Emerald Residences';
    const hero = buildHeroSection();
    hero.styles.base.backgroundGradient = 'linear-gradient(135deg, #1c1917 0%, #451a03 60%, #78350f 100%)';
    const heroContainer = hero.children?.[0];
    if (heroContainer?.children) {
      heroContainer.children[0].props.text = '🏛️ MỞ BÁN ĐỢT 1 • CHIẾT KHẤU LÊN ĐẾN 12%';
      heroContainer.children[1].props.text = 'The Emerald Residences — Biểu Tượng Sống Đẳng Cấp Ven Sông';
      heroContainer.children[2].props.text =
        'Sở hữu căn hộ hạng sang trung tâm thành phố, pháp lý minh bạch sổ hồng lâu dài, hỗ trợ lãi suất 0% trong 24 tháng.';
      heroContainer.children[3].props.label = 'Nhận bảng giá & Mặt bằng ngay';
      heroContainer.children[3].styles.base.backgroundColor = '#d97706';
      heroContainer.children.push({
        ...createDefaultBlock('image'),
        props: {
          src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
          alt: 'Bất động sản cao cấp',
        },
      });
    }
    return {
      id,
      name,
      slug: slugify(name),
      status: 'draft',
      meta: { title: name, description: 'Nhận bảng giá và chính sách ưu đãi đợt 1' },
      theme: { ...THEME_PRESETS[3].theme },
      root: [
        buildNavbarDark(),
        hero,
        buildStatsSection(),
        buildGallerySection(),
        buildFaqSection(),
        buildConversionFormSection(),
        buildFooterSection(),
      ],
      createdAt: now,
      updatedAt: now,
    };
  }

  if (templateId === 'agency-portfolio') {
    const name = customName || 'Creative Growth Agency';
    return {
      id,
      name,
      slug: slugify(name),
      status: 'draft',
      meta: { title: name, description: 'Đối tác tăng trưởng & thiết kế thương hiệu số' },
      theme: { ...THEME_PRESETS[5].theme },
      root: [
        buildNavbarLight(),
        buildHeroSplitSection(),
        buildLogoCloudSection(),
        buildFeatureSplitShowcase(),
        buildGallerySection(),
        buildTestimonialsSection(),
        buildCtaBannerSection(),
        buildConversionFormSection(),
        buildFooterLightSection(),
      ],
      createdAt: now,
      updatedAt: now,
    };
  }

  // Default: saas-launch
  const name = customName || 'Ra Mắt Sản Phẩm SaaS';
  return {
    id,
    name,
    slug: slugify(name),
    status: 'published',
    meta: { title: name, description: 'Nền tảng SaaS kéo thả Landing Page All-in-One' },
    theme: { ...DEFAULT_THEME },
    root: [
      buildNavbarDark(),
      buildHeroSection(),
      buildLogoCloudSection(),
      buildFeaturesSection(),
      buildStatsSection(),
      buildPricingSection(),
      buildTestimonialsSection(),
      buildFaqSection(),
      buildConversionFormSection(),
      buildFooterSection(),
    ],
    createdAt: now,
    updatedAt: now,
  };
}
