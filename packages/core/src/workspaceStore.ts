import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cloneNodeWithNewIds, createNodeId, slugify } from './tree';
import { createPageFromTemplate } from './templates';
import type {
  AuthUser,
  BlockNode,
  CampaignItem,
  LeadStatus,
  MediaAsset,
  PageDocument,
  SaaSLead,
  SavedBlock,
  TemplateId,
  WorkflowDefinition,
  WorkflowRunLog,
} from './types';

export interface WorkspaceState {
  // Auth & Cloud sync state
  user: AuthUser | null;
  token: string | null;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';

  projects: PageDocument[];
  leads: SaaSLead[];
  assets: MediaAsset[];
  savedBlocks: SavedBlock[];
  campaigns: CampaignItem[];
  workflows: WorkflowDefinition[];
  workflowRuns: WorkflowRunLog[];

  setAuth: (user: AuthUser | null, token: string | null) => void;
  setSyncStatus: (status: WorkspaceState['syncStatus']) => void;
  hydrateFromCloud: (payload: {
    projects?: PageDocument[];
    leads?: SaaSLead[];
    assets?: MediaAsset[];
    savedBlocks?: SavedBlock[];
  }) => void;

  createProject: (name: string, templateId: TemplateId) => PageDocument;
  saveProject: (doc: PageDocument) => void;
  updateProjectMeta: (id: string, patch: { folder?: string; favorite?: boolean }) => PageDocument | null;
  publishProject: (id: string, status: 'draft' | 'published') => void;
  duplicateProject: (id: string) => PageDocument | null;
  deleteProject: (id: string) => void;
  getProjectById: (id: string) => PageDocument | undefined;
  getProjectBySlug: (slug: string) => PageDocument | undefined;

  addLead: (
    pageId: string,
    pageName: string,
    data: Record<string, string>,
    meta?: { utmSource?: string; utmCampaign?: string; device?: string }
  ) => SaaSLead;
  updateLead: (id: string, patch: { status?: LeadStatus; notes?: string }) => void;
  deleteLead: (id: string) => void;

  addAsset: (asset: MediaAsset) => void;
  deleteAsset: (id: string) => void;

  saveCustomBlock: (name: string, node: BlockNode, idOverride?: string) => SavedBlock;
  deleteCustomBlock: (id: string) => void;

  setCampaigns: (campaigns: CampaignItem[]) => void;
  upsertCampaign: (campaign: CampaignItem) => void;
  deleteCampaign: (id: string) => void;

  setWorkflows: (workflows: WorkflowDefinition[], runs?: WorkflowRunLog[]) => void;
  upsertWorkflow: (wf: WorkflowDefinition) => void;
  deleteWorkflow: (id: string) => void;
  addWorkflowRun: (run: WorkflowRunLog) => void;
}

