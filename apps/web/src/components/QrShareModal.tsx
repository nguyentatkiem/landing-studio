import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, QrCode, Share2, X } from 'lucide-react';
import type { PageDocument } from '@landing-studio/core';

interface QrShareModalProps {
  page: PageDocument | null;
  onClose: () => void;
}

export const QrShareModal: React.FC<QrShareModalProps> = ({ page, onClose }) => {
  const [utmSource, setUtmSource] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedClone, setCopiedClone] = useState(false);

  const shareUrl = useMemo(() => {
    if (!page) return '';
    const origin = window.location.origin;
    const base = `${origin}/p/${page.slug}`;
    const qs = new URLSearchParams();
    if (utmSource.trim()) qs.set('utm_source', utmSource.trim());
    if (utmCampaign.trim()) qs.set('utm_campaign', utmCampaign.trim());
    return qs.toString() ? `${base}?${qs.toString()}` : base;
  }, [page, utmSource, utmCampaign]);

  if (!page) return null;

  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(
    shareUrl
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-extrabold text-white">Chia Sẻ Link & Mã QR Chiến Dịch</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* QR Code Box */}
          <div className="flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <div className="overflow-hidden rounded-xl bg-white p-2 shadow-lg">
              <img src={qrImgUrl} alt="QR Code" className="h-44 w-44" />
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-white">
              <QrCode className="h-3.5 w-3.5 text-indigo-400" /> {page.name}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Quét bằng điện thoại để mở trực tiếp hoặc in lên standee / menu / tờ rơi
            </p>
          </div>

          {/* UTM Builder */}
          <div>
            <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Gắn UTM đo kênh quảng cáo (Tùy chọn)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                placeholder="utm_source (facebook, tiktok)"
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                placeholder="utm_campaign (sale-t12)"
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['facebook', 'tiktok', 'google', 'zalo'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setUtmSource(preset)}
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold capitalize transition ${
                    utmSource === preset
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          {/* URL Copy Row */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 p-1.5 pl-3">
            <span className="flex-1 truncate font-mono text-[11px] text-indigo-300">{shareUrl}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Đã copy' : 'Copy'}
            </button>
          </div>

          {/* Phase 16: Shareable Template Clone Link for Agencies */}
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3">
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-indigo-300 uppercase">
              Link chia sẻ mẫu cho khách / học viên nhân bản (1-Click Clone)
            </div>
            <div className="flex items-center gap-2">
              <span className="flex-1 truncate font-mono text-[11px] text-slate-200">
                {`${window.location.origin}/clone/${page.slug}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/clone/${page.slug}`);
                  setCopiedClone(true);
                  window.setTimeout(() => setCopiedClone(false), 1800);
                }}
                className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white"
              >
                {copiedClone ? 'Đã copy!' : 'Copy Clone Link'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <a
              href={shareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Mở trang Live
            </a>
            <a
              href={qrImgUrl}
              download={`qr-${page.slug}.png`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              Tải ảnh QR
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
