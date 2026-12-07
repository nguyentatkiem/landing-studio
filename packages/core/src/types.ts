export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export type BlockType =
  | 'section'
  | 'container'
  | 'columns'
  | 'navbar'
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'video'
  | 'badge'
  | 'icon-box'
  | 'testimonial'
  | 'stats'
  | 'accordion'
  | 'gallery'
  | 'logo-cloud'
  | 'sticker'
  | 'shape'
  | 'before-after'
  | 'lucky-spin'
  | 'shopee-reviews'
  | 'video-reels'
  | 'comparison-table'
  | 'timeline'
  | 'progress-bar'
  | 'tabs'
  | 'divider'
  | 'spacer'
  | 'countdown'
  | 'form'
  | 'product-showcase'
  | 'pricing-toggle'
  | 'order-bump'
  | 'google-map'
  | 'marquee-ticker'
  | 'vn-checkout'
  | 'quiz-funnel'
  | 'booking-calendar';

export interface FreeformBox {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  zIndex?: number;
}

export interface ResponsiveFreeform {
  desktop: FreeformBox;
  tablet?: Partial<FreeformBox>;
  mobile?: Partial<FreeformBox>;
}

export type EntranceAnimation =
  | 'none'
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'zoom-in'
  | 'flip-up';

export type AttentionAnimation = 'none' | 'pulse' | 'bounce' | 'shake' | 'shine';

export interface BlockAnimation {
  entrance: EntranceAnimation;
  attention?: AttentionAnimation;
  durationMs?: number;
  delayMs?: number;
}

export type ShapeDividerType = 'none' | 'wave' | 'slant' | 'curve' | 'triangle';

export interface ShapeDividerConfig {
  type: ShapeDividerType;
  color: string;
  height: number;
  flip?: boolean;
}