function createSeedProjects(): PageDocument[] {
  return [
    createPageFromTemplate('saas-launch', 'LandingStudio — Ra Mắt SaaS'),
    createPageFromTemplate('ecommerce-sale', 'Flash Sale Tai Nghe Pro X'),
  ];
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      syncStatus: 'local',

      projects: createSeedProjects(),
      leads: [],
      assets: [],
      savedBlocks: [],
      campaigns: [],
      workflows: [],
      workflowRuns: [],

      setAuth: (user, token) =>
        set({
          user,
          token,
          syncStatus: user && token ? 'synced' : 'local',
        }),

      setSyncStatus: (syncStatus) => set({ syncStatus }),

      hydrateFromCloud: ({ projects, leads, assets, savedBlocks }) =>
        set((state) => ({
          projects: projects ?? state.projects,
          leads: leads ?? state.leads,
          assets: assets ?? state.assets,
          savedBlocks: savedBlocks ?? state.savedBlocks,
          syncStatus: 'synced',
        })),

      createProject: (name, templateId) => {
        const doc = createPageFromTemplate(templateId, name);
        const existingSlugs = new Set(get().projects.map((p) => p.slug));
        if (existingSlugs.has(doc.slug)) {
          doc.slug = `${doc.slug}-${createNodeId('').slice(-4).toLowerCase()}`;
        }
        set((state) => ({ projects: [doc, ...state.projects] }));
        return doc;
      },

      saveProject: (doc) =>
        set((state) => {
          const updated: PageDocument = {
            ...structuredClone(doc),
            updatedAt: new Date().toISOString(),
          };
          const exists = state.projects.some((p) => p.id === doc.id);
          return {
            projects: exists
              ? state.projects.map((p) => (p.id === doc.id ? updated : p))
              : [updated, ...state.projects],
          };
        }),

      publishProject: (id, status) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
          ),
        })),

      updateProjectMeta: (id, patch) => {
        let updatedDoc: PageDocument | null = null;
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== id) return p;
            updatedDoc = {
              ...p,
              ...patch,
              updatedAt: new Date().toISOString(),
            };
            return updatedDoc;
          }),
        }));
        return updatedDoc;
      },

      duplicateProject: (id) => {
        const original = get().projects.find((p) => p.id === id);
        if (!original) return null;
        const now = new Date().toISOString();
        const copyName = `${original.name} (Bản sao)`;
        const copy: PageDocument = {
          ...structuredClone(original),
          id: createNodeId('page'),
          name: copyName,
          slug: `${slugify(copyName)}-${createNodeId('').slice(-4).toLowerCase()}`,
          status: 'draft',
          views: 0,
          root: original.root.map(cloneNodeWithNewIds),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ projects: [copy, ...state.projects] }));
        return copy;
      },

      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
        })),

      getProjectById: (id) => get().projects.find((p) => p.id === id),
      getProjectBySlug: (slug) => get().projects.find((p) => p.slug === slug),

      addLead: (pageId, pageName, data, meta) => {
        const now = new Date().toISOString();
        const lead: SaaSLead = {
          id: createNodeId('lead'),
          pageId,
          pageName,
          data,
          status: 'new',
          notes: '',
          utmSource: meta?.utmSource,
          utmCampaign: meta?.utmCampaign,
          device: meta?.device,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ leads: [lead, ...state.leads] }));
        return lead;
      },

      updateLead: (id, patch) =>
        set((state) => ({
          leads: state.leads.map((l) =>
            l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l
          ),
        })),

      deleteLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
        })),

      addAsset: (asset) =>
        set((state) => ({
          assets: [asset, ...state.assets.filter((a) => a.id !== asset.id)],
        })),

      deleteAsset: (id) =>
        set((state) => ({
          assets: state.assets.filter((a) => a.id !== id),
        })),

      saveCustomBlock: (name, node, idOverride) => {
        const item: SavedBlock = {
          id: idOverride || createNodeId('sb'),
          name: name.trim() || node.name,
          category: 'custom',
          node: cloneNodeWithNewIds(node),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          savedBlocks: [item, ...state.savedBlocks],
        }));
        return item;
      },

      deleteCustomBlock: (id) =>
        set((state) => ({
          savedBlocks: state.savedBlocks.filter((b) => b.id !== id),
        })),

      setCampaigns: (campaigns) => set({ campaigns }),

      upsertCampaign: (campaign) =>
        set((state) => {
          const list = state.campaigns || [];
          const exists = list.some((c) => c.id === campaign.id);
          return {
            campaigns: exists
              ? list.map((c) => (c.id === campaign.id ? campaign : c))
              : [campaign, ...list],
          };
        }),

      deleteCampaign: (id) =>
        set((state) => ({
          campaigns: (state.campaigns || []).filter((c) => c.id !== id),
        })),

      setWorkflows: (workflows, runs) =>
        set((state) => ({
          workflows,
          workflowRuns: runs ?? state.workflowRuns ?? [],
        })),

      upsertWorkflow: (wf) =>
        set((state) => {
          const list = state.workflows || [];
          const exists = list.some((w) => w.id === wf.id);
          return {
            workflows: exists ? list.map((w) => (w.id === wf.id ? wf : w)) : [wf, ...list],
          };
        }),

      deleteWorkflow: (id) =>
        set((state) => ({
          workflows: (state.workflows || []).filter((w) => w.id !== id),
        })),

      addWorkflowRun: (run) =>
        set((state) => ({
          workflowRuns: [run, ...(state.workflowRuns || [])].slice(0, 50),
        })),
    }),
    {
      name: 'landing-studio-workspace-v2',
    }
  )
);
