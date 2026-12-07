import React, { useState } from 'react';
import { Check, CheckCircle2, Eye, Gift, Play, Star, X } from 'lucide-react';
import type { BlockNode, ThemeConfig, ViewportMode } from '@landing-studio/core';
import { isDarkColor } from './styleUtils';

/* 1. BEFORE / AFTER IMAGE SLIDER */
export const BeforeAfterWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
}> = ({ node, css }) => {
  const [pos, setPos] = useState<number>(Number(node.props.initialPosition ?? 50));

  return (
    <div
      style={{ position: 'relative', overflow: 'hidden', userSelect: 'none', ...css }}
      className="group bg-slate-900"
    >
      {/* After Image (Full background) */}
      <img
        src={node.props.afterImage || ''}
        alt={node.props.afterLabel || 'Sau'}
        className="h-full w-full object-cover"
        draggable={false}
      />

      {/* Before Image (Clipped by slider position) */}
      <div
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        className="absolute inset-0"
      >
        <img
          src={node.props.beforeImage || ''}
          alt={node.props.beforeLabel || 'Trước'}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-extrabold text-white backdrop-blur">
        {node.props.beforeLabel || 'TRƯỚC'}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-extrabold text-white backdrop-blur">
        {node.props.afterLabel || 'SAU'}
      </span>

      {/* Divider Line & Handle */}
      <div
        style={{ left: `${pos}%` }}
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-white shadow-lg"
      >
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-black text-white shadow-xl">
          ↔
        </div>
      </div>

      {/* Smooth invisible range slider for mouse & touch */}
      <input
        type="range"
        min={5}
        max={95}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Kéo so sánh Trước và Sau"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
};

/* 2. LUCKY SPIN (VÒNG QUAY MAY MẮN) */
export const LuckySpinWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  isEditor: boolean;
  onFormSubmit?: (data: Record<string, string>) => void;
}> = ({ node, css, theme, isEditor, onFormSubmit }) => {
  const prizes: Array<{ label: string; color: string }> =
    Array.isArray(node.props.prizes) && node.props.prizes.length >= 2
      ? node.props.prizes
      : [
          { label: 'Giảm 50%', color: '#e11d48' },
          { label: 'Freeship', color: '#f59e0b' },
          { label: 'Voucher 200K', color: '#6366f1' },
          { label: 'Quà 300K', color: '#10b981' },
          { label: 'Giảm 30%', color: '#8b5cf6' },
          { label: 'Mua 1 Tặng 1', color: '#0ea5e9' },
        ];

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [claimed, setClaimed] = useState(false);

  const sliceAngle = 360 / prizes.length;

  const handleSpin = () => {
    if (spinning || isEditor) return;
    setSpinning(true);
    setWonPrize(null);
    setClaimed(false);

    const winIndex = Math.floor(Math.random() * prizes.length);
    // Pointer is at top (0 deg / 360 deg). Rotate so winIndex center lands at top.
    const centerOfSlice = winIndex * sliceAngle + sliceAngle / 2;
    const extraSpins = 360 * 5;
    const targetRotation = rotation + extraSpins + (360 - (rotation % 360)) + (360 - centerOfSlice);
    setRotation(targetRotation);

    window.setTimeout(() => {
      setSpinning(false);
      setWonPrize(prizes[winIndex].label);
    }, 4100);
  };

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    onFormSubmit?.({
      phone: phone.trim(),
      prizeWon: wonPrize || 'Voucher',
      source: 'Lucky Spin Wheel',
    });
    setClaimed(true);
  };

  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div style={css} className="flex flex-col items-center text-center text-white">
      {node.props.subtitle && (
        <p className="mb-5 text-sm text-white/85">{node.props.subtitle}</p>
      )}

      <div className="relative flex items-center justify-center">
        {/* Top Pointer */}
        <div className="absolute -top-3 left-1/2 z-20 -translate-x-1/2">
          <div className="h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-amber-400 drop-shadow-lg" />
        </div>

        {/* SVG Wheel */}
        <svg
          viewBox="0 0 320 320"
          className="h-64 w-64 drop-shadow-2xl sm:h-72 sm:w-72"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
          }}
        >
          <circle cx="160" cy="160" r="156" fill="#fbbf24" />
          {prizes.map((p, i) => {
            const startAngle = i * sliceAngle;
            const endAngle = startAngle + sliceAngle;
            const start = polarToCartesian(160, 160, 148, endAngle);
            const end = polarToCartesian(160, 160, 148, startAngle);
            const largeArc = sliceAngle > 180 ? 1 : 0;
            const d = `M 160 160 L ${start.x} ${start.y} A 148 148 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
            const midAngle = startAngle + sliceAngle / 2;
            const labelPos = polarToCartesian(160, 160, 96, midAngle);
            return (
              <g key={i}>
                <path d={d} fill={p.color} stroke="#ffffff" strokeWidth="2" />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="800"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                >
                  {p.label.slice(0, 14)}
                </text>
              </g>
            );
          })}
          <circle cx="160" cy="160" r="28" fill="#ffffff" stroke="#fbbf24" strokeWidth="4" />
        </svg>

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="absolute z-10 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-[10px] font-black text-amber-300 shadow-lg transition hover:scale-105 disabled:opacity-70"
        >
          {spinning ? '...' : 'QUAY'}
        </button>
      </div>

      {!wonPrize ? (
        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-400 px-8 py-3 text-sm font-extrabold text-slate-950 shadow-xl transition hover:bg-amber-300 disabled:opacity-60"
        >
          <Gift className="h-4 w-4" />
          {spinning ? 'Đang quay thưởng...' : node.props.buttonText || 'QUAY NGAY'}
        </button>
      ) : claimed ? (
        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-emerald-500/20 px-5 py-3 text-sm font-bold text-emerald-200 ring-1 ring-emerald-400/50">
          <CheckCircle2 className="h-5 w-5" /> Đã lưu mã thưởng "{wonPrize}" cho SĐT {phone}!
        </div>
      ) : (
        <form
          onSubmit={handleClaim}
          className="mt-6 w-full max-w-sm rounded-2xl bg-white p-4 text-slate-900 shadow-2xl"
        >
          <div className="text-xs font-bold uppercase text-rose-600">🎉 Chúc mừng bạn trúng thưởng!</div>
          <div className="mt-1 text-xl font-extrabold text-slate-900">{wonPrize}</div>
          <p className="mt-1 text-xs text-slate-500">Nhập SĐT để nhận mã ưu đãi ngay lập tức:</p>
          <div className="mt-3 flex gap-2">
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="rounded-lg px-4 py-2 text-xs font-bold text-white"
            >
              Nhận quà
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

/* 3. SHOPEE-STYLE REVIEW BOX */
export const ShopeeReviewsWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  viewport?: ViewportMode;
}> = ({ node, css, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const avg = Number(node.props.averageRating || 4.9);
  const total = Number(node.props.totalReviews || 1250);
  const reviews: Array<{
    author: string;
    rating: number;
    variant?: string;
    comment: string;
    date?: string;
    images?: string[];
  }> = Array.isArray(node.props.reviews) ? node.props.reviews : [];

  const bars = [
    { star: 5, pct: 91 },
    { star: 4, pct: 7 },
    { star: 3, pct: 2 },
    { star: 2, pct: 0 },
    { star: 1, pct: 0 },
  ];

  return (
    <div style={css} className="text-left text-slate-900">
      {/* Top Rating Summary */}
      <div
        className={`grid grid-cols-1 gap-5 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 sm:p-5 ${
          isMobile ? '' : 'sm:grid-cols-12 sm:items-center'
        }`}
      >
        <div className={isMobile ? 'text-center' : 'text-center sm:col-span-4'}>
          <div className="text-4xl font-black text-rose-600">
            {avg.toFixed(1)}
            <span className="text-lg font-bold text-slate-500"> / 5</span>
          </div>
          <div className="mt-1 flex justify-center gap-0.5 text-amber-400">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-4 w-4 fill-amber-400" />
            ))}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            ({total.toLocaleString('vi-VN')} đánh giá đã mua hàng)
          </div>
        </div>

        <div className={isMobile ? 'space-y-1.5' : 'space-y-1.5 sm:col-span-8'}>
          {bars.map((b) => (
            <div key={b.star} className="flex items-center gap-2 text-xs">
              <span className="w-8 font-bold text-slate-700">{b.star}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div style={{ width: `${b.pct}%` }} className="h-full rounded-full bg-amber-400" />
              </div>
              <span className="w-9 text-right text-slate-500">{b.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Review List */}
      <div className="mt-5 divide-y divide-slate-100">
        {reviews.map((rev, i) => (
          <div key={i} className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700 uppercase">
                  {(rev.author || 'K')[0]}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    {rev.author}
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      ✓ Đã mua hàng
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {rev.date} {rev.variant ? `• ${rev.variant}` : ''}
                  </div>
                </div>
              </div>
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: Math.min(5, rev.rating || 5) }).map((_, k) => (
                  <Star key={k} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
            {rev.images && rev.images.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {rev.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImg(imgUrl)}
                    className="overflow-hidden rounded-lg border border-slate-200 transition hover:opacity-85"
                  >
                    <img src={imgUrl} alt="" className="h-16 w-16 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Photo Lightbox */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
        >
          <img
            src={lightboxImg}
            alt="Review zoom"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

/* 4. VIDEO REELS 9:16 (TIKTOK / SHORTS) */
export const VideoReelsWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  viewport?: ViewportMode;
}> = ({ node, css, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const items: Array<{
    title: string;
    author: string;
    views: string;
    poster: string;
    videoUrl?: string;
  }> = Array.isArray(node.props.items) ? node.props.items : [];

  return (
    <div style={css} className="mx-auto w-full max-w-[880px]">
      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
        {items.map((item, idx) => (
          <div
            key={idx}
            onClick={() => item.videoUrl && setActiveVideo(item.videoUrl)}
            className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-slate-800 shadow-xl ring-1 ring-white/10 ${
              isMobile ? 'h-[300px]' : 'h-[360px]'
            }`}
          >
            <img
              src={item.poster}
              alt={item.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
            <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
              <Eye className="h-3 w-3 text-rose-400" /> {item.views}
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-2xl transition group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-slate-950" />
              </div>
            </div>
            <div className="absolute right-3 bottom-3 left-3 text-left text-white">
              <div className="text-xs font-bold text-amber-300">{item.author}</div>
              <div className="mt-0.5 text-sm font-extrabold leading-snug">{item.title}</div>
            </div>
          </div>
        ))}
      </div>

      {activeVideo && (
        <div
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative aspect-[9/16] h-[80vh] overflow-hidden rounded-2xl bg-black shadow-2xl"
          >
            {/\.(mp4|webm|ogg)/i.test(activeVideo) ? (
              <video src={activeVideo} controls autoPlay className="h-full w-full object-cover" />
            ) : (
              <iframe src={activeVideo} className="h-full w-full border-0" allowFullScreen />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* 5. COMPARISON TABLE */
export const ComparisonTableWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  viewport?: ViewportMode;
}> = ({ node, css, theme, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const dark = isDarkColor(theme.backgroundColor);
  const rows: Array<{ feature: string; us: boolean; them: boolean }> = Array.isArray(node.props.rows)
    ? node.props.rows
    : [];

  return (
    <div
      style={{
        ...css,
        backgroundColor: dark ? 'rgba(255,255,255,0.03)' : css.backgroundColor || '#ffffff',
        borderColor: dark ? 'rgba(255,255,255,0.12)' : css.borderColor || '#e2e8f0',
      }}
      className="mx-auto w-full max-w-4xl overflow-hidden shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className={`w-full text-left ${isMobile ? 'text-xs' : 'text-sm'}`}>
          <thead>
            <tr className={dark ? 'border-b border-white/10 bg-white/[0.04]' : 'border-b border-slate-200 bg-slate-50'}>
              <th className={`font-bold ${isMobile ? 'px-3 py-3' : 'px-5 py-3.5'} ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
                Tiêu chí so sánh
              </th>
              <th
                style={{ backgroundColor: `${theme.primaryColor}20`, color: dark ? '#ffffff' : theme.primaryColor }}
                className={`text-center font-extrabold ${isMobile ? 'px-2.5 py-3' : 'px-5 py-3.5'}`}
              >
                {node.props.usTitle || 'Sản phẩm của chúng tôi'}
              </th>
              <th className={`text-center font-bold ${isMobile ? 'px-2.5 py-3' : 'px-5 py-3.5'} ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                {node.props.themTitle || 'Thông thường'}
              </th>
            </tr>
          </thead>
          <tbody className={dark ? 'divide-y divide-white/10' : 'divide-y divide-slate-100'}>
            {rows.map((r, i) => (
              <tr key={i} className={dark ? 'bg-transparent' : 'bg-white'}>
                <td className={`font-medium ${isMobile ? 'px-3 py-2.5' : 'px-5 py-3'} ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
                  {r.feature}
                </td>
                <td style={{ backgroundColor: `${theme.primaryColor}10` }} className={`text-center ${isMobile ? 'px-2 py-2.5' : 'px-5 py-3'}`}>
                  {r.us ? (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
                      <X className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </td>
                <td className={`text-center ${isMobile ? 'px-2 py-2.5' : 'px-5 py-3'}`}>
                  {r.them ? (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
                      <X className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 6. TIMELINE / LỘ TRÌNH (Sleek 2x2 Grid on Desktop — Compact & Executive!) */
export const TimelineWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  viewport?: ViewportMode;
}> = ({ node, css, theme, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const dark = isDarkColor(theme.backgroundColor);
  const steps: Array<{ step: string; title: string; desc: string }> = Array.isArray(node.props.steps)
    ? node.props.steps
    : [];

  return (
    <div
      style={css}
      className={`grid gap-4 text-left ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}
    >
      {steps.map((s, idx) => (
        <div
          key={idx}
          className={`flex gap-4 rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 ${
            dark
              ? 'border-white/10 bg-white/[0.04] hover:border-white/20'
              : 'border-slate-200 bg-white shadow-xs hover:shadow-md'
          }`}
        >
          <div
            style={{ backgroundColor: theme.primaryColor }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black text-white shadow-md"
          >
            {s.step || `0${idx + 1}`}
          </div>
          <div className="min-w-0">
            <h4 className={`text-sm font-extrabold sm:text-base ${dark ? 'text-white' : 'text-slate-900'}`}>
              {s.title}
            </h4>
            <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
              {s.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

/* 7. SCARCITY PROGRESS BAR */
export const ProgressBarWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  theme?: ThemeConfig;
}> = ({ node, css, theme }) => {
  const dark = isDarkColor(css.backgroundColor) || isDarkColor(theme?.backgroundColor);
  const current = Math.max(0, Number(node.props.current || 43));
  const total = Math.max(1, Number(node.props.total || 50));
  const pct = Math.min(100, Math.round((current / total) * 100));

  return (
    <div
      style={{
        ...css,
        backgroundColor: dark ? 'rgba(255,255,255,0.05)' : css.backgroundColor || '#ffffff',
      }}
      className="mx-auto w-full max-w-3xl text-left"
    >
      <div
        className={`mb-2 flex items-center justify-between gap-2 text-xs font-bold sm:text-sm ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        <span>{node.props.label || `Đã bán ${current}/${total} suất ưu đãi`}</span>
        <span className="shrink-0 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-extrabold text-rose-500">
          {pct}%
        </span>
      </div>
      <div className={`h-3 w-full overflow-hidden rounded-full ${dark ? 'bg-white/10' : 'bg-rose-100'}`}>
        <div
          style={{
            width: `${pct}%`,
            backgroundColor: node.props.barColor || '#e11d48',
          }}
          className="h-full rounded-full transition-all duration-500"
        />
      </div>
    </div>
  );
};

/* 8. TAB SWITCHER */
export const TabsWidget: React.FC<{
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
}> = ({ node, css, theme }) => {
  const dark = isDarkColor(theme.backgroundColor);
  const tabs: Array<{ label: string; title: string; content: string }> = Array.isArray(node.props.tabs)
    ? node.props.tabs
    : [];
  const [active, setActive] = useState(0);
  const current = tabs[active] || tabs[0];

  return (
    <div
      style={{
        ...css,
        backgroundColor: dark ? 'rgba(255,255,255,0.04)' : css.backgroundColor || '#ffffff',
        borderColor: dark ? 'rgba(255,255,255,0.12)' : css.borderColor || '#e2e8f0',
      }}
      className="mx-auto w-full max-w-4xl text-left"
    >
      <div className={`flex flex-wrap gap-2 border-b pb-3 ${dark ? 'border-white/10' : 'border-slate-200'}`}>
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            style={active === i ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              active === i
                ? 'shadow-md'
                : dark
                ? 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {current && (
        <div className="pt-5">
          <h4 className={`text-base font-extrabold sm:text-lg ${dark ? 'text-white' : 'text-slate-900'}`}>
            {current.title}
          </h4>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            {current.content}
          </p>
        </div>
      )}
    </div>
  );
};
