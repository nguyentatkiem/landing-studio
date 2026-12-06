import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Pencil } from 'lucide-react';
import { useWorkspaceStore, type PageDocument, type ViewportMode } from '@landing-studio/core';
import { BlockNodeRenderer, ConversionWidgetsOverlay } from '@landing-studio/blocks';
import { saasApi } from '../lib/api';
import { injectLiveTrackingAndSeo, trackLeadConversion } from '../lib/tracking';

function useResponsiveViewport(): ViewportMode {
  const [vp, setVp] = useState<ViewportMode>('desktop');
  useEffect(() => {
    const update = () => {
      if (window.innerWidth <= 640) setVp('mobile');
      else if (window.innerWidth <= 1024) setVp('tablet');
      else setVp('desktop');
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return vp;
}

interface LivePageProps {
  customDomainHost?: string;
}

export const LivePage: React.FC<LivePageProps> = ({ customDomainHost }) => {
  const { slug, id } = useParams<{ slug?: string; id?: string }>();
  const [searchParams] = useSearchParams();
  const variantQuery = searchParams.get('variant');
  const viewport = useResponsiveViewport();

  const getProjectBySlug = useWorkspaceStore((s) => s.getProjectBySlug);
  const getProjectById = useWorkspaceStore((s) => s.getProjectById);
  const addLead = useWorkspaceStore((s) => s.addLead);

  const localPage = slug ? getProjectBySlug(slug) : id ? getProjectById(id) : undefined;
  const [cloudPage, setCloudPage] = useState<PageDocument | null>(null);
  const [abContext, setAbContext] = useState<{
    abTestId?: string | null;
    variant?: 'A' | 'B' | null;
  }>({});
  const [loading, setLoading] = useState<boolean>(Boolean(slug || customDomainHost));

  useEffect(() => {
    let active = true;
    if (customDomainHost) {
      saasApi
        .getPublicPageByDomain(customDomainHost)
        .then((res) => {
          if (active) setCloudPage(res.page);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    if (!slug) {
      setLoading(false);
      return;
    }

    saasApi
      .getPublicPage(slug, variantQuery)
      .then((res) => {
        if (active) {
          setCloudPage(res.page);
          setAbContext({ abTestId: res.abTestId, variant: res.variant });
        }
      })
      .catch(() => {
        // Fallback to local workspace page if not yet published to D1
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, customDomainHost, variantQuery]);

  const page = cloudPage ?? localPage;
  const utmSource = searchParams.get('utm_source') || 'direct';
  const utmMedium = searchParams.get('utm_medium') || '';
  const utmCampaign = searchParams.get('utm_campaign') || '';

  useEffect(() => {
    if (!page) return;
    if (page.meta.title) document.title = page.meta.title;
    const cleanup = injectLiveTrackingAndSeo(page);
    return cleanup;
  }, [page]);

  // Phase 8: Track real-time pageview + CTA click telemetry on published pages
  useEffect(() => {
    const targetSlug = cloudPage?.slug || slug;
    if (!cloudPage || !targetSlug) return;
    const dev = window.innerWidth <= 640 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
    saasApi
      .trackPublicEvent(targetSlug, {
        eventType: 'pageview',
        utmSource,
        utmMedium,
        utmCampaign,
        device: dev,
        referrer: document.referrer || '',
      })
      .catch(() => {});

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('a, button');
      if (btn && !btn.closest('[data-ls-badge]')) {
        saasApi
          .trackPublicEvent(targetSlug, {
            eventType: 'cta_click',
            utmSource,
            utmMedium,
            utmCampaign,
            device: dev,
          })
          .catch(() => {});
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [cloudPage?.slug, slug, utmSource, utmMedium, utmCampaign]);

  if (loading && !page) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
        <h1 className="text-2xl font-extrabold">Không tìm thấy Landing Page</h1>
        <p className="mt-2 text-sm text-slate-400">
          Trang này có thể chưa được xuất bản lên Cloud D1 hoặc đã bị xóa.
        </p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" /> Về Dashboard
        </Link>
      </div>
    );
  }

  const handleFormSubmit = async (data: Record<string, string>) => {
    trackLeadConversion();
    const dev = window.innerWidth <= 640 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
    const targetSlug = cloudPage?.slug || slug;
    if (cloudPage && targetSlug) {
      try {
        await saasApi.submitPublicLead(targetSlug, data, {
          ...abContext,
          utmSource,
          utmMedium,
          utmCampaign,
          device: dev,
        });
      } catch {
        // fallback local
      }
    }
    if (localPage) {
      addLead(page.id, page.name, data, { utmSource, utmCampaign, device: dev });
    }
  };

  return (
    <div
      style={{
        fontFamily: `'${page.theme.fontFamily}', system-ui, sans-serif`,
        backgroundColor: page.theme.backgroundColor,
        color: page.theme.textColor,
      }}
      className="min-h-screen"
    >
      <ConversionWidgetsOverlay doc={page} onFormSubmit={handleFormSubmit} />

      {page.root.map((node) => (
        <BlockNodeRenderer
          key={node.id}
          node={node}
          viewport={viewport}
          theme={page.theme}
          isEditor={false}
          onFormSubmit={handleFormSubmit}
        />
      ))}

      {localPage && !customDomainHost && (
        <div data-ls-badge="true" className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-200 shadow-lg backdrop-blur">
          <span className="font-semibold text-indigo-300">
            LandingStudio{abContext.variant ? ` • Bản ${abContext.variant}` : ''}
          </span>
          <Link
            to={`/editor/${page.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 font-semibold text-white hover:bg-indigo-500"
          >
            <Pencil className="h-3 w-3" /> Chỉnh sửa
          </Link>
        </div>
      )}
    </div>
  );
};
