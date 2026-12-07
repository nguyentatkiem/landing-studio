import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, Loader2, Pencil, X } from 'lucide-react';
import {
  applyDynamicTextToPage,
  useWorkspaceStore,
  type FunnelDefinition,
  type FunnelStep,
  type PageDocument,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockNodeRenderer, ConversionWidgetsOverlay } from '@landing-studio/blocks';
import { AiChatbotOverlay } from '../components/AiChatbotOverlay';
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
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const variantQuery = searchParams.get('variant');
  const funnelQuery = searchParams.get('funnel');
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

  // Phase 12: Funnel 1-Click Upsell State
  const [upsellOpen, setUpsellOpen] = useState(false);
  const [upsellSeconds, setUpsellSeconds] = useState(300);
  const [upsellAccepted, setUpsellAccepted] = useState(false);
  const lastLeadPhoneRef = useRef<string>('');
  const maxScrollRef = useRef<number>(0);

  // Phase 20: Multi-Page Funnel Context & Auto-Redirect Banner
  const [funnelContext, setFunnelContext] = useState<{
    funnelId: string;
    funnelName: string;
    stepIndex: number;
    totalSteps: number;
    currentStep: FunnelStep;
    nextStep: FunnelStep | null;
  } | null>(null);
  const [funnelRedirecting, setFunnelRedirecting] = useState<{
    nextLabel: string;
    nextSlug: string;
    funnelId: string;
  } | null>(null);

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
        // Fallback to local workspace page
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, customDomainHost, variantQuery]);

  const rawPage = cloudPage ?? localPage;

  // Phase 12: Apply Dynamic Text Replacement (DTR) from Ads URL query params (?kw=...&city=...)
  const page = useMemo(
    () => (rawPage ? applyDynamicTextToPage(rawPage, location.search) : undefined),
    [rawPage, location.search]
  );

  const utmSource = searchParams.get('utm_source') || 'direct';
  const utmMedium = searchParams.get('utm_medium') || '';
  const utmCampaign = searchParams.get('utm_campaign') || '';

  useEffect(() => {
    if (!page) return;
    if (page.meta.title) document.title = page.meta.title;
    const cleanup = injectLiveTrackingAndSeo(page);
    return cleanup;
  }, [page]);

  // Countdown tick for Upsell Modal
  useEffect(() => {
    if (!upsellOpen || upsellAccepted) return;
    const timer = window.setInterval(() => {
      setUpsellSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [upsellOpen, upsellAccepted]);

  // Phase 20: Resolve Multi-Page Funnel context & track step view
  useEffect(() => {
    const targetSlug = cloudPage?.slug || localPage?.slug || slug;
    if (!targetSlug) return;
    let active = true;

    const resolveLocalFunnel = () => {
      try {
        const raw = localStorage.getItem('landing-studio-funnels-v1');
        if (!raw) return null;
        const list = JSON.parse(raw) as FunnelDefinition[];
        const candidates = funnelQuery
          ? list.filter((f) => f.id === funnelQuery && f.status === 'active')
          : list.filter((f) => f.status === 'active');
        for (const f of candidates) {
          const idx = f.steps.findIndex((s) => s.pageSlug === targetSlug);
          if (idx >= 0) {
            return {
              funnelId: f.id,
              funnelName: f.name,
              stepIndex: idx,
              totalSteps: f.steps.length,
              currentStep: f.steps[idx],
              nextStep: idx + 1 < f.steps.length ? f.steps[idx + 1] : null,
            };
          }
        }
      } catch {
        // ignore
      }
      return null;
    };

    saasApi
      .getPublicFunnelNext(targetSlug, funnelQuery)
      .then((res) => {
        if (!active) return;
        if (res.active && res.funnelId && res.currentStep) {
          setFunnelContext({
            funnelId: res.funnelId,
            funnelName: res.funnelName || 'Funnel',
            stepIndex: res.stepIndex || 0,
            totalSteps: res.totalSteps || 1,
            currentStep: res.currentStep,
            nextStep: res.nextStep || null,
          });
          saasApi
            .trackFunnelEvent(targetSlug, {
              funnelId: res.funnelId,
              stepId: res.currentStep.id,
              eventType: 'view',
            })
            .catch(() => {});
        } else {
          const localCtx = resolveLocalFunnel();
          if (localCtx) setFunnelContext(localCtx);
        }
      })
      .catch(() => {
        if (!active) return;
        const localCtx = resolveLocalFunnel();
        if (localCtx) setFunnelContext(localCtx);
      });

    return () => {
      active = false;
    };
  }, [cloudPage?.slug, localPage?.slug, slug, funnelQuery]);

  // Phase 8 & 14: Track real-time pageview, CTA click & Click Heatmap + Scroll Depth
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

    const onScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const depth = Math.min(100, Math.round((window.scrollY / docHeight) * 100));
      if (depth > maxScrollRef.current) maxScrollRef.current = depth;
    };

    let clickTracked = 0;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-ls-badge]')) return;

      const btn = target?.closest('a, button');
      if (btn) {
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

      // Record up to 8 heatmap points per visitor session
      if (clickTracked < 8) {
        clickTracked += 1;
        const xPct = Number(((e.clientX / Math.max(1, window.innerWidth)) * 100).toFixed(1));
        const totalH = Math.max(1, document.documentElement.scrollHeight);
        const yPct = Number((((e.clientY + window.scrollY) / totalH) * 100).toFixed(1));
        saasApi
          .trackHeatmapPoint(targetSlug, {
            xPct,
            yPct,
            scrollDepth: Math.max(maxScrollRef.current, Math.round(yPct)),
            device: dev,
          })
          .catch(() => {});
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onDocClick);
    };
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

  const funnel = page.settings?.funnel;

  const handleFormSubmit = async (data: Record<string, string>) => {
    trackLeadConversion();
    const dev = window.innerWidth <= 640 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
    const targetSlug = cloudPage?.slug || slug;

    const phoneFound = Object.entries(data).find(([k]) => /(phone|sdt|tel)/i.test(k))?.[1];
    if (phoneFound) lastLeadPhoneRef.current = phoneFound;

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

    // Phase 20: Multi-Page Funnel Auto-Transition to Next Step
    if (!data._isUpsell && funnelContext) {
      if (targetSlug) {
        saasApi
          .trackFunnelEvent(targetSlug, {
            funnelId: funnelContext.funnelId,
            stepId: funnelContext.currentStep.id,
            eventType: 'conversion',
          })
          .catch(() => {});
      }
      if (funnelContext.nextStep) {
        const next = funnelContext.nextStep;
        setFunnelRedirecting({
          nextLabel: next.label || next.pageName,
          nextSlug: next.pageSlug,
          funnelId: funnelContext.funnelId,
        });
        window.setTimeout(() => {
          setFunnelRedirecting(null);
          navigate(`/p/${next.pageSlug}?funnel=${encodeURIComponent(funnelContext.funnelId)}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 1800);
        return;
      }
    }

    // Phase 12: Multi-Step Funnel Upsell or Thank-You Redirect
    if (!data._isUpsell) {
      if (funnel?.upsellEnabled) {
        setUpsellSeconds(funnel.upsellCountdownSec || 300);
        setUpsellAccepted(false);
        setUpsellOpen(true);
      } else if (funnel?.thankYouRedirectUrl?.trim()) {
        const dest = funnel.thankYouRedirectUrl.trim();
        window.setTimeout(() => {
          window.location.href = dest;
        }, 900);
      }
    }
  };

  const handleAcceptUpsell = async () => {
    await handleFormSubmit({
      _isUpsell: 'true',
      phone: lastLeadPhoneRef.current || 'Khách vừa đặt đơn',
      upsellOffer: funnel?.upsellTitle || 'Ưu đãi Upsell 1-Click',
      upsellPrice: funnel?.upsellPrice || '',
    });
    setUpsellAccepted(true);
  };

  const mm = String(Math.floor(upsellSeconds / 60)).padStart(2, '0');
  const ss = String(upsellSeconds % 60).padStart(2, '0');

  return (
    <div
      data-ls-canvas="true"
      style={{
        fontFamily: `'${page.theme.fontFamily}', system-ui, sans-serif`,
        backgroundColor: page.theme.backgroundColor,
        color: page.theme.textColor,
      }}
      className="min-h-screen overflow-x-hidden"
    >
      <ConversionWidgetsOverlay doc={page} onFormSubmit={handleFormSubmit} />
      <AiChatbotOverlay doc={page} onLeadCaptured={handleFormSubmit} />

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

      {/* Phase 12: Post-Submit 1-Click Funnel Upsell Modal */}
      {upsellOpen && funnel && (
        <div
          data-ls-badge="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-400/50 bg-white text-slate-900 shadow-2xl">
            <button
              type="button"
              onClick={() => setUpsellOpen(false)}
              className="absolute top-3 right-3 rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-gradient-to-r from-rose-600 to-amber-500 px-5 py-3 text-center text-xs font-black text-white">
              <Flame className="mr-1 inline h-4 w-4" />
              ƯU ĐÃI ĐỘC QUYỀN CHỈ HIỆN 1 LẦN SAU KHI ĐẶT HÀNG • CÒN {mm}:{ss}
            </div>

            <div className="p-6 text-center">
              {upsellAccepted ? (
                <div className="py-6">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                  <h3 className="mt-3 text-xl font-black text-slate-900">
                    Đã Thêm Ưu Đãi Vào Đơn Hàng Của Bạn!
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Nhân viên sẽ gộp chung vào đơn vừa đặt và miễn phí vận chuyển cho bạn.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setUpsellOpen(false);
                      if (funnel.thankYouRedirectUrl?.trim()) {
                        window.location.href = funnel.thankYouRedirectUrl.trim();
                      }
                    }}
                    className="mt-5 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Hoàn tất
                  </button>
                </div>
              ) : (
                <>
                  {funnel.upsellImage && (
                    <img
                      src={funnel.upsellImage}
                      alt="Upsell"
                      className="mx-auto mb-4 h-44 w-full rounded-2xl object-cover"
                    />
                  )}
                  <h3 className="text-xl font-black text-slate-900">
                    {funnel.upsellTitle || 'Mua Thêm Gói VIP Giảm Ngay 50% Chỉ Hôm Nay!'}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {funnel.upsellSubtitle ||
                      'Đơn hàng chính của bạn đã được ghi nhận. Nâng cấp thêm combo này chỉ với 1 chạm — không cần nhập lại thông tin!'}
                  </p>
                  <div className="mt-4 flex items-baseline justify-center gap-3">
                    <span className="text-3xl font-black text-rose-600">
                      {funnel.upsellPrice || '199.000đ'}
                    </span>
                    {funnel.upsellOriginalPrice && (
                      <span className="text-sm text-slate-400 line-through">
                        {funnel.upsellOriginalPrice}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleAcceptUpsell}
                    style={{ backgroundColor: page.theme.primaryColor }}
                    className="mt-5 w-full rounded-2xl py-3.5 text-sm font-black text-white shadow-xl transition hover:opacity-95"
                  >
                    ⚡ {funnel.upsellCta || 'ĐỒNG Ý THÊM VÀO ĐƠN (1-CLICK)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUpsellOpen(false);
                      if (funnel.thankYouRedirectUrl?.trim()) {
                        window.location.href = funnel.thankYouRedirectUrl.trim();
                      }
                    }}
                    className="mt-3 text-xs font-semibold text-slate-400 underline hover:text-slate-600"
                  >
                    Không cảm ơn, tôi chỉ lấy đơn vừa đặt
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Phase 20: Multi-Page Funnel Step Transition Banner */}
      {funnelRedirecting && (
        <div
          data-ls-badge="true"
          className="fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-emerald-400/50 bg-slate-950/95 px-4 py-3.5 text-white shadow-2xl backdrop-blur"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <div className="text-xs font-black text-emerald-300">
                Đã ghi nhận thành công! Đang chuyển bước tiếp theo...
              </div>
              <div className="text-[11px] text-slate-300">
                Đi tới: <strong>{funnelRedirecting.nextLabel}</strong>
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 animate-pulse text-indigo-400" />
        </div>
      )}

      {localPage && !customDomainHost && (
        <div
          data-ls-badge="true"
          className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-200 shadow-lg backdrop-blur"
        >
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
