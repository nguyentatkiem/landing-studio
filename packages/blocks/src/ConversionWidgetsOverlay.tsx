import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Phone, Send, X } from 'lucide-react';
import { resolvePageSettings, type PageDocument } from '@landing-studio/core';

interface ConversionWidgetsOverlayProps {
  doc: PageDocument;
  /** When true, positions overlays cleanly inside a preview container */
  previewMode?: boolean;
  onFormSubmit?: (data: Record<string, string>) => void;
}

export const ConversionWidgetsOverlay: React.FC<ConversionWidgetsOverlayProps> = ({
  doc,
  previewMode = false,
  onFormSubmit,
}) => {
  const settings = resolvePageSettings(doc);
  const { widgets } = settings;
  const customPopups = settings.popups ?? [];
  const { stickyBar, floatingCta, popup, socialProof } = widgets;

  const [stickyClosed, setStickyClosed] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [activeCustomPopupId, setActiveCustomPopupId] = useState<string | null>(null);
  const [customFormValues, setCustomFormValues] = useState<{ fullName: string; phone: string }>({
    fullName: '',
    phone: '',
  });
  const [customFormSent, setCustomFormSent] = useState(false);
  const [proofIndex, setProofIndex] = useState(0);
  const [proofVisible, setProofVisible] = useState(false);

  // Listen to Button Click Actions ("ls:open-popup")
  useEffect(() => {
    const handler = (ev: Event) => {
      const customEv = ev as CustomEvent<{ popupId?: string }>;
      if (customEv.detail?.popupId) {
        setActiveCustomPopupId(customEv.detail.popupId);
        setCustomFormSent(false);
      }
    };
    window.addEventListener('ls:open-popup', handler);
    return () => window.removeEventListener('ls:open-popup', handler);
  }, []);

  // Popup triggers (delay / exit-intent / scroll)
  useEffect(() => {
    if (!popup.enabled || popupDismissed) return;

    if (popup.trigger === 'delay') {
      const ms = Math.max(1, Number(popup.delaySeconds || 6)) * 1000;
      const t = window.setTimeout(() => setPopupOpen(true), ms);
      return () => window.clearTimeout(t);
    }

    if (popup.trigger === 'exit') {
      const onMouseLeave = (e: MouseEvent) => {
        if (e.clientY <= 12) {
          setPopupOpen(true);
        }
      };
      document.addEventListener('mouseleave', onMouseLeave);
      return () => document.removeEventListener('mouseleave', onMouseLeave);
    }

    if (popup.trigger === 'scroll') {
      const onScroll = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight > 0 && window.scrollY / docHeight >= 0.45) {
          setPopupOpen(true);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }
  }, [popup.enabled, popup.trigger, popup.delaySeconds, popupDismissed]);

  // Social Proof cycling toast
  useEffect(() => {
    if (!socialProof.enabled || !socialProof.items || socialProof.items.length === 0) {
      setProofVisible(false);
      return;
    }

    const intervalMs = Math.max(4, Number(socialProof.intervalSeconds || 8)) * 1000;
    const initialTimer = window.setTimeout(() => setProofVisible(true), 2500);
    const cycleTimer = window.setInterval(() => {
      setProofVisible(false);
      window.setTimeout(() => {
        setProofIndex((prev) => (prev + 1) % socialProof.items.length);
        setProofVisible(true);
      }, 600);
    }, intervalMs);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(cycleTimer);
    };
  }, [socialProof.enabled, socialProof.intervalSeconds, socialProof.items]);

  const posClass = previewMode ? 'sticky' : 'fixed';
  const currentProof = socialProof.items?.[proofIndex];

  return (
    <>
      {/* 1. Sticky Bar */}
      {stickyBar.enabled && !stickyClosed && (
        <div
          style={{
            backgroundColor: stickyBar.backgroundColor || '#4f46e5',
            color: stickyBar.textColor || '#ffffff',
          }}
          className={`${posClass} ${
            stickyBar.position === 'bottom' ? 'bottom-0' : 'top-0'
          } left-0 right-0 z-40 flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 text-center text-xs font-semibold shadow-md sm:text-sm`}
        >
          <span>{stickyBar.text}</span>
          {stickyBar.buttonLabel && (
            <a
              href={stickyBar.buttonHref || '#register'}
              className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-slate-900 shadow-xs transition hover:opacity-90"
            >
              {stickyBar.buttonLabel}
            </a>
          )}
          <button
            type="button"
            aria-label="Đóng thanh thông báo"
            onClick={() => setStickyClosed(true)}
            className="absolute right-3 rounded p-1 opacity-75 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2. Floating CTA (Phone / Zalo / Messenger) */}
      {floatingCta.enabled && (floatingCta.phone || floatingCta.zalo || floatingCta.messenger) && (
        <div
          className={`fixed bottom-20 z-40 flex flex-col gap-2.5 ${
            floatingCta.position === 'left' ? 'left-4' : 'right-4'
          }`}
        >
          {floatingCta.phone && (
            <a
              href={`tel:${floatingCta.phone.replace(/\s+/g, '')}`}
              title={`Gọi ngay ${floatingCta.phone}`}
              className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 transition hover:scale-105"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-30" />
              <Phone className="relative h-5 w-5" />
            </a>
          )}

          {floatingCta.zalo && (
            <a
              href={
                floatingCta.zalo.startsWith('http')
                  ? floatingCta.zalo
                  : `https://zalo.me/${floatingCta.zalo.replace(/\s+/g, '')}`
              }
              target="_blank"
              rel="noreferrer"
              title="Chat Zalo ngay"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white shadow-lg shadow-blue-600/40 transition hover:scale-105"
            >
              Zalo
            </a>
          )}

          {floatingCta.messenger && (
            <a
              href={floatingCta.messenger}
              target="_blank"
              rel="noreferrer"
              title="Chat Messenger"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/35 transition hover:scale-105"
            >
              <MessageCircle className="h-5 w-5" />
            </a>
          )}
        </div>
      )}

      {/* 3. Social Proof Notification Toast */}
      {socialProof.enabled && proofVisible && currentProof && (
        <div
          className={`fixed bottom-5 z-40 flex max-w-xs items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 pr-8 text-left shadow-xl backdrop-blur transition-all ${
            floatingCta.position === 'left' ? 'right-4' : 'left-4'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 text-xs">
            <div className="truncate font-bold text-slate-900">
              {currentProof.name}{' '}
              <span className="font-normal text-slate-500">({currentProof.location})</span>
            </div>
            <div className="truncate text-slate-700">{currentProof.action}</div>
            <div className="mt-0.5 text-[10px] font-medium text-emerald-600">
              {currentProof.timeAgo}
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => setProofVisible(false)}
            className="absolute top-2 right-2 rounded p-0.5 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4. Conversion Popup Modal */}
      {popup.enabled && popupOpen && !popupDismissed && (
        <div
          onClick={() => {
            setPopupOpen(false);
            setPopupDismissed(true);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
          >
            <button
              type="button"
              aria-label="Đóng popup"
              onClick={() => {
                setPopupOpen(false);
                setPopupDismissed(true);
              }}
              className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/60 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>

            {popup.imageUrl && (
              <img
                src={popup.imageUrl}
                alt={popup.title}
                className="h-44 w-full object-cover"
              />
            )}

            <div className="p-6">
              {popup.badgeText && (
                <span
                  style={{
                    backgroundColor: `${doc.theme.primaryColor}18`,
                    color: doc.theme.primaryColor,
                  }}
                  className="inline-block rounded-full px-3 py-1 text-xs font-bold"
                >
                  {popup.badgeText}
                </span>
              )}
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">{popup.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{popup.description}</p>
              <a
                href={popup.ctaHref || '#register'}
                onClick={() => {
                  setPopupOpen(false);
                  setPopupDismissed(true);
                }}
                style={{ backgroundColor: doc.theme.primaryColor }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
              >
                <Send className="h-4 w-4" /> {popup.ctaLabel || 'Nhận ưu đãi ngay'}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 5. Multi-Popup Triggered by Button Click Action */}
      {(() => {
        const activeCustom = activeCustomPopupId
          ? customPopups.find((p) => p.id === activeCustomPopupId)
          : null;
        if (!activeCustom) return null;
        return (
          <div
            onClick={() => setActiveCustomPopupId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
            >
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setActiveCustomPopupId(null)}
                className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/60 text-white hover:bg-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
              {activeCustom.imageUrl && (
                <img src={activeCustom.imageUrl} alt={activeCustom.title} className="h-40 w-full object-cover" />
              )}
              <div className="p-6">
                {activeCustom.badgeText && (
                  <span
                    style={{
                      backgroundColor: `${doc.theme.primaryColor}18`,
                      color: doc.theme.primaryColor,
                    }}
                    className="inline-block rounded-full px-3 py-1 text-xs font-bold"
                  >
                    {activeCustom.badgeText}
                  </span>
                )}
                <h3 className="mt-3 text-xl font-extrabold text-slate-900">{activeCustom.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{activeCustom.description}</p>

                {activeCustom.includeForm ? (
                  customFormSent ? (
                    <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
                      ✓ {activeCustom.successMessage || 'Đăng ký thành công!'}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onFormSubmit?.({
                          fullName: customFormValues.fullName,
                          phone: customFormValues.phone,
                          popupSource: activeCustom.name,
                        });
                        setCustomFormSent(true);
                        setCustomFormValues({ fullName: '', phone: '' });
                      }}
                      className="mt-4 space-y-2.5 text-left"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Họ và tên của bạn"
                        value={customFormValues.fullName}
                        onChange={(e) =>
                          setCustomFormValues((v) => ({ ...v, fullName: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Số điện thoại (Zalo)"
                        value={customFormValues.phone}
                        onChange={(e) =>
                          setCustomFormValues((v) => ({ ...v, phone: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        style={{ backgroundColor: doc.theme.primaryColor }}
                        className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg hover:opacity-95"
                      >
                        {activeCustom.submitText || 'Gửi thông tin ngay'}
                      </button>
                    </form>
                  )
                ) : (
                  <a
                    href={activeCustom.ctaHref || '#register'}
                    onClick={() => setActiveCustomPopupId(null)}
                    style={{ backgroundColor: doc.theme.primaryColor }}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-xl py-3 text-sm font-bold text-white"
                  >
                    {activeCustom.ctaLabel || 'Tiếp tục'}
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
