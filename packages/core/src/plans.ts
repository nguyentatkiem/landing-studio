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
    name: 'Starter',
    tagline: 'Miễn phí trọn đời cho cá nhân bắt đầu',
    monthlyVnd: 0,
    yearlyMonthlyVnd: 0,
    maxLivePages: 3,
    maxLeadsPerMonth: 300,
    maxTeamMembers: 1,
    allowCustomDomain: false,
    allowAiChatbot: false,
    removeWatermark: false,
    allowReactExport: false,
  },
  pro: {
    id: 'pro',
    name: 'Pro Growth',
    tagline: 'Tối ưu chạy Ads, A/B Test, AI & Webhook',
    monthlyVnd: 299000,
    yearlyMonthlyVnd: 209000,
    maxLivePages: -1,
    maxLeadsPerMonth: 15000,
    maxTeamMembers: 5,
    allowCustomDomain: true,
    allowAiChatbot: true,
    removeWatermark: true,
    allowReactExport: true,
  },
  agency: {
    id: 'agency',
    name: 'Agency Enterprise',
    tagline: 'Không giới hạn Workspace, White-label & Team',
    monthlyVnd: 899000,
    yearlyMonthlyVnd: 629000,
    maxLivePages: -1,
    maxLeadsPerMonth: -1,
    maxTeamMembers: 25,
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
