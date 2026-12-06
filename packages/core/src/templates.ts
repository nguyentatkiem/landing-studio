import { createNodeId, slugify } from './tree';
import type { BlockNode, BlockType, PageDocument, TemplateId, ThemeConfig } from './types';

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: '#6366f1',
  secondaryColor: '#0ea5e9',
  backgroundColor: '#ffffff',
  textColor: '#0f172a',
  fontFamily: 'Be Vietnam Pro',
  borderRadius: '12px',
};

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
            paddingTop: '16px',
            paddingBottom: '16px',
            paddingLeft: '16px',
            paddingRight: '16px',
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
          tablet: {
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          },
          mobile: {
            gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
          },
        },
        children: [
          createDefaultBlock('icon-box'),
          createDefaultBlock('icon-box'),
          createDefaultBlock('icon-box'),
        ],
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
          mobile: {
            fontSize: '26px',
          },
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
          mobile: {
            height: '240px',
          },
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
          mobile: {
            height: '220px',
          },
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
        styles: {
          base: {
            width: '100%',
            height: '32px',
          },
        },
      };

    case 'countdown':
      return {
        id,
        type: 'countdown',
        name: 'Đếm ngược ưu đãi',
        props: {
          label: 'Ưu đãi kết thúc sau:',
          hoursFromNow: 24,
        },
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
  }
}

export interface StarterSectionPreset {
  id: string;
  label: string;
  description: string;
  category: 'hero' | 'features' | 'pricing' | 'conversion' | 'footer';
  build: () => BlockNode;
}

export function buildHeroSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Hero Banner',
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
      mobile: {
        paddingTop: '56px',
        paddingBottom: '56px',
        paddingLeft: '16px',
        paddingRight: '16px',
      },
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
            props: {
              text: 'Thiết kế Landing Page kéo thả đẹp như Agency trong 10 phút',
              level: 'h1',
            },
            styles: {
              base: {
                fontSize: '48px',
                fontWeight: '800',
                lineHeight: '1.15',
                color: '#ffffff',
                textAlign: 'center',
              },
              mobile: { fontSize: '30px' },
            },
          },
          {
            ...createDefaultBlock('text'),
            props: {
              text: 'Mọi công cụ bạn cần trong một nơi duy nhất: kéo thả trực quan, chuẩn responsive, thu lead tự động và xuất HTML sạch chỉ với 1 cú click.',
            },
            styles: {
              base: {
                fontSize: '18px',
                lineHeight: '1.65',
                color: '#cbd5e1',
                textAlign: 'center',
                maxWidth: '680px',
              },
              mobile: { fontSize: '15px' },
            },
          },
          {
            ...createDefaultBlock('button'),
            props: {
              label: 'Dùng thử miễn phí ngay →',
              href: '#register',
              openInNewTab: false,
              align: 'center',
            },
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

export function buildFeaturesSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Tính năng nổi bật (3 cột)',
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
      mobile: { paddingTop: '48px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Features Wrapper',
        props: {},
        styles: {
          base: {
            width: '100%',
            maxWidth: '1120px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          },
        },
        children: [
          {
            ...createDefaultBlock('heading'),
            props: { text: 'Mọi thứ bạn cần để bùng nổ chuyển đổi', level: 'h2' },
          },
          {
            ...createDefaultBlock('text'),
            props: {
              text: 'Không cần thuê designer hay lập trình viên. Kéo thả block dựng sẵn và tùy chỉnh theo nhận diện thương hiệu của bạn.',
            },
          },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: '3 Feature Cards',
            props: { columns: 3 },
            styles: {
              base: {
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '24px',
                marginTop: '12px',
              },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              {
                ...createDefaultBlock('icon-box'),
                props: {
                  icon: 'zap',
                  title: 'Kéo thả không giới hạn',
                  description: 'Tùy biến layout, màu sắc, khoảng cách và chỉnh sửa văn bản trực tiếp ngay trên khung thiết kế.',
                },
              },
              {
                ...createDefaultBlock('icon-box'),
                props: {
                  icon: 'smartphone',
                  title: 'Tự động chuẩn Mobile',
                  description: 'Xem trước và tinh chỉnh riêng giao diện Desktop, Tablet và Mobile để khách mua hàng dễ nhất.',
                },
              },
              {
                ...createDefaultBlock('icon-box'),
                props: {
                  icon: 'rocket',
                  title: 'Xuất HTML & Publish 1-click',
                  description: 'Tải về mã nguồn HTML/CSS siêu nhẹ hoặc xuất bản trực tiếp lên Cloudflare tốc độ toàn cầu.',
                },
              },
            ],
          },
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
        styles: {
          base: {
            fontSize: '34px',
            fontWeight: '800',
            color: featured ? '#ffffff' : '#0f172a',
            textAlign: 'left',
          },
        },
      },
      {
        ...createDefaultBlock('text'),
        props: { text: desc },
        styles: {
          base: {
            fontSize: '14px',
            lineHeight: '1.6',
            color: featured ? '#cbd5e1' : '#64748b',
            textAlign: 'left',
          },
        },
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
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Pricing Container',
        props: {},
        styles: {
          base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '20px' },
        },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Bảng giá linh hoạt cho mọi quy mô', level: 'h2' } },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: 'Pricing Grid',
            props: { columns: 3 },
            styles: {
              base: {
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '24px',
                marginTop: '12px',
              },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: [
              makeTier('Starter', 'Miễn phí', 'Tạo tối đa 3 Landing Page, kéo thả đầy đủ block cơ bản và xuất HTML.'),
              makeTier('Pro SaaS', '299K/tháng', 'Không giới hạn trang, Custom Domain SSL, Form Lead & Tracking Pixel.', true),
              makeTier('Agency', '799K/tháng', 'Đa thành viên, White-label, Webhook CRM & hỗ trợ kỹ thuật ưu tiên.'),
            ],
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
        styles: {
          base: {
            width: '100%',
            maxWidth: '760px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
          },
        },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Nhận ưu đãi 50% chỉ trong hôm nay', level: 'h2' } },
          createDefaultBlock('countdown'),
          createDefaultBlock('form'),
        ],
      },
    ],
  };
}

