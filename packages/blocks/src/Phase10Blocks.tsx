import React, { useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Gift,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import type { BlockNode, ThemeConfig } from '@landing-studio/core';

interface Phase10WidgetProps {
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  isEditor: boolean;
  onFormSubmit?: (data: Record<string, string>) => void;
}

function formatVnd(n: number): string {
  return `${Math.max(0, Math.round(n)).toLocaleString('vi-VN')}đ`;
}

export const ProductShowcaseWidget: React.FC<Phase10WidgetProps> = ({
  node,
  css,
  theme,
  isEditor,
  onFormSubmit,
}) => {
  const images: string[] = Array.isArray(node.props.images) && node.props.images.length > 0
    ? node.props.images
    : ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80'];
  const variants: Array<{ name: string; price: number; originalPrice?: number; tag?: string }> =
    Array.isArray(node.props.variants) && node.props.variants.length > 0
      ? node.props.variants
      : [{ name: 'Bản tiêu chuẩn', price: 490000, originalPrice: 690000, tag: 'Giảm 29%' }];

  const [imgIdx, setImgIdx] = useState(0);
  const [varIdx, setVarIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [phone, setPhone] = useState('');
  const [ordered, setOrdered] = useState(false);

  const selected = variants[varIdx] || variants[0];
  const total = selected.price * qty;
  const origTotal = (selected.originalPrice || selected.price) * qty;
  const discountPct =
    origTotal > total ? Math.round(((origTotal - total) / origTotal) * 100) : 0;

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    onFormSubmit?.({
      product: String(node.props.title || 'Sản phẩm'),
      variant: selected.name,
      quantity: String(qty),
      total: formatVnd(total),
      phone: phone || 'Chưa nhập',
    });
    setOrdered(true);
  };

  return (
    <div style={css} className="grid grid-cols-1 gap-7 md:grid-cols-12">
      {/* Gallery Left */}
      <div className="md:col-span-6">
        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={images[imgIdx] || images[0]}
            alt={node.props.title || 'Sản phẩm'}
            className="h-80 w-full object-cover sm:h-96"
          />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2.5">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setImgIdx(i)}
                className={`overflow-hidden rounded-xl border-2 transition ${
                  i === imgIdx ? 'border-indigo-600 ring-2 ring-indigo-500/30' : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={src} alt={`Ảnh ${i + 1}`} className="h-16 w-16 object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Panel Right */}
      <div className="flex flex-col justify-between text-left md:col-span-6">
        <div>
          {node.props.badge && (
            <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-600">
              {node.props.badge}
            </span>
          )}
          <h3 className="mt-3 text-2xl font-black text-slate-900">
            {node.props.title || 'Sản phẩm nổi bật'}
          </h3>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-bold text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-400" /> {node.props.rating || 4.9}
            </span>
            <span>•</span>
            <span>Đã bán {Number(node.props.soldCount || 3840).toLocaleString('vi-VN')}+</span>
          </div>

          {/* Price */}
          <div className="mt-4 flex flex-wrap items-baseline gap-3 rounded-2xl bg-slate-50 p-4">
            <span style={{ color: theme.primaryColor }} className="text-3xl font-black">
              {formatVnd(total)}
            </span>
            {origTotal > total && (
              <>
                <span className="text-sm text-slate-400 line-through">{formatVnd(origTotal)}</span>
                <span className="rounded-md bg-rose-600 px-2 py-0.5 text-xs font-extrabold text-white">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          {/* Variant Selector */}
          <div className="mt-4">
            <div className="mb-2 text-xs font-bold text-slate-700">Chọn phân loại / Combo:</div>
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => setVarIdx(idx)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    idx === varIdx
                      ? 'border-indigo-600 bg-indigo-50/70 font-bold text-slate-900 ring-1 ring-indigo-500'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div>{v.name}</div>
                    {v.tag && <span className="text-[10px] font-bold text-rose-600">{v.tag}</span>}
                  </div>
                  <span className="font-extrabold text-slate-900">{formatVnd(v.price)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700">Số lượng:</span>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2 text-slate-600 hover:text-slate-900"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-9 text-center text-xs font-extrabold text-slate-900">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="p-2 text-slate-600 hover:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Order Form */}
        {ordered ? (
          <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center text-xs font-bold text-emerald-700">
            🎉 Đặt hàng thành công ({selected.name} × {qty} — {formatVnd(total)})! Shop sẽ gọi xác nhận ngay.
          </div>
        ) : (
          <form onSubmit={handleOrder} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="tel"
              required={!isEditor}
              disabled={isEditor}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nhập SĐT nhận ưu đãi..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:opacity-95"
            >
              <ShoppingBag className="h-4 w-4" />
              {node.props.ctaText || 'Đặt mua nhanh'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PricingToggleWidget: React.FC<Phase10WidgetProps> = ({ node, css, theme }) => {
  const [yearly, setYearly] = useState(true);
  const plans: Array<{
    name: string;
    monthlyPrice: string;
    yearlyPrice: string;
    desc: string;
    features: string[];
    cta: string;
    featured?: boolean;
  }> = Array.isArray(node.props.plans) ? node.props.plans : [];

  return (
    <div style={css}>
      <div className="mb-8 flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              !yearly ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            Thanh toán Tháng
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              yearly ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            Thanh toán Năm
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white">
              {node.props.yearlyDiscountLabel || '-30%'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            style={plan.featured ? { borderColor: theme.primaryColor } : undefined}
            className={`relative flex flex-col justify-between rounded-2xl border p-6 text-left ${
              plan.featured
                ? 'bg-slate-950 text-white shadow-2xl ring-2 ring-indigo-500/30'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            {plan.featured && (
              <span
                style={{ backgroundColor: theme.primaryColor }}
                className="absolute -top-3 right-5 rounded-full px-3 py-0.5 text-[10px] font-black text-white uppercase"
              >
                Phổ biến nhất
              </span>
            )}
            <div>
              <h4 className="text-lg font-extrabold">{plan.name}</h4>
              <p className={`mt-1 text-xs ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}>
                {plan.desc}
              </p>
              <div className="mt-4 text-3xl font-black">
                {yearly ? plan.yearlyPrice : plan.monthlyPrice}
                <span className="text-xs font-medium opacity-70"> /tháng</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="#register"
              style={plan.featured ? { backgroundColor: theme.primaryColor } : undefined}
              className={`mt-6 block rounded-xl py-2.5 text-center text-xs font-extrabold transition ${
                plan.featured
                  ? 'text-white hover:opacity-95'
                  : 'border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100'
              }`}
            >
              {plan.cta || 'Đăng ký ngay'}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export const OrderBumpWidget: React.FC<Phase10WidgetProps> = ({
  node,
  css,
  theme,
  isEditor,
  onFormSubmit,
}) => {
  const basePrice = Number(node.props.basePrice || 590000);
  const addons: Array<{ id: string; title: string; price: number; originalPrice?: number; badge?: string }> =
    Array.isArray(node.props.addons) ? node.props.addons : [];

  const [selectedIds, setSelectedIds] = useState<string[]>(addons[0] ? [addons[0].id] : []);
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState(false);

  const toggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addonSum = addons
    .filter((a) => selectedIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const grandTotal = basePrice + addonSum;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    const chosenNames = addons.filter((a) => selectedIds.includes(a.id)).map((a) => a.title);
    onFormSubmit?.({
      baseProduct: String(node.props.baseProductName || 'Sản phẩm chính'),
      addons: chosenNames.join(', ') || 'Không mua kèm',
      totalPrice: formatVnd(grandTotal),
      phone,
    });
    setDone(true);
  };

  return (
    <div style={css} className="text-left">
      <div className="flex items-center gap-2 text-sm font-black text-amber-900">
        <Gift className="h-5 w-5 text-amber-600" />
        <span>{node.props.heading || 'Ưu Đãi Mua Kèm Hôm Nay'}</span>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-white/80 px-4 py-3 text-xs font-bold text-slate-800">
        <span>✓ {node.props.baseProductName || 'Sản phẩm chính'}</span>
        <span>{formatVnd(basePrice)}</span>
      </div>

      <div className="mt-3 space-y-2">
        {addons.map((a) => {
          const checked = selectedIds.includes(a.id);
          return (
            <label
              key={a.id}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-xs transition ${
                checked
                  ? 'border-amber-500 bg-white shadow-sm'
                  : 'border-amber-200 bg-white/60 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(a.id)}
                  className="h-4 w-4 accent-amber-600"
                />
                <div>
                  <span className="font-bold text-slate-900">{a.title}</span>
                  {a.badge && (
                    <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                      {a.badge}
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-extrabold text-amber-700">+{formatVnd(a.price)}</div>
                {a.originalPrice && (
                  <div className="text-[10px] text-slate-400 line-through">{formatVnd(a.originalPrice)}</div>
                )}
              </div>
            </label>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-amber-200 pt-3 text-sm font-black text-slate-900">
        <span>Tổng thanh toán ưu đãi:</span>
        <span style={{ color: theme.primaryColor }} className="text-xl">
          {formatVnd(grandTotal)}
        </span>
      </div>

      {done ? (
        <div className="mt-4 rounded-xl bg-emerald-100 p-3 text-center text-xs font-bold text-emerald-800">
          ✓ Đã ghi nhận đơn hàng ({formatVnd(grandTotal)}). Chuyên viên sẽ gọi xác nhận ngay!
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="tel"
            required={!isEditor}
            disabled={isEditor}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại đặt combo..."
            className="flex-1 rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            style={{ backgroundColor: theme.primaryColor }}
            className="rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:opacity-95"
          >
            {node.props.submitText || 'Xác nhận đặt đơn'}
          </button>
        </form>
      )}
    </div>
  );
};

export const GoogleMapWidget: React.FC<Phase10WidgetProps> = ({ node, css, theme, isEditor }) => {
  const address = String(node.props.address || 'Quận 1, TP. Hồ Chí Minh');
  const embedUrl = String(
    node.props.embedUrl ||
      `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
  );
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <div style={css} className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="flex flex-col justify-center space-y-3 text-left md:col-span-5">
        <h4 className="text-xl font-black text-slate-900">{node.props.title || 'Địa Chỉ Showroom'}</h4>
        <div className="flex items-start gap-2.5 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{address}</span>
        </div>
        {node.props.hours && (
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <Clock className="h-4 w-4 shrink-0 text-indigo-500" />
            <span>{node.props.hours}</span>
          </div>
        )}
        {node.props.hotline && (
          <div className="flex items-center gap-2.5 text-xs font-bold text-slate-900">
            <Phone className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>Hotline: {node.props.hotline}</span>
          </div>
        )}
        <div className="pt-2">
          <a
            href={mapsLink}
            target="_blank"
            rel="noreferrer"
            style={{ backgroundColor: theme.primaryColor }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Mở chỉ đường Google Maps
          </a>
        </div>
      </div>

      <div className="relative h-72 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 md:col-span-7">
        <iframe
          src={embedUrl}
          title={node.props.title || 'Bản đồ'}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        {isEditor && <div className="absolute inset-0 bg-transparent" />}
      </div>
    </div>
  );
};

export const MarqueeTickerWidget: React.FC<Phase10WidgetProps> = ({ node, css }) => {
  const items: string[] = Array.isArray(node.props.items) && node.props.items.length > 0
    ? node.props.items
    : ['⚡ ƯU ĐÃI GIẢM 50% HÔM NAY', '🚚 FREESHIP TOÀN QUỐC', '🛡️ BẢO HÀNH CHÍNH HÃNG'];
  const doubled = [...items, ...items];

  return (
    <div style={css} className="overflow-hidden whitespace-nowrap">
      <div className="ls-marquee-track inline-flex items-center gap-10 text-xs font-extrabold tracking-wide uppercase">
        {doubled.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-3">
            <span>{text}</span>
            <span className="opacity-40">•</span>
          </span>
        ))}
      </div>
    </div>
  );
};
