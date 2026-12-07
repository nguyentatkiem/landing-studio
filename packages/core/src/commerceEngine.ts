import type {
  CalendarSettings,
  CalendarStaffMember,
  CouponCodeRecord,
  CourseModule,
} from './types';

export const DEFAULT_CALENDAR_SETTINGS: CalendarSettings = {
  workingHoursStart: '08:30',
  workingHoursEnd: '20:00',
  bufferMinutes: 15,
  slotDurationMin: 45,
  roundRobinEnabled: true,
  staff: [
    { id: 'stf_1', name: 'BS. Nguyễn Lan Anh', role: 'Chuyên gia Tư vấn Chính', color: '#6366f1', active: true },
    { id: 'stf_2', name: 'ThS. Trần Quốc Huy', role: 'Chuyên viên Giải pháp', color: '#10b981', active: true },
    { id: 'stf_3', name: 'Lê Minh Thư', role: 'Quản lý Khách hàng VIP', color: '#f59e0b', active: true },
  ],
};

export function pickRoundRobinStaff(
  staffList: CalendarStaffMember[],
  existingBookingCount: number
): string {
  const active = (staffList || []).filter((s) => s.active);
  if (active.length === 0) return 'Chuyên viên trực lịch';
  return active[Math.abs(existingBookingCount) % active.length].name;
}

export interface CouponEvaluationResult {
  valid: boolean;
  discountVnd: number;
  finalTotalVnd: number;
  reason?: string;
}

export function evaluateCouponDiscount(
  coupon: Pick<
    CouponCodeRecord,
    'code' | 'discountType' | 'discountValue' | 'minOrderVnd' | 'maxUses' | 'usedCount' | 'expiresAt' | 'active'
  >,
  subtotalVnd: number,
  nowMs = Date.now()
): CouponEvaluationResult {
  const subtotal = Math.max(0, Number(subtotalVnd || 0));
  if (!coupon.active) {
    return { valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá đã tạm ngưng.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < nowMs) {
    return { valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá đã hết hạn sử dụng.' };
  }
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá đã hết lượt sử dụng.' };
  }
  if (coupon.minOrderVnd > 0 && subtotal < coupon.minOrderVnd) {
    return {
      valid: false,
      discountVnd: 0,
      finalTotalVnd: subtotal,
      reason: `Đơn tối thiểu ${coupon.minOrderVnd.toLocaleString('vi-VN')}đ mới áp dụng được mã ${coupon.code}.`,
    };
  }

  const rawDiscount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * Math.min(100, Math.max(0, coupon.discountValue))) / 100)
      : Math.max(0, Number(coupon.discountValue || 0));

  const discountVnd = Math.min(subtotal, rawDiscount);
  return {
    valid: true,
    discountVnd,
    finalTotalVnd: Math.max(0, subtotal - discountVnd),
  };
}

export function buildSampleCourseModules(): CourseModule[] {
  return [
    {
      id: 'mod_1',
      title: 'Chương 1: Tư Duy Xây Phễu Bán Hàng X3 Chuyển Đổi',
      lessons: [
        {
          id: 'les_1_1',
          title: 'Bài 1: Bản đồ Phễu 4 Bước (Opt-in → Checkout → Upsell → CRM)',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          content:
            'Trong bài học mở đầu này, bạn sẽ nắm trọn cấu trúc phễu chuyển đổi chuẩn ClickFunnels & GoHighLevel giúp biến traffic lạnh từ Facebook/TikTok Ads thành đơn hàng tự động 24/7.',
          durationMin: 14,
          dripDay: 0,
          isFreePreview: true,
        },
        {
          id: 'les_1_2',
          title: 'Bài 2: Thiết kế Landing Page 12 Phần Chốt Đơn Cao',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          content:
            'Cách sắp xếp Hero, Social Proof, Before/After, Bảng So Sánh và Form VN Checkout + VietQR để đẩy tỷ lệ chuyển đổi từ 2% lên trên 7%.',
          durationMin: 18,
          dripDay: 0,
        },
      ],
    },
    {
      id: 'mod_2',
      title: 'Chương 2: Tự Động Hóa CRM, Email Drip & AI Copilot',
      lessons: [
        {
          id: 'les_2_1',
          title: 'Bài 3: Thiết lập Chuỗi Email Drip 7 Ngày & Thu Hồi Giỏ Bỏ Quên',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          content:
            'Hướng dẫn xây chuỗi chăm sóc khách tự động theo Tag phân nhóm, đo Open Rate/Click Rate thực tế và kịch bản kéo lại 25% khách bỏ giỏ hàng.',
          durationMin: 22,
          dripDay: 1,
        },
        {
          id: 'les_2_2',
          title: 'Bài 4: Vận hành Unified Inbox & Pipeline Doanh Thu',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          content:
            'Cách đội Sales xử lý hàng trăm Lead mỗi ngày trong 1 hộp thư duy nhất với trợ lý AI gợi ý trả lời và theo dõi dự báo doanh thu Weighted Forecast.',
          durationMin: 16,
          dripDay: 3,
        },
      ],
    },
  ];
}

export function calculateCourseProgress(
  modules: CourseModule[],
  completedLessonIds: string[]
): { totalLessons: number; completedCount: number; progressPct: number } {
  const allIds = new Set<string>();
  for (const m of modules || []) {
    for (const l of m.lessons || []) allIds.add(l.id);
  }
  const totalLessons = allIds.size;
  if (totalLessons === 0) return { totalLessons: 0, completedCount: 0, progressPct: 0 };
  const completedCount = (completedLessonIds || []).filter((id) => allIds.has(id)).length;
  return {
    totalLessons,
    completedCount,
    progressPct: Math.min(100, Math.round((completedCount / totalLessons) * 100)),
  };
}

export interface ParsedTransferCode {
  kind: 'billing' | 'commerce-order' | 'proposal-deposit';
  code: string;
}

export function parseVietQrTransferCode(description: string): ParsedTransferCode | null {
  const upper = String(description || '').toUpperCase();
  const commerce = upper.match(/\b(ORD|HD)[A-Z0-9]{4,10}\b/);
  if (commerce) {
    return {
      kind: commerce[0].startsWith('HD') ? 'proposal-deposit' : 'commerce-order',
      code: commerce[0],
    };
  }
  const billing = upper.match(/(LSPRO|LSAGY)[A-Z0-9]{6}/);
  if (billing) {
    return { kind: 'billing', code: billing[0] };
  }
  return null;
}
