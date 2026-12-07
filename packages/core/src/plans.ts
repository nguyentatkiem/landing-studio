export type PlanId = 'free' | 'pro' | 'agency';
export type BillingCycle = 'monthly' | 'yearly';

export interface PlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyVnd: number;
  yearlyMonthlyVnd: number;
  maxLivePages: number; // -1 = unlimited
  maxLeadsPerMonth: number;
  maxTeamMembers: number;
  allowCustomDomain: boolean;
  allowAiChatbot: boolean;
  removeWatermark: boolean;
  allowReactExport: boolean;
}

export const SAAS_PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: 'free',
    name: 'Miễn Phí Toàn Diện (Unlimited)',
    tagline: 'Miễn phí 100% trọn đời — Mở khóa toàn bộ tính năng Pro & Enterprise',
    monthlyVnd: 0,
    yearlyMonthlyVnd: 0,
    maxLivePages: -1,
    maxLeadsPerMonth: -1,
    maxTeamMembers: -1,
    allowCustomDomain: true,
    allowAiChatbot: true,
    removeWatermark: true,
    allowReactExport: true,
  },
  pro: {
    id: 'pro',
    name: 'Miễn Phí Toàn Diện (Unlimited)',
    tagline: 'Tất cả tính năng AI, A/B Test, Funnel & Workflow hoàn toàn 0đ',
    monthlyVnd: 0,
    yearlyMonthlyVnd: 0,
    maxLivePages: -1,
    maxLeadsPerMonth: -1,
    maxTeamMembers: -1,
    allowCustomDomain: true,
    allowAiChatbot: true,
    removeWatermark: true,
    allowReactExport: true,
  },
  agency: {
    id: 'agency',
    name: 'Miễn Phí Toàn Diện (Unlimited)',
    tagline: 'Không giới hạn trang, Leads, Custom Domain & Team — 0đ trọn đời',
    monthlyVnd: 0,
    yearlyMonthlyVnd: 0,
    maxLivePages: -1,
    maxLeadsPerMonth: -1,
    maxTeamMembers: -1,
    allowCustomDomain: true,
    allowAiChatbot: true,
    removeWatermark: true,
    allowReactExport: true,
  },
};

export function getPlanConfig(plan?: string | null): PlanConfig {
  if (plan === 'pro' || plan === 'agency' || plan === 'free') {
    return SAAS_PLANS[plan];
  }
  return SAAS_PLANS.free;
}

export function calculateCheckoutAmount(plan: PlanId, cycle: BillingCycle): number {
  const cfg = SAAS_PLANS[plan];
  if (cfg.monthlyVnd <= 0) return 0;
  return cycle === 'yearly' ? cfg.yearlyMonthlyVnd * 12 : cfg.monthlyVnd;
}

export const VIETQR_SAAS_BANK = {
  bankId: 'MB',
  bankName: 'MB Bank (Quân Đội)',
  accountNo: '0988886688',
  accountName: 'LANDINGSTUDIO SAAS',
};

export function buildVietQrUrl(params: {
  bankId?: string;
  accountNo?: string;
  accountName?: string;
  amount: number;
  addInfo: string;
}): string {
  const bank = encodeURIComponent(params.bankId || VIETQR_SAAS_BANK.bankId);
  const acc = encodeURIComponent(params.accountNo || VIETQR_SAAS_BANK.accountNo);
  const qs = new URLSearchParams({
    amount: String(Math.max(0, Math.round(params.amount))),
    addInfo: params.addInfo,
    accountName: params.accountName || VIETQR_SAAS_BANK.accountName,
  });
  return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?${qs.toString()}`;
}
