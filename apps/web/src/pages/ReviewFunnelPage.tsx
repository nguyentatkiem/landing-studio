import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Loader2, ShieldCheck, Star } from 'lucide-react';
import { DEFAULT_REPUTATION_SETTINGS, type ReputationSettings } from '@landing-studio/core';
import { saasApi } from '../lib/api';

export const ReviewFunnelPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [settings, setSettings] = useState<ReputationSettings>(DEFAULT_REPUTATION_SETTINGS);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    routedTo: 'google' | 'facebook' | 'internal_feedback';
    redirectUrl?: string;
    thankYouMessage: string;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    saasApi
      .getPublicReviewSettings(userId)
      .then((res) => setSettings(res.settings))
      .catch(() => {});
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    setSubmitting(true);
    try {
      const res = await saasApi.submitPublicReview(userId || 'demo', {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        rating,
        comment: comment.trim(),
      });
      setResult(res);
    } catch {
      setResult({
        routedTo: rating >= settings.minPublicRating ? 'google' : 'internal_feedback',
        redirectUrl: rating >= settings.minPublicRating ? settings.googleReviewUrl : undefined,
        thankYouMessage: settings.thankYouMessage,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 p-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/95 p-7 shadow-2xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-black text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" /> ĐÁNH GIÁ TRẢI NGHIỆM KHÁCH HÀNG
          </span>
          <h1 className="mt-3 text-xl font-black text-white">{settings.brandName}</h1>
          <p className="mt-1 text-xs text-slate-400">
            Cảm ơn bạn đã tin tưởng sử dụng dịch vụ! Hãy chọn số sao đánh giá trải nghiệm vừa rồi của bạn nhé.
          </p>
        </div>

        {result ? (
          <div className="mt-6 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h2 className="text-lg font-black text-white">Cảm ơn {customerName}!</h2>
            <p className="text-xs leading-relaxed text-slate-300">{result.thankYouMessage}</p>
            {result.routedTo !== 'internal_feedback' && result.redirectUrl && (
              <a
                href={result.redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-110"
              >
                ⭐ Chia sẻ đánh giá 5★ lên Google / Facebook <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Interactive 5-Star Picker */}
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="transition hover:scale-110"
                  >
                    <Star
                      className={`h-10 w-10 ${
                        active ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="text-center text-xs font-bold text-amber-300">
              {rating === 5
                ? 'Tuyệt vời — Rất hài lòng! (5/5★)'
                : rating === 4
                ? 'Tốt — Hài lòng! (4/5★)'
                : 'Cảm ơn góp ý chân thành — Quản lý sẽ lắng nghe trực tiếp!'}
            </div>

            <input
              required
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Họ và tên của bạn *"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Số điện thoại (tùy chọn — để nhận quà tri ân)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                rating >= settings.minPublicRating
                  ? 'Bạn thích điều gì nhất trong trải nghiệm vừa rồi?'
                  : 'Hãy chia sẻ điều bạn chưa hài lòng để Quản lý khắc phục ngay cho bạn...'
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3 text-sm font-black text-white shadow-lg hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Gửi Đánh Giá Ngay
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
