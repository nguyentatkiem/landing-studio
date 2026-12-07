import React, { useState } from 'react';
import {
  Calendar,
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
import {
  buildVietQrUrl,
  isValidVnPhone,
  VN_LOCATIONS,
  type BlockNode,
  type ThemeConfig,
  type ViewportMode,
} from '@landing-studio/core';
import { isDarkColor } from './styleUtils';

interface Phase10WidgetProps {
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  viewport?: ViewportMode;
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
  viewport = 'desktop',
  isEditor,
  onFormSubmit,
}) => {
  const isMobile = viewport === 'mobile';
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
    <div style={css} className={`grid grid-cols-1 gap-6 ${isMobile ? '' : 'md:grid-cols-12'}`}>
      {/* Gallery Left */}
      <div className={isMobile ? '' : 'md:col-span-6'}>
        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={images[imgIdx] || images[0]}
            alt={node.props.title || 'Sản phẩm'}
            className={`w-full object-cover ${isMobile ? 'h-56' : 'h-72 sm:h-80'}`}
          />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2.5">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setImgIdx(i)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  i === imgIdx ? 'border-indigo-600 ring-2 ring-indigo-500/30' : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={src} alt={`Ảnh ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Panel Right */}
      <div className={`flex flex-col justify-between text-left ${isMobile ? '' : 'md:col-span-6'}`}>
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
          <form onSubmit={handleOrder} className={`mt-5 flex flex-col gap-2.5 ${isMobile ? '' : 'sm:flex-row'}`}>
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

export const PricingToggleWidget: React.FC<Phase10WidgetProps> = ({ node, css, theme, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const dark = isDarkColor(theme.backgroundColor);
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
      <div className="mb-7 flex justify-center">
        <div
          className={`inline-flex items-center gap-1 rounded-2xl border p-1 ${
            dark ? 'border-white/15 bg-white/[0.06]' : 'border-slate-200 bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              !yearly
                ? dark
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'bg-white text-slate-900 shadow-sm'
                : dark
                ? 'text-slate-300'
                : 'text-slate-500'
            }`}
          >
            Thanh toán Tháng
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              yearly
                ? dark
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'bg-white text-slate-900 shadow-sm'
                : dark
                ? 'text-slate-300'
                : 'text-slate-500'
            }`}
          >
            Thanh toán Năm
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white">
              {node.props.yearlyDiscountLabel || '-30%'}
            </span>
          </button>
        </div>
      </div>

      <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
        {plans.map((plan) => (
          <div
            key={plan.name}
            style={plan.featured ? { borderColor: theme.primaryColor } : undefined}
            className={`relative flex flex-col justify-between rounded-2xl border p-6 text-left transition duration-200 hover:-translate-y-0.5 ${
              plan.featured
                ? 'bg-slate-950 text-white shadow-2xl ring-2 ring-indigo-500/30'
                : dark
                ? 'border-white/12 bg-white/[0.04] text-slate-100'
                : 'border-slate-200 bg-white text-slate-900 shadow-xs'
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
              <p className={`mt-1 text-xs ${plan.featured || dark ? 'text-slate-400' : 'text-slate-500'}`}>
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
                  : dark
                  ? 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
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
  viewport = 'desktop',
  isEditor,
  onFormSubmit,
}) => {
  const isMobile = viewport === 'mobile';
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
        <form onSubmit={handleSubmit} className={`mt-4 flex flex-col gap-2 ${isMobile ? '' : 'sm:flex-row'}`}>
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

export const GoogleMapWidget: React.FC<Phase10WidgetProps> = ({ node, css, theme, viewport = 'desktop', isEditor }) => {
  const isMobile = viewport === 'mobile';
  const dark = isDarkColor(theme.backgroundColor);
  const address = String(node.props.address || 'Quận 1, TP. Hồ Chí Minh');
  const embedUrl = String(
    node.props.embedUrl ||
      `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
  );
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <div
      style={{
        ...css,
        backgroundColor: dark ? 'rgba(255,255,255,0.04)' : css.backgroundColor || '#ffffff',
        borderColor: dark ? 'rgba(255,255,255,0.12)' : css.borderColor || '#e2e8f0',
      }}
      className={`grid grid-cols-1 gap-6 ${isMobile ? '' : 'md:grid-cols-12'}`}
    >
      <div className={`flex flex-col justify-center space-y-3 text-left ${isMobile ? '' : 'md:col-span-5'}`}>
        <h4 className={`text-lg font-black sm:text-xl ${dark ? 'text-white' : 'text-slate-900'}`}>
          {node.props.title || 'Địa Chỉ Showroom'}
        </h4>
        <div className={`flex items-start gap-2.5 text-xs ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{address}</span>
        </div>
        {node.props.hours && (
          <div className={`flex items-center gap-2.5 text-xs ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            <Clock className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>{node.props.hours}</span>
          </div>
        )}
        {node.props.hotline && (
          <div className={`flex items-center gap-2.5 text-xs font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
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

      <div
        className={`relative overflow-hidden rounded-2xl border bg-slate-100 ${
          isMobile ? 'h-56' : 'h-68 md:col-span-7'
        } ${dark ? 'border-white/15' : 'border-slate-200'}`}
      >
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
    <div style={css} className="w-full max-w-full overflow-hidden whitespace-nowrap">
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

export const VnCheckoutWidget: React.FC<Phase10WidgetProps> = ({
  node,
  css,
  theme,
  viewport = 'desktop',
  isEditor,
  onFormSubmit,
}) => {
  const isMobile = viewport === 'mobile';
  const products: Array<{ name: string; price: number; originalPrice?: number }> =
    Array.isArray(node.props.products) && node.props.products.length > 0
      ? node.props.products
      : [{ name: 'Combo Tiêu Chuẩn', price: 390000, originalPrice: 550000 }];

  const freeShipThreshold = Number(node.props.freeShipThreshold ?? 500000);
  const baseShippingFee = Number(node.props.shippingFee ?? 30000);

  const [prodIdx, setProdIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [provinceIdx, setProvinceIdx] = useState(0);
  const [district, setDistrict] = useState(() => Object.keys(VN_LOCATIONS[0].districts)[0]);
  const [ward, setWard] = useState(() => Object.values(VN_LOCATIONS[0].districts)[0][0]);
  const [street, setStreet] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'vietqr'>('cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountVnd: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{ code: string; total: number } | null>(null);

  const currentProvince = VN_LOCATIONS[provinceIdx] || VN_LOCATIONS[0];
  const districtNames = Object.keys(currentProvince.districts);
  const wardList = currentProvince.districts[district] || Object.values(currentProvince.districts)[0] || [];

  const selectedProduct = products[prodIdx] || products[0];
  const subtotal = selectedProduct.price * qty;
  const discountVnd = appliedCoupon ? Math.min(subtotal, appliedCoupon.discountVnd) : 0;
  const shippingFee = subtotal >= freeShipThreshold ? 0 : baseShippingFee;
  const grandTotal = Math.max(0, subtotal - discountVnd + shippingFee);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code || isEditor) return;
    setCheckingCoupon(true);
    setCouponMsg(null);
    try {
      const resp = await fetch('/api/public/coupons/validate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, subtotalVnd: subtotal }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        valid?: boolean;
        discountVnd?: number;
        reason?: string;
      };
      if (data.valid && Number(data.discountVnd || 0) > 0) {
        setAppliedCoupon({ code, discountVnd: Number(data.discountVnd) });
        setCouponMsg(`✅ Đã áp dụng mã ${code}: Giảm ${formatVnd(Number(data.discountVnd))}!`);
      } else {
        setAppliedCoupon(null);
        setCouponMsg(`⚠️ ${data.reason || 'Mã giảm giá không hợp lệ'}`);
      }
    } catch {
      setCouponMsg('⚠️ Không thể kiểm tra mã giảm giá lúc này.');
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleProvinceChange = (nextIdx: number) => {
    setProvinceIdx(nextIdx);
    const prov = VN_LOCATIONS[nextIdx] || VN_LOCATIONS[0];
    const firstDist = Object.keys(prov.districts)[0];
    setDistrict(firstDist);
    setWard(prov.districts[firstDist][0] || '');
  };

  const handleDistrictChange = (nextDist: string) => {
    setDistrict(nextDist);
    setWard((currentProvince.districts[nextDist] || [])[0] || '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    setError(null);
    if (!isValidVnPhone(phone)) {
      setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số bắt đầu bằng 03/05/07/08/09).');
      return;
    }
    const orderCode = `DH${Date.now().toString().slice(-6)}`;
    onFormSubmit?.({
      orderCode,
      fullName: fullName.trim(),
      phone: phone.trim(),
      ...(email.trim() ? { email: email.trim() } : {}),
      product: `${selectedProduct.name} × ${qty}`,
      address: `${street.trim()}, ${ward}, ${district}, ${currentProvince.name}`,
      paymentMethod: paymentMethod === 'vietqr' ? 'Chuyển khoản VietQR' : 'Thanh toán khi nhận hàng (COD)',
      ...(appliedCoupon ? { couponCode: appliedCoupon.code, discountVnd: String(discountVnd) } : {}),
      ...(node.props.autoEnrollCourseSlug ? { autoEnrollCourseSlug: String(node.props.autoEnrollCourseSlug) } : {}),
      total: formatVnd(grandTotal),
      _hp: honeypot,
    });
    setSubmittedOrder({ code: orderCode, total: grandTotal });
  };

  const qrUrl = submittedOrder
    ? buildVietQrUrl({
        bankId: String(node.props.bankId || 'MB'),
        accountNo: String(node.props.accountNo || '0988886688'),
        accountName: String(node.props.accountName || 'SHOP CHINH HANG'),
        amount: submittedOrder.total,
        addInfo: `${submittedOrder.code} ${phone.replace(/\D/g, '').slice(-4)}`,
      })
    : '';

  return (
    <div style={css} className="text-left">
      <div className="text-center">
        <h3 className="text-2xl font-black text-slate-900">
          {node.props.heading || '🛒 Đặt Hàng Nhanh — Giao Tận Nhà Toàn Quốc'}
        </h3>
        {node.props.subtitle && (
          <p className="mt-1.5 text-xs text-slate-500">{node.props.subtitle}</p>
        )}
      </div>

      {submittedOrder ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <div className="text-lg font-black text-emerald-800">
            🎉 Đặt Hàng Thành Công! Mã đơn: #{submittedOrder.code}
          </div>
          <p className="mt-1 text-xs text-emerald-700">
            Tổng thanh toán: <strong>{formatVnd(submittedOrder.total)}</strong> • Nhân viên sẽ gọi xác nhận cho số <strong>{phone}</strong> trong 10 phút.
          </p>
          {paymentMethod === 'vietqr' && (
            <div className="mt-4 inline-flex flex-col items-center rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
              <img src={qrUrl} alt="VietQR Thanh Toán" className="h-48 w-48 object-contain" />
              <span className="mt-2 text-[11px] font-bold text-slate-700">
                Quét mã VietQR để thanh toán nhanh đơn #{submittedOrder.code}
              </span>
            </div>
          )}
          {node.props.autoEnrollCourseSlug && (
            <div className="mt-4">
              <a
                href={`/portal/${encodeURIComponent(String(node.props.autoEnrollCourseSlug))}`}
                style={{ backgroundColor: theme.primaryColor }}
                className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-black text-white shadow"
              >
                🎓 Vào Lớp Học / Nhận Tài Liệu Ngay →
              </a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Hidden Honeypot Anti-Bot */}
          <input
            type="text"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
          />

          {/* Step 1: Product Variants */}
          <div>
            <div className="mb-2 text-xs font-extrabold text-slate-800">1. Chọn gói sản phẩm:</div>
            <div className="space-y-2">
              {products.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setProdIdx(idx)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    idx === prodIdx
                      ? 'border-indigo-600 bg-indigo-50/70 font-bold text-slate-900 ring-1 ring-indigo-500'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{p.name}</span>
                  <div className="text-right">
                    <span className="font-black text-rose-600">{formatVnd(p.price)}</span>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <span className="ml-2 text-[10px] text-slate-400 line-through">
                        {formatVnd(p.originalPrice)}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Contact + Quantity */}
          <div className={`grid grid-cols-1 gap-3 ${isMobile ? '' : 'sm:grid-cols-12'}`}>
            <div className={isMobile ? '' : 'sm:col-span-5'}>
              <label className="mb-1 block text-xs font-bold text-slate-700">Họ và tên *</label>
              <input
                type="text"
                required={!isEditor}
                disabled={isEditor}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>
            <div className={isMobile ? '' : 'sm:col-span-5'}>
              <label className="mb-1 block text-xs font-bold text-slate-700">Số điện thoại VN *</label>
              <input
                type="tel"
                required={!isEditor}
                disabled={isEditor}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>
            <div className={isMobile ? '' : 'sm:col-span-2'}>
              <label className="mb-1 block text-xs font-bold text-slate-700">SL</label>
              <input
                type="number"
                min={1}
                max={20}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center text-sm font-bold text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Step 3: Vietnam Cascading Address */}
          <div className={`grid grid-cols-1 gap-2.5 ${isMobile ? '' : 'sm:grid-cols-3'}`}>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Tỉnh / Thành phố *</label>
              <select
                value={provinceIdx}
                onChange={(e) => handleProvinceChange(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500"
              >
                {VN_LOCATIONS.map((p, idx) => (
                  <option key={p.name} value={idx}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Quận / Huyện *</label>
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500"
              >
                {districtNames.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Phường / Xã *</label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500"
              >
                {wardList.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              required={!isEditor}
              disabled={isEditor}
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Số nhà, tên đường, tòa nhà / căn hộ..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
            <input
              type="email"
              disabled={isEditor}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email nhận hóa đơn / mở khóa học (tùy chọn)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Phase 29: Live Coupon Code Box */}
          <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-3">
            <div className="flex gap-2">
              <input
                type="text"
                disabled={isEditor}
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Nhập mã giảm giá (VD: WELCOME20, SALE20)..."
                className="flex-1 rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 uppercase outline-none focus:border-amber-500"
              />
              <button
                type="button"
                disabled={isEditor || checkingCoupon || !couponInput.trim()}
                onClick={handleApplyCoupon}
                className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-400 disabled:opacity-50"
              >
                {checkingCoupon ? 'Đang kiểm...' : 'Áp dụng'}
              </button>
            </div>
            {couponMsg && <div className="mt-1.5 text-[11px] font-bold text-slate-700">{couponMsg}</div>}
          </div>

          {/* Step 4: COD vs VietQR */}
          <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                paymentMethod === 'cod'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              🚚 Thanh toán khi nhận hàng (COD)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('vietqr')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                paymentMethod === 'vietqr'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              🏦 Chuyển khoản nhanh VietQR
            </button>
          </div>

          {/* Summary */}
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính ({qty} sản phẩm):</span>
              <span>{formatVnd(subtotal)}</span>
            </div>
            {discountVnd > 0 && appliedCoupon && (
              <div className="mt-1 flex justify-between font-bold text-emerald-600">
                <span>Mã giảm giá ({appliedCoupon.code}):</span>
                <span>-{formatVnd(discountVnd)}</span>
              </div>
            )}
            <div className="mt-1 flex justify-between text-slate-600">
              <span>Phí giao hàng:</span>
              <span className={shippingFee === 0 ? 'font-bold text-emerald-600' : ''}>
                {shippingFee === 0 ? 'MIỄN PHÍ (Freeship)' : formatVnd(shippingFee)}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-900">
              <span>Tổng thanh toán:</span>
              <span style={{ color: theme.primaryColor }} className="text-lg">
                {formatVnd(grandTotal)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{ backgroundColor: theme.primaryColor }}
            className="w-full rounded-xl py-3.5 text-sm font-black text-white shadow-lg transition hover:opacity-95"
          >
            {node.props.submitText || 'Hoàn tất đặt hàng ngay'} • {formatVnd(grandTotal)}
          </button>
        </form>
      )}
    </div>
  );
};

export const QuizFunnelWidget: React.FC<Phase10WidgetProps> = ({
  node,
  css,
  theme,
  viewport = 'desktop',
  isEditor,
  onFormSubmit,
}) => {
  const isMobile = viewport === 'mobile';
  const steps: Array<{ question: string; options: string[] }> =
    Array.isArray(node.props.steps) && node.props.steps.length > 0
      ? node.props.steps
      : [
          {
            question: 'Bước 1: Nhu cầu của bạn là gì?',
            options: ['Tư vấn trọn gói', 'Nhận bảng giá ưu đãi'],
          },
        ];

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const totalSteps = steps.length + 1;
  const pct = Math.min(100, Math.round(((stepIdx + 1) / totalSteps) * 100));
  const isFinal = stepIdx >= steps.length;

  const handleSelectOption = (option: string) => {
    setAnswers((prev) => ({ ...prev, [stepIdx]: option }));
    setStepIdx((s) => Math.min(steps.length, s + 1));
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    setError(null);
    if (!isValidVnPhone(phone)) {
      setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số).');
      return;
    }
    const payload: Record<string, string> = {
      fullName: fullName.trim(),
      phone: phone.trim(),
    };
    steps.forEach((st, i) => {
      payload[`quiz_${i + 1}`] = `${st.question} → ${answers[i] || 'Chưa chọn'}`;
    });
    onFormSubmit?.(payload);
    setDone(true);
  };

  return (
    <div style={css} className="text-left">
      <div className="text-center">
        {node.props.badge && (
          <span
            style={{ backgroundColor: `${theme.primaryColor}18`, color: theme.primaryColor }}
            className="inline-block rounded-full px-3 py-1 text-[11px] font-extrabold"
          >
            {node.props.badge}
          </span>
        )}
        <h3 className="mt-2.5 text-xl font-black text-slate-900 sm:text-2xl">
          {node.props.heading || 'Khảo sát nhanh nhận tư vấn riêng'}
        </h3>
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="flex justify-between text-[11px] font-bold text-slate-500">
          <span>
            Bước {Math.min(stepIdx + 1, totalSteps)} / {totalSteps}
          </span>
          <span style={{ color: theme.primaryColor }}>{pct}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${pct}%`, backgroundColor: theme.primaryColor }}
            className="h-full rounded-full transition-all duration-300"
          />
        </div>
      </div>

      {done ? (
        <div className="mt-6 rounded-2xl bg-emerald-50 p-6 text-center text-sm font-bold text-emerald-700">
          🎉 {node.props.successMessage || 'Cảm ơn bạn đã hoàn thành khảo sát!'}
        </div>
      ) : !isFinal ? (
        <div className="mt-6 space-y-3">
          <div className="text-base font-extrabold text-slate-900">{steps[stepIdx].question}</div>
          <div className={`grid grid-cols-1 gap-2.5 ${isMobile ? '' : 'sm:grid-cols-2'}`}>
            {(steps[stepIdx].options || []).map((opt) => {
              const chosen = answers[stepIdx] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(opt)}
                  style={chosen ? { borderColor: theme.primaryColor } : undefined}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 text-left text-xs font-bold transition ${
                    chosen
                      ? 'bg-indigo-50 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 hover:bg-white'
                  }`}
                >
                  <span>{opt}</span>
                  <Check className={`h-4 w-4 shrink-0 ${chosen ? 'text-indigo-600' : 'opacity-20'}`} />
                </button>
              );
            })}
          </div>
          {stepIdx > 0 && (
            <button
              type="button"
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              ← Quay lại bước trước
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleFinish} className="mt-6 space-y-3">
          <div className="text-base font-extrabold text-slate-900">
            {node.props.finalTitle || 'Hoàn tất! Nhập SĐT để nhận báo giá & lộ trình riêng'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.values(answers).map((ans, idx) => (
              <span
                key={idx}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
              >
                ✓ {ans}
              </span>
            ))}
          </div>
          <div className={`grid grid-cols-1 gap-3 ${isMobile ? '' : 'sm:grid-cols-2'}`}>
            <input
              type="text"
              required={!isEditor}
              disabled={isEditor}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Họ và tên của bạn *"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
            <input
              type="tel"
              required={!isEditor}
              disabled={isEditor}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại Zalo *"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStepIdx(steps.length - 1)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              ← Sửa lại
            </button>
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="flex-1 rounded-xl py-3 text-sm font-black text-white shadow-lg hover:opacity-95"
            >
              {node.props.submitText || 'Nhận kết quả & ưu đãi ngay →'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export const BookingCalendarWidget: React.FC<Phase10WidgetProps> = ({
  node,
  css,
  theme,
  viewport = 'desktop',
  isEditor,
  onFormSubmit,
}) => {
  const isMobile = viewport === 'mobile';
  const dark = isDarkColor(theme.backgroundColor);

  const services: Array<{ name: string; duration: string; price?: string }> =
    Array.isArray(node.props.services) && node.props.services.length > 0
      ? node.props.services
      : [{ name: 'Tư vấn 1-1 chuyên sâu', duration: '30 phút', price: 'Miễn phí' }];

  const timeSlots: string[] =
    Array.isArray(node.props.timeSlots) && node.props.timeSlots.length > 0
      ? node.props.timeSlots
      : ['09:00', '10:00', '11:00', '14:00', '15:30', '17:00'];

  const upcomingDays = React.useMemo(() => {
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const list: Array<{ iso: string; dayName: string; dateLabel: string }> = [];
    const base = new Date();
    for (let i = 0; i < 10; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      list.push({
        iso: `${d.getFullYear()}-${mm}-${dd}`,
        dayName: i === 0 ? 'Hôm nay' : dayNames[d.getDay()],
        dateLabel: `${dd}/${mm}`,
      });
    }
    return list;
  }, []);

  const [serviceIdx, setServiceIdx] = useState(0);
  const [dayIdx, setDayIdx] = useState(1);
  const [slot, setSlot] = useState(timeSlots[0] || '09:00');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  const chosenService = services[serviceIdx] || services[0];
  const chosenDay = upcomingDays[dayIdx] || upcomingDays[0];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    setError(null);
    if (!isValidVnPhone(phone)) {
      setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số).');
      return;
    }
    onFormSubmit?.({
      fullName: fullName.trim(),
      phone: phone.trim(),
      bookingService: `${chosenService.name} (${chosenService.duration})`,
      bookingDate: `${chosenDay.dayName} ${chosenDay.dateLabel} (${chosenDay.iso})`,
      bookingTime: slot,
      note: note.trim(),
      source: 'Booking Calendar',
    });
    setBooked(true);
  };

  const gcalUrl = (() => {
    const cleanDate = chosenDay.iso.replace(/-/g, '');
    const [hh, mm] = slot.split(':');
    const start = `${cleanDate}T${(hh || '09').padStart(2, '0')}${(mm || '00').padStart(2, '0')}00`;
    const endHour = String(Math.min(23, Number(hh || 9) + 1)).padStart(2, '0');
    const end = `${cleanDate}T${endHour}${(mm || '00').padStart(2, '0')}00`;
    const qs = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${chosenService.name} — ${node.props.heading || 'Lịch hẹn'}`,
      dates: `${start}/${end}`,
      details: `Khách hàng: ${fullName} (${phone}). ${note}`,
      location: String(node.props.location || 'Online / Showroom'),
    });
    return `https://calendar.google.com/calendar/render?${qs.toString()}`;
  })();

  return (
    <div
      style={{
        ...css,
        backgroundColor: dark ? 'rgba(255,255,255,0.04)' : css.backgroundColor || '#ffffff',
        borderColor: dark ? 'rgba(255,255,255,0.14)' : css.borderColor || '#e2e8f0',
      }}
      className="text-left"
    >
      <div className="text-center">
        {node.props.badge && (
          <span
            style={{ backgroundColor: `${theme.primaryColor}20`, color: dark ? '#ffffff' : theme.primaryColor }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold"
          >
            <Calendar className="h-3.5 w-3.5" /> {node.props.badge}
          </span>
        )}
        <h3 className={`mt-2.5 text-xl font-black sm:text-2xl ${dark ? 'text-white' : 'text-slate-900'}`}>
          {node.props.heading || 'Chọn Ngày & Khung Giờ Hẹn Trực Tuyến'}
        </h3>
        {node.props.subtitle && (
          <p className={`mt-1 text-xs ${dark ? 'text-slate-300' : 'text-slate-500'}`}>{node.props.subtitle}</p>
        )}
      </div>

      {booked ? (
        <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
          <div className="text-lg font-black text-emerald-500">🎉 Đã Xác Nhận Lịch Hẹn Thành Công!</div>
          <p className={`mt-2 text-xs ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
            <strong>{chosenService.name}</strong> • <strong>{slot}</strong> ngày{' '}
            <strong>
              {chosenDay.dayName} ({chosenDay.dateLabel})
            </strong>
          </p>
          <p className={`mt-1 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {node.props.successMessage || 'Chúng tôi sẽ liên hệ xác nhận qua Zalo/SĐT trong ít phút.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <a
              href={gcalUrl}
              target="_blank"
              rel="noreferrer"
              style={{ backgroundColor: theme.primaryColor }}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:opacity-95"
            >
              <Calendar className="h-3.5 w-3.5" /> Thêm vào Google Calendar
            </a>
            <button
              type="button"
              onClick={() => setBooked(false)}
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
                dark ? 'border-white/20 text-slate-200' : 'border-slate-300 text-slate-600'
              }`}
            >
              Đổi lịch khác
            </button>
          </div>
        </div>
      ) : (
        <div className={`mt-6 grid grid-cols-1 gap-6 ${isMobile ? '' : 'md:grid-cols-12'}`}>
          {/* Left: Service + Date + Time Slots */}
          <div className={`space-y-4 ${isMobile ? '' : 'md:col-span-7'}`}>
            <div>
              <div className={`mb-2 text-xs font-extrabold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
                1. Chọn dịch vụ / buổi hẹn:
              </div>
              <div className="space-y-2">
                {services.map((sv, idx) => (
                  <button
                    key={sv.name}
                    type="button"
                    onClick={() => setServiceIdx(idx)}
                    style={idx === serviceIdx ? { borderColor: theme.primaryColor } : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      idx === serviceIdx
                        ? dark
                          ? 'bg-white/10 font-bold text-white ring-1 ring-white/20'
                          : 'bg-indigo-50/70 font-bold text-slate-900'
                        : dark
                        ? 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div>{sv.name}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] opacity-70">
                        <Clock className="h-3 w-3" /> {sv.duration}
                      </div>
                    </div>
                    {sv.price && (
                      <span style={{ color: theme.primaryColor }} className="shrink-0 font-extrabold">
                        {sv.price}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className={`mb-2 text-xs font-extrabold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
                2. Chọn ngày hẹn:
              </div>
              <div className="grid grid-cols-5 gap-2">
                {upcomingDays.slice(0, 10).map((d, idx) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setDayIdx(idx)}
                    style={
                      idx === dayIdx
                        ? { backgroundColor: theme.primaryColor, borderColor: theme.primaryColor, color: '#ffffff' }
                        : undefined
                    }
                    className={`rounded-xl border px-2 py-2 text-center transition ${
                      idx === dayIdx
                        ? 'font-extrabold shadow-md'
                        : dark
                        ? 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="text-[10px] opacity-80">{d.dayName}</div>
                    <div className="mt-0.5 text-xs font-black">{d.dateLabel}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className={`mb-2 text-xs font-extrabold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
                3. Chọn khung giờ trống:
              </div>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlot(t)}
                    style={
                      slot === t
                        ? { backgroundColor: theme.primaryColor, borderColor: theme.primaryColor, color: '#ffffff' }
                        : undefined
                    }
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                      slot === t
                        ? 'shadow-sm'
                        : dark
                        ? 'border-white/15 bg-white/[0.04] text-slate-200 hover:border-white/30'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Customer Info & Confirm */}
          <form
            onSubmit={handleBook}
            className={`flex flex-col justify-between space-y-3 rounded-2xl border p-4 ${
              isMobile ? '' : 'md:col-span-5'
            } ${dark ? 'border-white/10 bg-white/[0.03]' : 'border-slate-200 bg-slate-50/70'}`}
          >
            <div className="space-y-3">
              <div className={`rounded-xl p-3 text-xs ${dark ? 'bg-white/[0.06] text-slate-200' : 'bg-white text-slate-700 shadow-xs'}`}>
                <div className="font-extrabold">{chosenService.name}</div>
                <div className="mt-1 flex items-center gap-2 text-[11px] opacity-80">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {slot} • {chosenDay.dayName} ({chosenDay.dateLabel})
                  </span>
                </div>
                {node.props.location && (
                  <div className="mt-1 flex items-center gap-2 text-[11px] opacity-75">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{node.props.location}</span>
                  </div>
                )}
              </div>

              <div>
                <label className={`mb-1 block text-xs font-bold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required={!isEditor}
                  disabled={isEditor}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-bold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Số điện thoại / Zalo *
                </label>
                <input
                  type="tel"
                  required={!isEditor}
                  disabled={isEditor}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-bold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Ghi chú thêm
                </label>
                <input
                  type="text"
                  disabled={isEditor}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nhu cầu cụ thể (nếu có)..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="w-full rounded-xl py-3 text-sm font-black text-white shadow-lg transition hover:opacity-95"
            >
              {node.props.submitText || 'Xác nhận đặt lịch hẹn ngay'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