export interface StyleProperties {
  // Layout
  display?: string;
  flexDirection?: 'row' | 'column';
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  gridTemplateColumns?: string;
  // Sizing
  width?: string;
  maxWidth?: string;
  minHeight?: string;
  height?: string;
  // Spacing
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  // Typography
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  // Background & Visual
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: string;
  boxShadow?: string;
  opacity?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

export interface ResponsiveStyles {
  base: StyleProperties;
  tablet?: Partial<StyleProperties>;
  mobile?: Partial<StyleProperties>;
}

export interface DeviceVisibility {
  desktop: boolean;
  tablet: boolean;
  mobile: boolean;
}

export interface BlockNode {
  id: string;
  type: BlockType;
  name: string;
  props: Record<string, any>;
  styles: ResponsiveStyles;
  freeform?: ResponsiveFreeform;
  animation?: BlockAnimation;
  children?: BlockNode[];
  hidden?: Partial<DeviceVisibility>;
  locked?: boolean;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  theme: ThemeConfig;
}

export interface PageMeta {
  title: string;
  description: string;
  ogImage?: string;
  favicon?: string;
  canonicalUrl?: string;
  schemaType?: 'none' | 'Product' | 'Course' | 'LocalBusiness' | 'SoftwareApplication';
  noIndex?: boolean;
}

export interface TrackingSettings {
  ga4Id?: string;
  metaPixelId?: string;
  tiktokPixelId?: string;
  gtmId?: string;
  headScript?: string;
  bodyScript?: string;
}

export interface WebhookSettings {
  enabled: boolean;
  webhookUrl?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  zaloWebhookUrl?: string;
}

export interface StickyBarWidget {
  enabled: boolean;
  text: string;
  buttonLabel: string;
  buttonHref: string;
  backgroundColor: string;
  textColor: string;
  position: 'top' | 'bottom';
}

export interface FloatingCtaWidget {
  enabled: boolean;
  phone?: string;
  zalo?: string;
  messenger?: string;
  position: 'right' | 'left';
}

export interface PopupWidget {
  enabled: boolean;
  trigger: 'delay' | 'exit' | 'scroll';
  delaySeconds: number;
  badgeText: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl?: string;
}

export interface SocialProofItem {
  name: string;
  location: string;
  action: string;
  timeAgo: string;
}

export interface SocialProofWidget {
  enabled: boolean;
  intervalSeconds: number;
  items: SocialProofItem[];
}

export interface ConversionWidgetsConfig {
  stickyBar: StickyBarWidget;
  floatingCta: FloatingCtaWidget;
  popup: PopupWidget;
  socialProof: SocialProofWidget;
}

export interface CustomPopupItem {
  id: string;
  name: string;
  badgeText: string;
  title: string;
  description: string;
  imageUrl?: string;
  includeForm: boolean;
  submitText: string;
  successMessage: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface FunnelSettings {
  thankYouRedirectUrl?: string;
  upsellEnabled?: boolean;
  upsellTitle?: string;
  upsellSubtitle?: string;
  upsellPrice?: string;
  upsellOriginalPrice?: string;
  upsellImage?: string;
  upsellCta?: string;
  upsellCountdownSec?: number;
}

export interface AiChatbotSettings {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  knowledgeBase?: string;
  primaryColor?: string;
}

export interface PosConnectorsSettings {
  pancakeWebhookUrl?: string;
  pancakeApiKey?: string;
  haravanSapoWebhookUrl?: string;
  kiotVietWebhookUrl?: string;
  zaloZnsWebhookUrl?: string;
  zaloZnsTemplateId?: string;
}

export interface PageSettings {
  tracking: TrackingSettings;
  webhooks: WebhookSettings;
  widgets: ConversionWidgetsConfig;
  popups?: CustomPopupItem[];
  funnel?: FunnelSettings;
  aiChatbot?: AiChatbotSettings;
  posConnectors?: PosConnectorsSettings;
  customDomain?: string;
}

export interface PageDocument {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'published';
  views?: number;
  folder?: string;
  favorite?: boolean;
  meta: PageMeta;
  theme: ThemeConfig;
  settings?: PageSettings;
  root: BlockNode[];
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'won' | 'lost';

export interface SaaSLead {
  id: string;
  pageId: string;
  pageName: string;
  data: Record<string, string>;
  status?: LeadStatus;
  notes?: string;
  utmSource?: string;
  utmCampaign?: string;
  device?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AnalyticsSummary {
  days: number;
  totals: {
    views: number;
    clicks: number;
    leads: number;
    wonLeads: number;
    conversionRate: number;
  };
  daily: Array<{
    date: string;
    views: number;
    clicks: number;
    leads: number;
  }>;
  utmSources: Array<{
    source: string;
    views: number;
    leads: number;
  }>;
  devices: Array<{
    device: string;
    count: number;
  }>;
  countries: Array<{
    country: string;
    count: number;
  }>;
  topPages: Array<{
    id: string;
    name: string;
    slug: string;
    views: number;
    leads: number;
    cr: number;
  }>;
}

export interface WebhookLogItem {
  id: string;
  pageId: string;
  targetType: string;
  statusCode: number | null;
  ok: boolean;
  errorMessage?: string | null;
  createdAt: string;
}

export interface PageVersionItem {
  id: string;
  pageId: string;
  label: string;
  document: PageDocument;
  createdAt: string;
}

export interface AbTestRecord {
  id: string;
  pageId: string;
  pageName?: string;
  pageSlug?: string;
  name: string;
  status: 'running' | 'paused' | 'completed';
  splitRatio: number;
  variantB: PageDocument;
  viewsA: number;
  viewsB: number;
  leadsA: number;
  leadsB: number;
  winner?: 'A' | 'B' | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: string;
  role?: 'user' | 'admin';
  createdAt: string;
}

export interface BillingOrder {
  id: string;
  plan: string;
  billingCycle: 'monthly' | 'yearly';
  amountVnd: number;
  transferCode: string;
  status: 'pending' | 'paid' | 'cancelled';
  provider: string;
  paidAt?: string | null;
  createdAt: string;
}

export interface AffiliateDashboardData {
  code: string;
  commissionRate: number;
  totalReferrals: number;
  totalEarnedVnd: number;
  referrals: Array<{
    id: string;
    referredEmail: string;
    referredName: string;
    commissionVnd: number;
    status: string;
    createdAt: string;
  }>;
}

export type CampaignObjective = 'leads' | 'sales' | 'webinar' | 'branding';
export type CampaignStatus = 'active' | 'scheduled' | 'paused' | 'ended';

export interface CampaignItem {
  id: string;
  name: string;
  objective: CampaignObjective;
  status: CampaignStatus;
  budgetVnd: number;
  goalLeads: number;
  startDate?: string;
  endDate?: string;
  utmCampaign: string;
  channels: string[];
  pageIds: string[];
  notes?: string;
  // Computed metrics (from API or local)
  viewsCount?: number;
  leadsCount?: number;
  wonCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type WorkflowTriggerType =
  | 'lead_submitted'
  | 'vn_checkout_order'
  | 'quiz_completed'
  | 'upsell_accepted';

export type WorkflowStepType =
  | 'condition'
  | 'wait_delay'
  | 'ab_split'
  | 'auto_enroll_lms'
  | 'ai_lead_score'
  | 'crm_update_status'
  | 'crm_add_note'
  | 'telegram_alert'
  | 'email_resend'
  | 'zalo_zns'
  | 'webhook_http';

export interface WorkflowStep {
  id: string;
  type: WorkflowStepType;
  label: string;
  config: Record<string, string>;
  branch?: 'main' | 'yes' | 'no';
  position?: { x: number; y: number };
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  triggerType: WorkflowTriggerType;
  triggerPageId?: string; // empty = all pages
  nodes: WorkflowStep[];
  runsCount: number;
  lastRunAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowRunLog {
  id: string;
  workflowId: string;
  workflowName?: string;
  triggerEvent: string;
  status: 'success' | 'partial' | 'skipped' | 'failed';
  stepsLog: Array<{
    stepId: string;
    type: string;
    label: string;
    ok: boolean;
    detail: string;
  }>;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  createdAt: string;
}

export interface SavedBlock {
  id: string;
  name: string;
  category: string;
  node: BlockNode;
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  memberEmail: string;
  memberName: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'invited';
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  targetName: string;
  createdAt: string;
}

export type FunnelStepRole = 'optin' | 'sales' | 'checkout' | 'upsell' | 'downsell' | 'thankyou';

export interface FunnelStep {
  id: string;
  pageId: string;
  pageSlug: string;
  pageName: string;
  role: FunnelStepRole;
  label: string;
  views?: number;
  conversions?: number;
}

export interface FunnelDefinition {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'draft';
  steps: FunnelStep[];
  createdAt: string;
  updatedAt: string;
}

// Phase 21: Unified Omnichannel Inbox & Smart Contacts 360°
export type ConversationChannel =
  | 'webchat'
  | 'form'
  | 'booking'
  | 'email'
  | 'zalo'
  | 'telegram'
  | 'messenger';

export interface ContactRecord {
  id: string;
  fullName: string;
  phone?: string;
  email?: string;
  tags: string[];
  ltvVnd: number;
  source?: string;
  lifecycle: 'lead' | 'mql' | 'customer' | 'vip' | 'unsubscribed';
  notes?: string;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactActivityItem {
  id: string;
  contactId: string;
  activityType:
    | 'form_submit'
    | 'booking'
    | 'chat'
    | 'email_sent'
    | 'email_open'
    | 'email_click'
    | 'deal_created'
    | 'deal_stage'
    | 'deal_won'
    | 'deal_lost'
    | 'note'
    | 'tag';
  title: string;
  detail?: Record<string, any>;
  createdAt: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  contactId: string;
  channel: ConversationChannel;
  direction: 'inbound' | 'outbound' | 'note';
  senderName: string;
  body: string;
  meta?: Record<string, any>;
  createdAt: string;
}

export interface ConversationThread {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone?: string;
  contactEmail?: string;
  contactTags: string[];
  channel: ConversationChannel;
  subject?: string;
  status: 'open' | 'closed';
  unreadCount: number;
  lastMessagePreview: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

// Phase 22: Multi-Pipeline Opportunities & Revenue Forecasting
export interface PipelineStage {
  id: string;
  name: string;
  color: string;
  winProbability: number; // 0..100
}

export interface PipelineDefinition {
  id: string;
  name: string;
  description?: string;
  stages: PipelineStage[];
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityStatus = 'open' | 'won' | 'lost';

export interface OpportunityRecord {
  id: string;
  pipelineId: string;
  stageId: string;
  contactId?: string | null;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  title: string;
  valueVnd: number;
  status: OpportunityStatus;
  ownerName: string;
  source?: string;
  lostReason?: string;
  expectedCloseDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Phase 23: Visual Email Marketing Builder, Broadcast & Drip Sequences
export type EmailBlockType =
  | 'header'
  | 'hero'
  | 'text'
  | 'button'
  | 'coupon'
  | 'product'
  | 'divider'
  | 'footer';

export interface EmailBlockNode {
  id: string;
  type: EmailBlockType;
  props: Record<string, any>;
}

export interface EmailTemplatePreset {
  id: string;
  name: string;
  category: string;
  subject: string;
  preheader: string;
  accentColor: string;
  blocks: EmailBlockNode[];
}

export interface EmailDripStep {
  id: string;
  delayDays: number;
  subject: string;
  blocks: EmailBlockNode[];
}

export interface EmailCampaignRecord {
  id: string;
  name: string;
  type: 'broadcast' | 'drip';
  status: 'draft' | 'active' | 'sent' | 'paused';
  subject: string;
  preheader?: string;
  targetTag?: string;
  blocks: EmailBlockNode[];
  steps?: EmailDripStep[];
  sentCount: number;
  openCount: number;
  clickCount: number;
  unsubCount: number;
  lastSentAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Phase 24: Membership Portal & Course LMS
export interface CourseLesson {
  id: string;
  title: string;
  videoUrl?: string;
  content: string;
  durationMin: number;
  dripDay: number; // 0 = immediate
  resourceUrl?: string;
  isFreePreview?: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseDefinition {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  coverImage?: string;
  instructorName: string;
  priceVnd: number;
  status: 'published' | 'draft';
  modules: CourseModule[];
  enrollmentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourseEnrollment {
  id: string;
  courseId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  completedLessonIds: string[];
  progressPct: number;
  certificateIssuedAt?: string | null;
  enrolledAt: string;
}

// Phase 25: Appointment Calendar Suite & Round-Robin
export interface CalendarStaffMember {
  id: string;
  name: string;
  role: string;
  color: string;
  active: boolean;
}

export interface CalendarSettings {
  workingHoursStart: string;
  workingHoursEnd: string;
  bufferMinutes: number;
  slotDurationMin: number;
  roundRobinEnabled: boolean;
  staff: CalendarStaffMember[];
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'noshow' | 'cancelled';

export interface AppointmentRecord {
  id: string;
  pageSlug?: string;
  serviceName: string;
  bookingDate: string; // YYYY-MM-DD
  bookingTime: string; // HH:mm
  durationMin: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  assignedStaff: string;
  status: AppointmentStatus;
  notes?: string;
  reminderSent: boolean;
  createdAt: string;
  updatedAt: string;
}

// Phase 26: E-Commerce Product Catalog, Coupons & Orders
export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  description?: string;
  priceVnd: number;
  compareAtPriceVnd?: number;
  imageUrl?: string;
  category: string;
  stockQty: number;
  variants: string[];
  status: 'active' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface CouponCodeRecord {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderVnd: number;
  maxUses: number;
  usedCount: number;
  expiresAt?: string | null;
  active: boolean;
  createdAt: string;
}

export interface CommerceOrder {
  id: string;
  orderCode: string;
  pageSlug?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress?: string;
  itemsSummary: string;
  subtotalVnd: number;
  discountVnd: number;
  couponCode?: string;
  totalVnd: number;
  paymentMethod: 'cod' | 'vietqr';
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  fulfillmentStatus: 'pending' | 'shipping' | 'delivered' | 'cancelled';
  abandonedRecovered?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Phase 27: Reputation Management (5★ Smart Gate) & AI Social Content Planner
export interface ReviewRecord {
  id: string;
  pageSlug?: string;
  customerName: string;
  customerPhone?: string;
  rating: number; // 1..5
  comment: string;
  routedTo: 'google' | 'facebook' | 'internal_feedback';
  status: 'published' | 'internal' | 'resolved';
  aiReplyDraft?: string;
  createdAt: string;
}

export interface ReputationSettings {
  brandName: string;
  googleReviewUrl: string;
  facebookReviewUrl: string;
  minPublicRating: number; // 4 or 5
  thankYouMessage: string;
}

export type SocialPlatform = 'facebook' | 'tiktok' | 'zalo' | 'linkedin';

export interface SocialPostRecord {
  id: string;
  platform: SocialPlatform;
  title: string;
  content: string;
  hashtags: string;
  scheduledDate: string;
  scheduledTime: string;
  status: 'draft' | 'scheduled' | 'published';
  sourcePageId?: string;
  createdAt: string;
  updatedAt: string;
}

// Phase 28: Agency Sub-Accounts, 1-Click Industry Snapshots & White-Label
export interface AgencySubAccount {
  id: string;
  name: string;
  industry: string;
  ownerEmail: string;
  customDomain?: string;
  logoUrl?: string;
  primaryColor: string;
  status: 'active' | 'paused';
  snapshotApplied?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WhiteLabelSettings {
  brandName: string;
  logoUrl?: string;
  primaryColor: string;
  accentColor: string;
  customDashboardDomain?: string;
  supportEmail?: string;
  hideLandingStudioBadge: boolean;
}

export interface IndustrySnapshotBlueprint {
  id: string;
  name: string;
  industry: string;
  tagline: string;
  badge: string;
  templateIds: string[];
  funnelStepsCount: number;
  pipelineName: string;
  emailTemplatesCount: number;
  workflowName: string;
}

export interface AgencySnapshotRecord {
  id: string;
  shareCode: string;
  name: string;
  industry: string;
  installsCount: number;
  bundleSummary: string;
  createdAt: string;
}

// Phase 31: Proposals, E-Signature & VietQR Deposit
export interface ProposalItem {
  id: string;
  name: string;
  description?: string;
  qty: number;
  unitPriceVnd: number;
  optional?: boolean;
  selected?: boolean;
}

export interface ProposalRecord {
  id: string;
  slug: string;
  opportunityId?: string | null;
  title: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  items: ProposalItem[];
  depositPercent: number; // e.g. 30 or 50
  totalVnd: number;
  termsText: string;
  status: 'draft' | 'sent' | 'signed' | 'paid';
  signatureDataUrl?: string | null;
  signedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Phase 32: Community Groups & Skool-style Gamification Leaderboard
export interface CommunityGroup {
  id: string;
  slug: string;
  name: string;
  description?: string;
  coverImage?: string;
  linkedCourseSlug?: string;
  postsCount?: number;
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorName: string;
  authorEmail?: string;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  groupId: string;
  authorName: string;
  authorEmail?: string;
  category: 'discussion' | 'question' | 'win' | 'resource';
  title: string;
  body: string;
  likesCount: number;
  pinned?: boolean;
  comments?: CommunityComment[];
  createdAt: string;
}

export interface CommunityLeaderboardEntry {
  authorName: string;
  points: number;
  level: number;
  levelLabel: string;
  postsCount: number;
  commentsCount: number;
  likesReceived: number;
}

export type TemplateId = string;
