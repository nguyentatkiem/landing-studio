import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cloneNodeWithNewIds, createNodeId, slugify } from './tree';
import { createPageFromTemplate } from './templates';
import type { PageDocument, SaaSLead, TemplateId } from './types';

export interface WorkspaceState {
  projects: PageDocument[];
  leads: SaaSLead[];

  createProject: (name: string, templateId: TemplateId) => PageDocument;
  saveProject: (doc: PageDocument) => void;
  publishProject: (id: string, status: 'draft' | 'published') => void;
  duplicateProject: (id: string) => PageDocument | null;
  deleteProject: (id: string) => void;
  getProjectById: (id: string) => PageDocument | undefined;
  getProjectBySlug: (slug: string) => PageDocument | undefined;

  addLead: (pageId: string, pageName: string, data: Record<string, string>) => SaaSLead;
  deleteLead: (id: string) => void;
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
      projects: createSeedProjects(),
      leads: [],

      createProject: (name, templateId) => {
        const doc = createPageFromTemplate(templateId, name);
        // Ensure unique slug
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

      addLead: (pageId, pageName, data) => {
        const lead: SaaSLead = {
          id: createNodeId('lead'),
          pageId,
          pageName,
          data,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ leads: [lead, ...state.leads] }));
        return lead;
      },

      deleteLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
        })),
    }),
    {
      name: 'landing-studio-workspace-v1',
    }
  )
);