export function buildFooterSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Footer',
    props: { tag: 'footer' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '36px',
        paddingBottom: '36px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        ...createDefaultBlock('text'),
        props: { text: '© 2026 LandingStudio. Thiết kế nhanh bằng trình kéo thả All-in-One.' },
        styles: {
          base: { fontSize: '14px', color: '#94a3b8', textAlign: 'center' },
        },
      },
    ],
  };
}

export const STARTER_SECTIONS: StarterSectionPreset[] = [
  {
    id: 'hero-banner',
    label: 'Hero Banner',
    description: 'Tiêu đề lớn + Badge + Nút CTA nổi bật',
    category: 'hero',
    build: buildHeroSection,
  },
  {
    id: 'features-3col',
    label: 'Tính năng 3 cột',
    description: 'Lưới 3 thẻ tính năng chuẩn responsive',
    category: 'features',
    build: buildFeaturesSection,
  },
  {
    id: 'pricing-3tier',
    label: 'Bảng giá 3 gói',
    description: 'So sánh gói dịch vụ làm nổi bật gói Pro',
    category: 'pricing',
    build: buildPricingSection,
  },
  {
    id: 'conversion-form',
    label: 'Đếm ngược + Form Lead',
    description: 'Khối chốt đơn gồm Countdown & Form đăng ký',
    category: 'conversion',
    build: buildConversionFormSection,
  },
  {
    id: 'footer-dark',
    label: 'Footer chân trang',
    description: 'Chân trang tối giản chuyên nghiệp',
    category: 'footer',
    build: buildFooterSection,
  },
];

export function createPageFromTemplate(templateId: TemplateId, customName?: string): PageDocument {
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
    const hero = buildHeroSection();
    hero.styles.base.backgroundGradient = 'linear-gradient(135deg, #7c2d12 0%, #be123c 100%)';
    const heroContainer = hero.children?.[0];
    if (heroContainer?.children) {
      heroContainer.children[0].props.text = '🔥 FLASH SALE GIẢM 45% DUY NHẤT HÔM NAY';
      heroContainer.children[1].props.text = 'Tai Nghe Chống Ồn Pro X — Âm Thanh Chuẩn Studio';
      heroContainer.children[2].props.text = 'Pin 48 giờ, chống ồn chủ động ANC 45dB, bảo hành 1 đổi 1 trong 12 tháng. Miễn phí giao hàng toàn quốc.';
      heroContainer.children[3].props.label = 'Đặt mua ngay — Giảm 45%';
      heroContainer.children[3].styles.base.backgroundColor = '#f59e0b';
      heroContainer.children[3].styles.base.color = '#0f172a';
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
      root: [hero, buildFeaturesSection(), buildConversionFormSection(), buildFooterSection()],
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
      heroContainer.children[2].props.text = '3 giờ thực chiến cầm tay chỉ việc giúp bạn xây phễu bán hàng, viết nội dung và chạy quảng cáo tiết kiệm 80% thời gian.';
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
      root: [hero, buildFeaturesSection(), buildConversionFormSection(), buildFooterSection()],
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
      buildHeroSection(),
      buildFeaturesSection(),
      buildPricingSection(),
      buildConversionFormSection(),
      buildFooterSection(),
    ],
    createdAt: now,
    updatedAt: now,
  };
}
