import {
  useWorkspaceStore,
  type AbTestRecord,
  type ActivityLogItem,
  type AffiliateDashboardData,
  type AgencySnapshotRecord,
  type AgencySubAccount,
  type AiGeneratedCopy,
  type AnalyticsSummary,
  type AppointmentRecord,
  type AuthUser,
  type BillingOrder,
  type BlockNode,
  type CalendarSettings,
  type CampaignItem,
  type CatalogProduct,
  type CommerceOrder,
  type CommunityComment,
  type CommunityGroup,
  type CommunityPost,
  type ContactActivityItem,
  type ContactRecord,
  type ConversationChannel,
  type ConversationMessage,
  type ConversationThread,
  type CouponCodeRecord,
  type CourseDefinition,
  type CourseEnrollment,
  type EmailCampaignRecord,
  type FunnelDefinition,
  type FunnelStep,
  type LeadStatus,
  type MediaAsset,
  type OpportunityRecord,
  type PageDocument,
  type PageVersionItem,
  type PipelineDefinition,
  type ProposalRecord,
  type ReputationSettings,
  type ReviewRecord,
  type SaaSLead,
  type SavedBlock,
  type SocialPostRecord,
  type WebhookLogItem,
  type WebhookSettings,
  type WhiteLabelSettings,
  type WorkflowDefinition,
  type WorkflowRunLog,
  type WorkspaceMember,
} from '@landing-studio/core';

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useWorkspaceStore.getState().token;
  const headers = new Headers(options.headers || {});
  if (!headers.has('content-type') && options.body) {
    headers.set('content-type', 'application/json');
  }
  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as Record<string, any>;
  if (!res.ok) {
    throw new Error(data.error || `API Error (${res.status})`);
  }
  return data as T;
}

