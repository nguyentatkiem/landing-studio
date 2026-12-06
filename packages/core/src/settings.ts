import type { PageDocument, PageSettings } from './types';

export const DEFAULT_CUSTOM_POPUPS = [
  {
    id: 'popup_order',
    name: 'Popup Đặt Hàng / Tư Vấn Nhanh',
    badgeText: '⚡ ƯU ĐÃI ĐỘC QUYỀN HÔM NAY',
    title: 'Đăng ký nhận ưu đãi giảm ngay 40%',
    description: 'Để lại SĐT để chuyên viên liên hệ giữ suất khuyến mãi & miễn phí vận chuyển.',
    imageUrl: '',
    includeForm: true,
    submitText: 'Xác nhận giữ ưu đãi',
    successMessage: 'Đăng ký thành công! Chúng tôi sẽ gọi lại trong 10 phút.',
    ctaLabel: 'Nhận ngay',
    ctaHref: '#register',
  },
];

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  tracking: {
    ga4Id: '',
    metaPixelId: '',
    tiktokPixelId: '',
    gtmId: '',
    headScript: '',
    bodyScript: '',
  },
  webhooks: {
    enabled: false,
    webhookUrl: '',
    telegramBotToken: '',
    telegramChatId: '',
    zaloWebhookUrl: '',
  },
  widgets: {
    stickyBar: {
      enabled: false,
      text: '🔥 Ưu đãi đặc biệt: Giảm ngay 40% khi đăng ký trong hôm nay!',
      buttonLabel: 'Nhận ưu đãi',
      buttonHref: '#register',
      backgroundColor: '#4f46e5',
      textColor: '#ffffff',
      position: 'top',
    },
    floatingCta: {
      enabled: false,
      phone: '0901234567',
      zalo: 'https://zalo.me/0901234567',
      messenger: '',
      position: 'right',
    },
    popup: {
      enabled: false,
      trigger: 'delay',
      delaySeconds: 8,
      badgeText: '🎁 QUÀ TẶNG ĐỘC QUYỀN',
      title: 'Đừng bỏ lỡ ưu đãi giảm 50%!',
      description: 'Đăng ký ngay hôm nay để nhận voucher giảm giá trực tiếp và quà tặng trị giá 2.000.000đ.',
      ctaLabel: 'Nhận ưu đãi ngay',
      ctaHref: '#register',
      imageUrl: '',
    },
    socialProof: {
      enabled: false,
      intervalSeconds: 9,
      items: [
        { name: 'Chị Minh Anh', location: 'Hà Nội', action: 'vừa đăng ký gói Pro SaaS', timeAgo: '2 phút trước' },
        { name: 'Anh Quốc Bảo', location: 'TP.HCM', action: 'vừa đặt hàng thành công', timeAgo: '5 phút trước' },
        { name: 'Chị Thu Hà', location: 'Đà Nẵng', action: 'vừa nhận tư vấn miễn phí', timeAgo: '8 phút trước' },
      ],
    },
  },
  popups: DEFAULT_CUSTOM_POPUPS,
  customDomain: '',
};

export function resolvePageSettings(doc: Pick<PageDocument, 'settings'>): PageSettings {
  const s = doc.settings;
  return {
    tracking: { ...DEFAULT_PAGE_SETTINGS.tracking, ...(s?.tracking ?? {}) },
    webhooks: { ...DEFAULT_PAGE_SETTINGS.webhooks, ...(s?.webhooks ?? {}) },
    widgets: {
      stickyBar: { ...DEFAULT_PAGE_SETTINGS.widgets.stickyBar, ...(s?.widgets?.stickyBar ?? {}) },
      floatingCta: { ...DEFAULT_PAGE_SETTINGS.widgets.floatingCta, ...(s?.widgets?.floatingCta ?? {}) },
      popup: { ...DEFAULT_PAGE_SETTINGS.widgets.popup, ...(s?.widgets?.popup ?? {}) },
      socialProof: {
        ...DEFAULT_PAGE_SETTINGS.widgets.socialProof,
        ...(s?.widgets?.socialProof ?? {}),
        items: s?.widgets?.socialProof?.items ?? DEFAULT_PAGE_SETTINGS.widgets.socialProof.items,
      },
    },
    popups: s?.popups ?? DEFAULT_CUSTOM_POPUPS,
    customDomain: s?.customDomain ?? '',
  };
}
