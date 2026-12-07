import type {
  IndustrySnapshotBlueprint,
  ReputationSettings,
  WhiteLabelSettings,
} from './types';

export const DEFAULT_REPUTATION_SETTINGS: ReputationSettings = {
  brandName: 'LandingStudio Partner',
  googleReviewUrl: 'https://g.page/r/your-business/review',
  facebookReviewUrl: 'https://facebook.com/yourpage/reviews',
  minPublicRating: 4,
  thankYouMessage: 'Cảm ơn anh/chị đã dành thời gian đánh giá! Mọi góp ý giúp chúng tôi phục vụ tốt hơn mỗi ngày.',
};

export const DEFAULT_WHITELABEL_SETTINGS: WhiteLabelSettings = {
  brandName: 'LandingStudio',
  logoUrl: '',
  primaryColor: '#4f46e5',
  accentColor: '#06b6d4',
  customDashboardDomain: 'landing.takiuni.com',
  supportEmail: 'support@takiuni.com',
  hideLandingStudioBadge: false,
};

export function evaluateReviewRoute(
  rating: number,
  settings: ReputationSettings
): { routedTo: 'google' | 'facebook' | 'internal_feedback'; redirectUrl?: string } {
  const threshold = Math.max(1, Math.min(5, Number(settings.minPublicRating || 4)));
  if (rating >= threshold) {
    if (settings.googleReviewUrl && /^https?:\/\//i.test(settings.googleReviewUrl)) {
      return { routedTo: 'google', redirectUrl: settings.googleReviewUrl };
    }
    if (settings.facebookReviewUrl && /^https?:\/\//i.test(settings.facebookReviewUrl)) {
      return { routedTo: 'facebook', redirectUrl: settings.facebookReviewUrl };
    }
    return { routedTo: 'google' };
  }
  return { routedTo: 'internal_feedback' };
}

export const INDUSTRY_SNAPSHOT_BLUEPRINTS: IndustrySnapshotBlueprint[] = [
  {
    id: 'snp_spa_clinic',
    name: 'Snapshot Spa & Thẩm Mỹ Viện Toàn Diện',
    industry: 'Làm đẹp & Spa',
    tagline: '3 Landing Page Clinic + Phễu Đặt Lịch Booking 3 Bước + Pipeline Tư Vấn VIP + Chuỗi Email Nhắc Hẹn',
    badge: 'Bán chạy #1',
    templateIds: ['spa-aesthetic', 'plastic-surgery-vip', 'dermatology-acne'],
    funnelStepsCount: 3,
    pipelineName: 'Pipeline Tư Vấn Liệu Trình Spa VIP',
    emailTemplatesCount: 4,
    workflowName: 'Tự động AI Score + Nhắc Lịch Booking Spa',
  },
  {
    id: 'snp_dental_pro',
    name: 'Snapshot Nha Khoa Implant & Dán Sứ',
    industry: 'Nha khoa & Y tế',
    tagline: '2 Trang Dịch Vụ Chuẩn Y Khoa + Lịch Khám Round-Robin Bác Sĩ + Phễu Xin Review 5★ Google Maps',
    badge: 'CR 12–18%',
    templateIds: ['dental-clinic', 'general-clinic'],
    funnelStepsCount: 3,
    pipelineName: 'Pipeline Khách Khám & Chốt Implant',
    emailTemplatesCount: 3,
    workflowName: 'Gửi Nhắc Hẹn Bác Sĩ + Xin Đánh Giá 5★',
  },
  {
    id: 'snp_ecom_vietqr',
    name: 'Snapshot TMĐT Chốt Đơn VN & Upsell +38% AOV',
    industry: 'TMĐT & Bán lẻ',
    tagline: '3 Trang Flash Sale / Serum + Phễu Upsell 4 Bước + Form VN Checkout VietQR + Thu Hồi Giỏ Bỏ Quên',
    badge: 'AOV +38%',
    templateIds: ['ecommerce-sale', 'skincare-beauty', 'fashion-brand'],
    funnelStepsCount: 4,
    pipelineName: 'Pipeline Chốt Đơn & Upsell TMĐT',
    emailTemplatesCount: 5,
    workflowName: 'Chống Bỏ Giỏ Hàng + Tặng Mã BACK10',
  },
  {
    id: 'snp_course_lms',
    name: 'Snapshot Học Viện Khóa Học & Webinar LMS',
    industry: 'Giáo dục & Coaching',
    tagline: '2 Trang Đăng Ký Webinar + Cổng Học Viên /portal Cấp Chứng Chỉ + Chuỗi Email Drip 7 Ngày',
    badge: 'Full LMS',
    templateIds: ['graphic-uiux-course', 'stock-crypto-academy'],
    funnelStepsCount: 3,
    pipelineName: 'Pipeline Tuyển Sinh Khóa Học Cohort',
    emailTemplatesCount: 5,
    workflowName: 'Cấp Quyền Học Viên + Gửi Link Zoom',
  },
  {
    id: 'snp_bds_agency',
    name: 'Snapshot Bất Động Sản & Nội Thất Cao Cấp',
    industry: 'BĐS & Nội thất',
    tagline: '2 Trang Dự Án Luxury + Quiz Sàng Lọc Tài Chính + Pipeline Môi Giới 5 Giai Đoạn + Weighted Forecast',
    badge: 'High-Ticket',
    templateIds: ['shophouse-commercial', 'landscape-koi-garden'],
    funnelStepsCount: 3,
    pipelineName: 'Pipeline Tư Vấn & Đặt Cọc BĐS',
    emailTemplatesCount: 3,
    workflowName: 'Phân Loại Khách Tài Chính Cao + Telegram Sale',
  },
];