export const saasApi = {
  // Auth
  register: (payload: { name: string; email: string; password: string; refCode?: string }) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => apiFetch<{ user: AuthUser }>('/api/auth/me'),

  updateProfile: (payload: {
    name?: string;
    plan?: string;
    currentPassword?: string;
    newPassword?: string;
  }) =>
    apiFetch<{ user: AuthUser }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Real-time Analytics (Phase 8)
  getAnalytics: (params?: { days?: number; pageId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.days) qs.set('days', String(params.days));
    if (params?.pageId) qs.set('pageId', params.pageId);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<AnalyticsSummary>(`/api/analytics${suffix}`);
  },

  trackPublicEvent: (
    slug: string,
    payload: {
      eventType: 'pageview' | 'cta_click' | 'popup_open' | 'form_submit' | 'spin_win';
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      device?: string;
      referrer?: string;
    }
  ) =>
    apiFetch<{ ok: boolean }>(`/api/public/${encodeURIComponent(slug)}/track`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Pages
  listPages: () => apiFetch<{ pages: PageDocument[] }>('/api/pages'),

  upsertPage: (doc: PageDocument) =>
    apiFetch<{ page: PageDocument }>('/api/pages', {
      method: 'POST',
      body: JSON.stringify(doc),
    }),

  deletePage: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/pages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Version History
  listVersions: (pageId: string) =>
    apiFetch<{ versions: PageVersionItem[] }>(`/api/pages/${encodeURIComponent(pageId)}/versions`),

  createVersion: (pageId: string, payload: { label: string; document: PageDocument }) =>
    apiFetch<{ version: PageVersionItem }>(`/api/pages/${encodeURIComponent(pageId)}/versions`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // A/B Testing (Phase 4)
  listAbTests: () => apiFetch<{ tests: AbTestRecord[] }>('/api/ab-tests'),

  getAbTest: (pageId: string) =>
    apiFetch<{ test: AbTestRecord | null }>(`/api/pages/${encodeURIComponent(pageId)}/ab-test`),

  saveAbTest: (
    pageId: string,
    payload: {
      name?: string;
      status?: 'running' | 'paused' | 'completed';
      splitRatio?: number;
      variantB?: PageDocument;
      winner?: 'A' | 'B' | null;
      resetStats?: boolean;
      promoteWinnerB?: boolean;
    }
  ) =>
    apiFetch<{ test: AbTestRecord }>(`/api/pages/${encodeURIComponent(pageId)}/ab-test`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteAbTest: (pageId: string) =>
    apiFetch<{ ok: boolean }>(`/api/pages/${encodeURIComponent(pageId)}/ab-test`, {
      method: 'DELETE',
    }),

  // Cloudflare Workers AI (Phase 4)
  aiGeneratePage: (payload: {
    prompt: string;
    industry: string;
    tone: string;
    language: 'vi' | 'en';
  }) =>
    apiFetch<{ copy: AiGeneratedCopy; engine: string }>('/api/ai/generate-page', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiRewrite: (payload: {
    text: string;
    mode: 'persuasive' | 'concise' | 'luxury' | 'urgent' | 'translate_en' | 'translate_vi';
  }) =>
    apiFetch<{ result: string; engine: string }>('/api/ai/rewrite', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Public live page & lead capture
  getPublicPage: (slug: string, variantQuery?: string | null) => {
    const qs = variantQuery ? `?variant=${encodeURIComponent(variantQuery)}` : '';
    return apiFetch<{
      page: PageDocument;
      abTestId?: string | null;
      variant?: 'A' | 'B' | null;
    }>(`/api/public/${encodeURIComponent(slug)}${qs}`);
  },

  getPublicPageByDomain: (host: string) =>
    apiFetch<{ page: PageDocument }>(`/api/public/by-domain?host=${encodeURIComponent(host)}`),

  submitPublicLead: (
    slug: string,
    data: Record<string, string>,
    ab?: {
      abTestId?: string | null;
      variant?: 'A' | 'B' | null;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      device?: string;
    }
  ) =>
    apiFetch<{ ok: boolean; id: string }>(`/api/public/${encodeURIComponent(slug)}/leads`, {
      method: 'POST',
      body: JSON.stringify({
        data,
        abTestId: ab?.abTestId ?? null,
        variant: ab?.variant ?? null,
        utmSource: ab?.utmSource,
        utmMedium: ab?.utmMedium,
        utmCampaign: ab?.utmCampaign,
        device: ab?.device,
      }),
    }),

  // Leads CRM
  listLeads: () => apiFetch<{ leads: SaaSLead[] }>('/api/leads'),

  updateLead: (id: string, payload: { status?: LeadStatus; notes?: string }) =>
    apiFetch<{ ok: boolean; id: string; status: LeadStatus; notes: string; updatedAt: string }>(
      `/api/leads/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  deleteLead: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Webhooks
  testWebhooks: (payload: {
    pageId: string;
    pageName: string;
    slug: string;
    webhooks: WebhookSettings;
  }) =>
    apiFetch<{
      results: Array<{
        targetType: string;
        ok: boolean;
        statusCode: number | null;
        errorMessage?: string;
      }>;
    }>('/api/webhooks/test', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listWebhookLogs: () => apiFetch<{ logs: WebhookLogItem[] }>('/api/webhooks/logs'),

  // Assets
  listAssets: () => apiFetch<{ assets: MediaAsset[] }>('/api/assets'),

  uploadAsset: (payload: {
    name: string;
    mimeType: string;
    dataBase64: string;
    width?: number;
    height?: number;
  }) =>
    apiFetch<{ asset: MediaAsset }>('/api/assets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteAsset: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/assets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Saved personal blocks
  listSavedBlocks: () => apiFetch<{ blocks: SavedBlock[] }>('/api/saved-blocks'),

  createSavedBlock: (payload: { name: string; category?: string; node: BlockNode }) =>
    apiFetch<{ block: SavedBlock }>('/api/saved-blocks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteSavedBlock: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/saved-blocks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Team Workspace & Activity Logs (Phase 10)
  listTeam: () =>
    apiFetch<{ members: WorkspaceMember[]; logs: ActivityLogItem[] }>('/api/team'),

  inviteMember: (payload: {
    memberEmail: string;
    memberName?: string;
    role: WorkspaceMember['role'];
  }) =>
    apiFetch<{ member: WorkspaceMember }>('/api/team', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMemberRole: (id: string, role: WorkspaceMember['role']) =>
    apiFetch<{ ok: boolean }>(`/api/team/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  removeMember: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/team/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Phase 11: VietQR Billing, Affiliate 30% & Super Admin
  getBilling: () =>
    apiFetch<{
      orders: BillingOrder[];
      usage: { livePages: number; leadsLast30Days: number };
      bank: { bankId: string; bankName: string; accountNo: string; accountName: string };
    }>('/api/billing/checkout'),

  createVietQrOrder: (payload: { plan: 'pro' | 'agency'; billingCycle: 'monthly' | 'yearly' }) =>
    apiFetch<{
      order: BillingOrder;
      qrUrl: string;
      bank: { bankId: string; bankName: string; accountNo: string; accountName: string };
    }>('/api/billing/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  confirmVietQrOrder: (confirmOrderId: string) =>
    apiFetch<{ ok: boolean; plan?: string }>('/api/billing/webhook', {
      method: 'POST',
      body: JSON.stringify({ confirmOrderId }),
    }),

  getAffiliate: () => apiFetch<AffiliateDashboardData>('/api/affiliate'),

  getAdminOverview: () =>
    apiFetch<{
      kpis: {
        totalUsers: number;
        totalPages: number;
        livePages: number;
        totalLeads: number;
        totalRevenueVnd: number;
      };
      users: Array<{
        id: string;
        email: string;
        name: string;
        plan: string;
        role: string;
        referredBy?: string | null;
        createdAt: string;
      }>;
      orders: Array<{
        id: string;
        userId: string;
        userEmail: string;
        plan: string;
        billingCycle: string;
        amountVnd: number;
        transferCode: string;
        status: string;
        createdAt: string;
      }>;
    }>('/api/admin/overview'),

  adminUpdate: (payload: {
    targetUserId?: string;
    plan?: string;
    role?: string;
    approveOrderId?: string;
  }) =>
    apiFetch<{ ok: boolean }>('/api/admin/overview', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Phase 13: AI URL Cloner, Flux Image Generator & 24/7 Chatbot
  aiCloneUrl: (payload: { url: string; language?: 'vi' | 'en' }) =>
    apiFetch<{ copy: AiGeneratedCopy; engine: string; sourceUrl: string }>('/api/ai/clone-url', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiGenerateImage: (prompt: string) =>
    apiFetch<{ asset: MediaAsset; engine: string }>('/api/ai/generate-image', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    }),

  sendChatbotMessage: (
    slug: string,
    payload: {
      message: string;
      history: Array<{ role: 'user' | 'assistant'; content: string }>;
      botName?: string;
    }
  ) =>
    apiFetch<{ reply: string; engine: string }>(`/api/public/${encodeURIComponent(slug)}/chat`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 14: Heatmap & Scroll Depth
  trackHeatmapPoint: (
    slug: string,
    payload: { xPct: number; yPct: number; scrollDepth: number; device: string }
  ) =>
    apiFetch<{ ok: boolean }>(`/api/public/${encodeURIComponent(slug)}/heatmap`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getHeatmap: (pageId?: string) =>
    apiFetch<{
      totalPoints: number;
      points: Array<{ xPct: number; yPct: number; scrollDepth: number; device: string }>;
      scrollDepth: { d25: number; d50: number; d75: number; d100: number };
    }>(`/api/analytics/heatmap${pageId ? `?pageId=${encodeURIComponent(pageId)}` : ''}`),

  // Phase 15: Password Recovery
  forgotPassword: (payload: { email: string; resetCode?: string; newPassword?: string }) =>
    apiFetch<{ ok: boolean; demoResetCode?: string; message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 17: Campaigns & Automation Workflows
  listCampaigns: () => apiFetch<{ campaigns: CampaignItem[] }>('/api/campaigns'),

  createCampaign: (payload: Partial<CampaignItem>) =>
    apiFetch<{ campaign: CampaignItem }>('/api/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCampaign: (id: string, payload: Partial<CampaignItem>) =>
    apiFetch<{ ok: boolean }>(`/api/campaigns/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteCampaign: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listWorkflows: () =>
    apiFetch<{ workflows: WorkflowDefinition[]; runs: WorkflowRunLog[] }>('/api/workflows'),

  saveWorkflow: (payload: Partial<WorkflowDefinition>) =>
    apiFetch<{ workflow: WorkflowDefinition }>('/api/workflows', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateWorkflow: (id: string, payload: Partial<WorkflowDefinition>) =>
    apiFetch<{ ok: boolean }>(`/api/workflows/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteWorkflow: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/workflows/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  testWorkflow: (id: string) =>
    apiFetch<{
      ok: boolean;
      status: WorkflowRunLog['status'];
      stepsLog: WorkflowRunLog['stepsLog'];
    }>(`/api/workflows/${encodeURIComponent(id)}/test`, {
      method: 'POST',
    }),

  // Phase 19: In-Editor AI Copilot
  runAiCopilot: (payload: {
    action: 'command' | 'translate' | 'rewrite-tone' | 'generate-section';
    command?: string;
    brand?: string;
    pageName?: string;
    targetLang?: 'en' | 'vi' | 'ja' | 'ko';
    tone?: 'fomo' | 'luxury' | 'b2b';
    sectionKind?: string;
    slots?: Array<{ nodeId: string; propKey: string; text: string }>;
  }) =>
    apiFetch<{
      ok: boolean;
      source?: string;
      intent?: 'restyle' | 'add-section' | 'translate' | 'rewrite-tone';
      presetId?: string;
      sectionKind?: string;
      targetLang?: 'en' | 'vi' | 'ja' | 'ko';
      heading?: string;
      customProps?: Record<string, any>;
      updates?: Array<{ nodeId: string; propKey: string; text: string }>;
      message?: string;
    }>('/api/ai/copilot', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 20: Visual Multi-Page Funnel Builder
  listFunnels: () => apiFetch<{ funnels: FunnelDefinition[] }>('/api/funnels'),

  saveFunnel: (payload: Partial<FunnelDefinition>) =>
    apiFetch<{ funnel: FunnelDefinition }>('/api/funnels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateFunnel: (id: string, payload: Partial<FunnelDefinition>) =>
    apiFetch<{ ok: boolean }>(`/api/funnels/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteFunnel: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/funnels/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getPublicFunnelNext: (slug: string, funnelId?: string | null) => {
    const qs = funnelId ? `?funnelId=${encodeURIComponent(funnelId)}` : '';
    return apiFetch<{
      active: boolean;
      funnelId?: string;
      funnelName?: string;
      stepIndex?: number;
      totalSteps?: number;
      currentStep?: FunnelStep;
      nextStep?: FunnelStep | null;
    }>(`/api/public/${encodeURIComponent(slug)}/funnel${qs}`);
  },

  trackFunnelEvent: (
    slug: string,
    payload: { funnelId: string; stepId: string; eventType: 'view' | 'conversion' }
  ) =>
    apiFetch<{ ok: boolean }>(`/api/public/${encodeURIComponent(slug)}/funnel`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 21: Unified Omnichannel Inbox & Smart Contacts 360°
  listContacts: (syncFromLeads = false) =>
    apiFetch<{ contacts: ContactRecord[] }>(
      `/api/contacts${syncFromLeads ? '?syncFromLeads=1' : ''}`
    ),

  createContact: (payload: Partial<ContactRecord>) =>
    apiFetch<{ contact: ContactRecord }>('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getContact360: (id: string) =>
    apiFetch<{
      contact: ContactRecord;
      activities: ContactActivityItem[];
      opportunities: OpportunityRecord[];
    }>(`/api/contacts/${encodeURIComponent(id)}`),

  updateContact: (id: string, payload: Partial<ContactRecord>) =>
    apiFetch<{ ok: boolean; updatedAt: string }>(`/api/contacts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteContact: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/contacts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listInbox: (conversationId?: string) =>
    apiFetch<{ threads: ConversationThread[]; messages: ConversationMessage[] }>(
      `/api/inbox${conversationId ? `?conversationId=${encodeURIComponent(conversationId)}` : ''}`
    ),

  sendInboxMessage: (payload: {
    conversationId?: string;
    contactId?: string;
    channel?: ConversationChannel;
    direction?: 'outbound' | 'note';
    body?: string;
    subject?: string;
    status?: 'open' | 'closed';
  }) =>
    apiFetch<{ ok?: boolean; message?: ConversationMessage; deliveryNote?: string }>('/api/inbox', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiSuggestInboxReply: (payload: {
    contactName: string;
    channel: string;
    recentMessages: Array<{ direction: string; body: string }>;
    tone?: 'warm' | 'urgent' | 'booking';
  }) =>
    apiFetch<{ suggestion: string; engine: string }>('/api/inbox/ai-suggest', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 22: Multi-Pipeline Opportunities & Revenue Forecasting
  listPipelines: () => apiFetch<{ pipelines: PipelineDefinition[] }>('/api/pipelines'),

  savePipeline: (payload: Partial<PipelineDefinition>) =>
    apiFetch<{ pipeline: PipelineDefinition }>('/api/pipelines', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deletePipeline: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/pipelines/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listOpportunities: (pipelineId?: string) =>
    apiFetch<{ opportunities: OpportunityRecord[] }>(
      `/api/opportunities${pipelineId ? `?pipelineId=${encodeURIComponent(pipelineId)}` : ''}`
    ),

  createOpportunity: (payload: Partial<OpportunityRecord>) =>
    apiFetch<{ opportunity: OpportunityRecord }>('/api/opportunities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateOpportunity: (id: string, payload: Partial<OpportunityRecord>) =>
    apiFetch<{ ok: boolean; updatedAt: string }>(`/api/opportunities/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteOpportunity: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/opportunities/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Phase 23: Visual Email Marketing, Broadcast & Drip Sequences
  listEmailCampaigns: () => apiFetch<{ campaigns: EmailCampaignRecord[] }>('/api/email/campaigns'),

  saveEmailCampaign: (payload: Partial<EmailCampaignRecord>) =>
    apiFetch<{ campaign: EmailCampaignRecord }>('/api/email/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateEmailCampaign: (id: string, payload: Partial<EmailCampaignRecord>) =>
    apiFetch<{ ok: boolean; updatedAt: string }>(`/api/email/campaigns/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteEmailCampaign: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/email/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  sendEmailCampaign: (id: string, payload: { renderedHtml?: string; testEmail?: string } = {}) =>
    apiFetch<{
      ok: boolean;
      mode: string;
      sentCount: number;
      totalEligible: number;
      trackingSample: {
        openPixelUrl: string;
        clickUrl: string;
        unsubscribeUrl: string;
      };
    }>(`/api/email/campaigns/${encodeURIComponent(id)}/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 24: Courses LMS & Public Student Portal
  listCourses: () => apiFetch<{ courses: CourseDefinition[] }>('/api/courses'),

  saveCourse: (payload: Partial<CourseDefinition>) =>
    apiFetch<{ course: CourseDefinition }>('/api/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteCourse: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/courses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listCourseEnrollments: (courseId: string) =>
    apiFetch<{ enrollments: CourseEnrollment[] }>(`/api/courses/${encodeURIComponent(courseId)}`),

  enrollCourseStudent: (
    courseId: string,
    payload: { studentName: string; studentEmail: string; studentPhone?: string }
  ) =>
    apiFetch<{ enrollment: CourseEnrollment }>(`/api/courses/${encodeURIComponent(courseId)}/enroll`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPublicPortalCourse: (slug: string, email?: string) => {
    const qs = email ? `?email=${encodeURIComponent(email)}` : '';
    return apiFetch<{ course: CourseDefinition; enrollment: CourseEnrollment | null }>(
      `/api/public/portal/${encodeURIComponent(slug)}${qs}`
    );
  },

  submitPortalAction: (
    slug: string,
    payload: {
      action: 'access' | 'toggle_lesson';
      studentName?: string;
      studentEmail: string;
      studentPhone?: string;
      lessonId?: string;
    }
  ) =>
    apiFetch<{ enrollment: CourseEnrollment }>(`/api/public/portal/${encodeURIComponent(slug)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 25: Appointment Calendar Suite & Round-Robin
  getCalendarData: () =>
    apiFetch<{ appointments: AppointmentRecord[]; settings: CalendarSettings }>('/api/calendar'),

  createAppointment: (payload: Partial<AppointmentRecord>) =>
    apiFetch<{ appointment: AppointmentRecord }>('/api/calendar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveCalendarSettings: (settings: CalendarSettings) =>
    apiFetch<{ ok: boolean; settings: CalendarSettings }>('/api/calendar', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  updateAppointment: (
    id: string,
    payload: Partial<AppointmentRecord> & { sendReminder?: boolean }
  ) =>
    apiFetch<{ ok: boolean; reminderNote?: string }>(`/api/calendar/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteAppointment: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/calendar/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Phase 26: Product Catalog, Coupons & Commerce Orders
  listProducts: () => apiFetch<{ products: CatalogProduct[] }>('/api/commerce/products'),

  saveProduct: (payload: Partial<CatalogProduct>) =>
    apiFetch<{ product: CatalogProduct }>('/api/commerce/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/commerce/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listCoupons: () => apiFetch<{ coupons: CouponCodeRecord[] }>('/api/commerce/coupons'),

  createCoupon: (payload: Partial<CouponCodeRecord>) =>
    apiFetch<{ coupon: CouponCodeRecord }>('/api/commerce/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleCoupon: (id: string, active: boolean) =>
    apiFetch<{ ok: boolean }>(`/api/commerce/coupons/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),

  deleteCoupon: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/commerce/coupons/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listOrders: () => apiFetch<{ orders: CommerceOrder[] }>('/api/commerce/orders'),

  createOrder: (payload: Partial<CommerceOrder>) =>
    apiFetch<{ order: CommerceOrder }>('/api/commerce/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateOrder: (
    id: string,
    payload: Partial<CommerceOrder> & { recoverAbandoned?: boolean }
  ) =>
    apiFetch<{ ok: boolean; recoveryNote?: string }>(`/api/commerce/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteOrder: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/commerce/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Phase 27: Reputation Management & AI Social Content Planner
  getReputation: () =>
    apiFetch<{ reviews: ReviewRecord[]; settings: ReputationSettings; reviewLinkUserId: string }>(
      '/api/reputation'
    ),

  saveReputationSettings: (settings: ReputationSettings) =>
    apiFetch<{ ok: boolean; settings: ReputationSettings }>('/api/reputation', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  updateReview: (payload: { id: string; status?: string; generateAiReply?: boolean }) =>
    apiFetch<{ ok: boolean; aiReplyDraft?: string }>('/api/reputation', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getPublicReviewSettings: (userId: string) =>
    apiFetch<{ settings: ReputationSettings }>(`/api/public/review/${encodeURIComponent(userId)}`),

  submitPublicReview: (
    userId: string,
    payload: { customerName: string; customerPhone?: string; rating: number; comment: string }
  ) =>
    apiFetch<{
      ok: boolean;
      routedTo: 'google' | 'facebook' | 'internal_feedback';
      redirectUrl?: string;
      thankYouMessage: string;
    }>(`/api/public/review/${encodeURIComponent(userId)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listSocialPosts: () => apiFetch<{ posts: SocialPostRecord[] }>('/api/social'),

  saveSocialPost: (payload: Partial<SocialPostRecord>) =>
    apiFetch<{ post: SocialPostRecord }>('/api/social', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteSocialPost: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/social/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  aiGenerateSocialPlan: (payload: { pageId?: string; pageName: string; pageSlug?: string }) =>
    apiFetch<{ posts: SocialPostRecord[]; engine: string }>('/api/social/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 28: Agency Sub-Accounts, Snapshots & White-Label
  listSubAccounts: () => apiFetch<{ subAccounts: AgencySubAccount[] }>('/api/agency/subaccounts'),

  createSubAccount: (payload: Partial<AgencySubAccount>) =>
    apiFetch<{ subAccount: AgencySubAccount }>('/api/agency/subaccounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSubAccount: (id: string, payload: Partial<AgencySubAccount>) =>
    apiFetch<{ ok: boolean }>(`/api/agency/subaccounts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteSubAccount: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/agency/subaccounts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getWhiteLabel: () => apiFetch<{ settings: WhiteLabelSettings }>('/api/agency/whitelabel'),

  saveWhiteLabel: (settings: WhiteLabelSettings) =>
    apiFetch<{ ok: boolean; settings: WhiteLabelSettings }>('/api/agency/whitelabel', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  listSnapshots: () => apiFetch<{ snapshots: AgencySnapshotRecord[] }>('/api/agency/snapshots'),

  createSnapshot: (payload: {
    name: string;
    industry: string;
    bundleSummary: string;
    subAccountId?: string;
  }) =>
    apiFetch<{ snapshot: AgencySnapshotRecord }>('/api/agency/snapshots', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 29 & 35: Scheduled 4-Job Automation Runner
  runScheduledAutomation: () =>
    apiFetch<{
      ok: boolean;
      trigger?: string;
      remindersSent: number;
      dripCampaignsProcessed: number;
      dripEmailsQueued: number;
      abandonedRecovered?: number;
      socialPostsPublished?: number;
      ranAt: string;
    }>('/api/automation/run-scheduled', { method: 'POST' }),

  // Phase 34 & 36: Production Channel Integrations (Resend, Telegram, Zalo OA, Meta Messenger, SePay)
  getIntegrations: () =>
    apiFetch<{
      integrations: {
        resendConfigured: boolean;
        resendMasked: string;
        emailFrom: string;
        telegramConfigured: boolean;
        telegramMasked: string;
        telegramBotUsername: string;
        zaloConfigured: boolean;
        zaloMasked: string;
        metaConfigured: boolean;
        metaMasked: string;
        metaVerifyToken: string;
        sepayConfigured: boolean;
        sepayMasked: string;
        vietqrBankId: string;
        vietqrAccountNo: string;
        vietqrAccountName: string;
        updatedAt: string;
      };
      webhooks: {
        sepay: string;
        telegram: string;
        zalo: string;
        meta: string;
        cron: string;
      };
      platformStatus: {
        db: boolean;
        ai: boolean;
        r2: boolean;
        globalResend: boolean;
        cronSecret: boolean;
      };
    }>('/api/integrations'),

  saveIntegrations: (payload: Record<string, string>) =>
    apiFetch<{ ok: boolean; updatedAt: string }>('/api/integrations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  testIntegrationEmail: (to?: string) =>
    apiFetch<{ ok: boolean; mode: string; note: string }>('/api/integrations', {
      method: 'POST',
      body: JSON.stringify({ action: 'testEmail', to }),
    }),

  registerTelegramWebhook: (telegramBotToken?: string) =>
    apiFetch<{ ok: boolean; botUsername: string; webhookUrl: string; note: string }>('/api/integrations', {
      method: 'POST',
      body: JSON.stringify({ action: 'registerTelegramWebhook', telegramBotToken }),
    }),

  simulateSepayWebhook: (payload: { content: string; transferAmount: number }) =>
    apiFetch<{ ok: boolean; type?: string; ignored?: boolean; reason?: string; result?: any }>(
      '/api/billing/webhook',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  // Phase 31: Proposals, E-Signature & VietQR Deposit
  listProposals: () => apiFetch<{ proposals: ProposalRecord[] }>('/api/proposals'),

  saveProposal: (payload: Partial<ProposalRecord>) =>
    apiFetch<{ proposal: ProposalRecord }>('/api/proposals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteProposal: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/proposals/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getPublicProposal: (slug: string) =>
    apiFetch<{ proposal: ProposalRecord; senderName: string; senderEmail: string }>(
      `/api/public/proposal/${encodeURIComponent(slug)}`
    ),

  signPublicProposal: (
    slug: string,
    payload: { signatureDataUrl: string; items?: ProposalRecord['items']; clientName?: string }
  ) =>
    apiFetch<{
      ok: boolean;
      status: string;
      signedAt: string;
      totalVnd: number;
      depositVnd: number;
      orderCode: string;
    }>(`/api/public/proposal/${encodeURIComponent(slug)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Phase 32: Community Groups & Skool Gamification
  listCommunities: () => apiFetch<{ groups: CommunityGroup[] }>('/api/community'),

  createCommunity: (payload: Partial<CommunityGroup>) =>
    apiFetch<{ group: CommunityGroup }>('/api/community', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteCommunity: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/community?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getPublicCommunity: (slug: string) =>
    apiFetch<{ group: CommunityGroup; posts: CommunityPost[] }>(
      `/api/public/community/${encodeURIComponent(slug)}`
    ),

  postPublicCommunity: (
    slug: string,
    payload: {
      action: 'create_post' | 'comment' | 'like';
      postId?: string;
      authorName?: string;
      authorEmail?: string;
      category?: string;
      title?: string;
      body?: string;
    }
  ) =>
    apiFetch<{ ok?: boolean; post?: CommunityPost; comment?: CommunityComment }>(
      `/api/public/community/${encodeURIComponent(slug)}`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};

export async function syncWorkspaceFromCloud(): Promise<void> {
  const store = useWorkspaceStore.getState();
  if (!store.token) return;
  store.setSyncStatus('syncing');
  try {
    const [{ user }, pagesRes, leadsRes, assetsRes, blocksRes] = await Promise.all([
      saasApi.me(),
      saasApi.listPages(),
      saasApi.listLeads(),
      saasApi.listAssets(),
      saasApi.listSavedBlocks(),
    ]);

    store.setAuth(user, store.token);

    let cloudPages = pagesRes.pages;
    if (cloudPages.length === 0 && store.projects.length > 0) {
      const uploaded: PageDocument[] = [];
      for (const localPage of store.projects.slice(0, 3)) {
        try {
          const res = await saasApi.upsertPage(localPage);
          uploaded.push(res.page);
        } catch {
          // ignore
        }
      }
      if (uploaded.length > 0) cloudPages = uploaded;
    }

    store.hydrateFromCloud({
      projects: cloudPages,
      leads: leadsRes.leads,
      assets: assetsRes.assets,
      savedBlocks: blocksRes.blocks,
    });
  } catch {
    store.setSyncStatus('error');
  }
}

export async function compressImageToWebP(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<{
  name: string;
  mimeType: string;
  dataBase64: string;
  width: number;
  height: number;
  sizeBytes: number;
}> {
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Không thể nén ảnh WebP'))),
      'image/webp',
      quality
    );
  });

  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Lỗi đọc dữ liệu ảnh'));
    reader.readAsDataURL(blob);
  });

  const baseName = file.name.replace(/\.[^.]+$/, '');
  return {
    name: `${baseName}.webp`,
    mimeType: 'image/webp',
    dataBase64,
    width,
    height,
    sizeBytes: blob.size,
  };
}
