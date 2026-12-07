import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Package,
  Plus,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  buildVietQrUrl,
  useWorkspaceStore,
  type CatalogProduct,
  type CommerceOrder,
  type CouponCodeRecord,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_PRODUCTS_KEY = 'landing-studio-products-v1';
const LOCAL_COUPONS_KEY = 'landing-studio-coupons-v1';
const LOCAL_ORDERS_KEY = 'landing-studio-orders-v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const CommerceStorePanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);

  const [subTab, setSubTab] = useState<'orders' | 'products' | 'coupons'>('orders');
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [coupons, setCoupons] = useState<CouponCodeRecord[]>([]);
  const [orders, setOrders] = useState<CommerceOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [qrOrder, setQrOrder] = useState<CommerceOrder | null>(null);

  // Quick Add Forms
  const [newProd, setNewProd] = useState({ name: '', sku: '', priceVnd: '490000', stockQty: '50', variants: 'Size M, Size L' });
  const [newCoupon, setNewCoupon] = useState({ code: 'SALE20', discountType: 'percent' as 'percent' | 'fixed', discountValue: '20', minOrderVnd: '300000', maxUses: '100' });

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      const now = new Date().toISOString();
      let p = loadJson<CatalogProduct[]>(LOCAL_PRODUCTS_KEY, []);
      if (p.length === 0) {
        p = [
          {
            id: 'prd_demo_1',
            sku: 'SERUM-GOLD-01',
            name: 'Combo Serum Trẻ Hóa & Kem Dưỡng Cao Cấp',
            priceVnd: 690000,
            compareAtPriceVnd: 1190000,
            imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
            category: 'Mỹ phẩm',
            stockQty: 84,
            variants: ['1 Chai 30ml', 'Combo 2 Chai (-25%)'],
            status: 'active',
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(p));
      }
      let c = loadJson<CouponCodeRecord[]>(LOCAL_COUPONS_KEY, []);
      if (c.length === 0) {
        c = [
          {
            id: 'cpn_demo_1',
            code: 'WELCOME20',
            discountType: 'percent',
            discountValue: 20,
            minOrderVnd: 300000,
            maxUses: 200,
            usedCount: 14,
            active: true,
            createdAt: now,
          },
          {
            id: 'cpn_demo_2',
            code: 'GIAM100K',
            discountType: 'fixed',
            discountValue: 100000,
            minOrderVnd: 500000,
            maxUses: 50,
            usedCount: 7,
            active: true,
            createdAt: now,
          },
        ];
        localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(c));
      }
      let o = loadJson<CommerceOrder[]>(LOCAL_ORDERS_KEY, []);
      if (o.length === 0) {
        o = [
          {
            id: 'ord_demo_1',
            orderCode: 'LS8842',
            customerName: 'Trần Quốc Bảo',
            customerPhone: '0987654321',
            customerEmail: 'quocbao@example.com',
            shippingAddress: 'Quận 1, TP. Hồ Chí Minh',
            itemsSummary: 'Combo 2 Chai Serum (-25%)',
            subtotalVnd: 1190000,
            discountVnd: 100000,
            couponCode: 'GIAM100K',
            totalVnd: 1090000,
            paymentMethod: 'vietqr',
            paymentStatus: 'paid',
            fulfillmentStatus: 'shipping',
            abandonedRecovered: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'ord_demo_2',
            orderCode: 'LS8849',
            customerName: 'Lê Thu Hà',
            customerPhone: '0909123456',
            customerEmail: 'thuha@example.com',
            shippingAddress: 'Cầu Giấy, Hà Nội',
            itemsSummary: '1 Chai Serum 30ml (Chưa thanh toán VietQR)',
            subtotalVnd: 690000,
            discountVnd: 0,
            totalVnd: 690000,
            paymentMethod: 'vietqr',
            paymentStatus: 'unpaid',
            fulfillmentStatus: 'pending',
            abandonedRecovered: false,
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(o));
      }
      setProducts(p);
      setCoupons(c);
      setOrders(o);
      return;
    }

    setLoading(true);
    Promise.all([saasApi.listProducts(), saasApi.listCoupons(), saasApi.listOrders()])
      .then(([pRes, cRes, oRes]) => {
        setProducts(pRes.products);
        setCoupons(cRes.coupons);
        setOrders(oRes.orders);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const kpis = useMemo(() => {
    const paidRev = orders.filter((o) => o.paymentStatus === 'paid').reduce((a, o) => a + o.totalVnd, 0);
    const unpaidCount = orders.filter((o) => o.paymentStatus === 'unpaid' && o.fulfillmentStatus !== 'cancelled').length;
    const activeCoupons = coupons.filter((c) => c.active).length;
    return { paidRev, unpaidCount, activeCoupons, totalProducts: products.length };
  }, [orders, coupons, products]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const payload: Partial<CatalogProduct> = {
      name: newProd.name.trim(),
      sku: newProd.sku.trim() || `SKU-${Date.now().toString(36).toUpperCase().slice(-4)}`,
      priceVnd: Math.max(0, Number(newProd.priceVnd) || 0),
      stockQty: Math.max(0, Number(newProd.stockQty) || 0),
      variants: newProd.variants.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'active',
    };

    if (!token) {
      const now = new Date().toISOString();
      const created: CatalogProduct = {
        id: `prd_${Date.now().toString(36)}`,
        sku: payload.sku!,
        name: payload.name!,
        priceVnd: payload.priceVnd!,
        category: 'Sản phẩm chính',
        stockQty: payload.stockQty!,
        variants: payload.variants!,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...products];
      setProducts(next);
      localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(next));
      setNewProd({ name: '', sku: '', priceVnd: '490000', stockQty: '50', variants: 'Size M, Size L' });
      flash(`Đã thêm sản phẩm "${created.name}" vào Kho!`);
      return;
    }

    try {
      const res = await saasApi.saveProduct(payload);
      setProducts((prev) => [res.product, ...prev]);
      setNewProd({ name: '', sku: '', priceVnd: '490000', stockQty: '50', variants: 'Size M, Size L' });
      flash(`Đã lưu sản phẩm "${res.product.name}" lên D1!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi thêm sản phẩm');
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCoupon.code.trim().toUpperCase();
    if (!code) return;
    const payload: Partial<CouponCodeRecord> = {
      code,
      discountType: newCoupon.discountType,
      discountValue: Math.max(1, Number(newCoupon.discountValue) || 10),
      minOrderVnd: Math.max(0, Number(newCoupon.minOrderVnd) || 0),
      maxUses: Math.max(0, Number(newCoupon.maxUses) || 100),
    };

    if (!token) {
      const created: CouponCodeRecord = {
        id: `cpn_${Date.now().toString(36)}`,
        code: payload.code!,
        discountType: payload.discountType!,
        discountValue: payload.discountValue!,
        minOrderVnd: payload.minOrderVnd!,
        maxUses: payload.maxUses!,
        usedCount: 0,
        active: true,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...coupons];
      setCoupons(next);
      localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(next));
      flash(`Đã phát hành mã giảm giá ${created.code}!`);
      return;
    }

    try {
      const res = await saasApi.createCoupon(payload);
      setCoupons((prev) => [res.coupon, ...prev]);
      flash(`Đã phát hành mã giảm giá ${res.coupon.code} (hỗ trợ API /api/public/coupons/validate)!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo mã giảm giá');
    }
  };

  const handleUpdateOrder = async (
    order: CommerceOrder,
    patch: Partial<CommerceOrder> & { recoverAbandoned?: boolean }
  ) => {
    const next = orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            ...patch,
            abandonedRecovered: patch.recoverAbandoned ? true : o.abandonedRecovered,
          }
        : o
    );
    setOrders(next);
    if (!token) localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(next));
    if (token) {
      const res = await saasApi.updateOrder(order.id, patch).catch(() => null);
      if (res?.recoveryNote) flash(res.recoveryNote);
    } else if (patch.recoverAbandoned) {
      flash(`📩 Đã kích hoạt thu hồi giỏ hàng bỏ quên cho đơn ${order.orderCode} (tặng mã BACK5)!`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/30 bg-gradient-to-r from-rose-950/50 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-[10px] font-black text-rose-300 ring-1 ring-rose-400/30">
            <ShoppingBag className="h-3.5 w-3.5" /> PHASE 26 • PRODUCT CATALOG, COUPONS, ORDERS & CART RECOVERY
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Kho Sản Phẩm, Mã Giảm Giá, Quản Lý Đơn VietQR & Thu Hồi Giỏ Bỏ Quên
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Tự động đồng bộ mọi đơn từ VN Checkout, xuất mã VietQR hóa đơn, quản lý tồn kho & gửi nhắc thu hồi đơn chưa thanh toán.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          {[
            { id: 'orders', label: `Đơn Hàng (${orders.length})` },
            { id: 'products', label: `Sản Phẩm (${products.length})` },
            { id: 'coupons', label: `Mã Giảm Giá (${coupons.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                subTab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* 4 Store KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <div className="text-[11px] font-bold text-emerald-300 uppercase">Doanh Thu Đã Thu</div>
          <div className="mt-1.5 text-xl font-black text-emerald-400 sm:text-2xl">
            {kpis.paidRev.toLocaleString('vi-VN')}đ
          </div>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="text-[11px] font-bold text-amber-300 uppercase">Chờ Thanh Toán / Bỏ Giỏ</div>
          <div className="mt-1.5 text-2xl font-black text-amber-300">{kpis.unpaidCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Sản Phẩm Trong Kho</div>
          <div className="mt-1.5 text-2xl font-black text-white">{kpis.totalProducts}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Voucher Đang Chạy</div>
          <div className="mt-1.5 text-2xl font-black text-indigo-300">{kpis.activeCoupons}</div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-rose-400" />
        </div>
      ) : subTab === 'orders' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/75">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Mã Đơn</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Thanh toán & Giao vận</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-mono font-black text-indigo-300">{o.orderCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-white">{o.customerName}</div>
                    <div className="text-[11px] text-slate-400">{o.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    <div>{o.itemsSummary}</div>
                    {o.couponCode && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                        Mã {o.couponCode} (-{o.discountVnd.toLocaleString('vi-VN')}đ)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-black text-emerald-400">
                    {o.totalVnd.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                          o.paymentStatus === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {o.paymentMethod.toUpperCase()} • {o.paymentStatus === 'paid' ? 'Đã thu' : 'Chưa thu'}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        {o.fulfillmentStatus}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        title="Hiện mã VietQR thanh toán hóa đơn"
                        onClick={() => setQrOrder(o)}
                        className="rounded-lg border border-slate-700 p-1.5 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                      </button>
                      {o.paymentStatus !== 'paid' && (
                        <>
                          <button
                            type="button"
                            title="Thu hồi giỏ hàng bỏ quên (-5%)"
                            onClick={() => handleUpdateOrder(o, { recoverAbandoned: true })}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                          >
                            <RotateCcw className="h-3 w-3" /> {o.abandonedRecovered ? 'Đã nhắc' : 'Thu hồi'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateOrder(o, { paymentStatus: 'paid', fulfillmentStatus: 'shipping' })}
                            className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-500"
                          >
                            ✓ Đã thu tiền
                          </button>
                        </>
                      )}
                      {o.paymentStatus === 'paid' && o.fulfillmentStatus !== 'delivered' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrder(o, { fulfillmentStatus: 'delivered' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-600/20 px-2 py-1 text-[10px] font-bold text-sky-300 hover:bg-sky-600 hover:text-white"
                        >
                          <Truck className="h-3 w-3" /> Đã giao
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : subTab === 'products' ? (
        <div className="space-y-4">
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:grid-cols-12">
            <input
              required
              type="text"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              placeholder="Tên sản phẩm / gói dịch vụ *"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-4"
            />
            <input
              type="text"
              value={newProd.sku}
              onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
              placeholder="Mã SKU"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <input
              type="number"
              value={newProd.priceVnd}
              onChange={(e) => setNewProd({ ...newProd, priceVnd: e.target.value })}
              placeholder="Giá bán (VNĐ)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <input
              type="text"
              value={newProd.variants}
              onChange={(e) => setNewProd({ ...newProd, variants: e.target.value })}
              placeholder="Biến thể (cách nhau dấu phẩy)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 sm:col-span-2"
            >
              <Plus className="h-4 w-4" /> Thêm SP
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {products.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
                {p.imageUrl && (
                  <img src={p.imageUrl} alt={p.name} className="h-36 w-full object-cover" />
                )}
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-indigo-300">{p.sku}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      Tồn: {p.stockQty}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-extrabold text-white">{p.name}</h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-black text-emerald-400">
                      {p.priceVnd.toLocaleString('vi-VN')}đ
                    </span>
                    {p.compareAtPriceVnd && (
                      <span className="text-xs text-slate-500 line-through">
                        {p.compareAtPriceVnd.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </div>
                  {p.variants.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.variants.map((v) => (
                        <span key={v} className="rounded bg-slate-950 px-2 py-0.5 text-[10px] text-slate-400">
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = products.filter((x) => x.id !== p.id);
                        setProducts(next);
                        if (token) await saasApi.deleteProduct(p.id).catch(() => {});
                        else localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(next));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-500 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleAddCoupon} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:grid-cols-12">
            <input
              required
              type="text"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
              placeholder="Mã Voucher (VD: SALE20)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs font-black text-amber-300 sm:col-span-3"
            />
            <select
              value={newCoupon.discountType}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percent' | 'fixed' })}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            >
              <option value="percent">Giảm theo %</option>
              <option value="fixed">Giảm tiền VNĐ</option>
            </select>
            <input
              type="number"
              value={newCoupon.discountValue}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
              placeholder="Giá trị giảm"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <input
              type="number"
              value={newCoupon.minOrderVnd}
              onChange={(e) => setNewCoupon({ ...newCoupon, minOrderVnd: e.target.value })}
              placeholder="Đơn tối thiểu"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-400 sm:col-span-2"
            >
              <Tag className="h-3.5 w-3.5" /> Tạo Mã
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-black text-amber-300">{c.code}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black ${c.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                      {c.active ? 'ACTIVE' : 'OFF'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">
                    Giảm {c.discountType === 'percent' ? `${c.discountValue}%` : `${c.discountValue.toLocaleString('vi-VN')}đ`}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Đơn từ {c.minOrderVnd.toLocaleString('vi-VN')}đ • Đã dùng {c.usedCount}/{c.maxUses}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = coupons.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x));
                      setCoupons(next);
                      if (token) await saasApi.toggleCoupon(c.id, !c.active).catch(() => {});
                      else localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(next));
                    }}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] font-bold text-slate-300 hover:border-indigo-500"
                  >
                    {c.active ? 'Tắt' : 'Bật'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = coupons.filter((x) => x.id !== c.id);
                      setCoupons(next);
                      if (token) await saasApi.deleteCoupon(c.id).catch(() => {});
                      else localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(next));
                    }}
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VietQR Invoice Modal */}
      {qrOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-white p-6 text-center text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-black text-indigo-700">
                <Package className="h-4 w-4" /> HÓA ĐƠN VIETQR • {qrOrder.orderCode}
              </span>
              <button type="button" onClick={() => setQrOrder(null)} className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={buildVietQrUrl({ amount: qrOrder.totalVnd, addInfo: `THANHTOAN ${qrOrder.orderCode}` })}
              alt="VietQR"
              className="mx-auto mt-3 h-56 w-56 rounded-2xl border border-slate-200 object-contain"
            />
            <div className="mt-3 text-xl font-black text-rose-600">
              {qrOrder.totalVnd.toLocaleString('vi-VN')}đ
            </div>
            <div className="text-xs text-slate-500">
              Khách hàng: <strong>{qrOrder.customerName}</strong> ({qrOrder.customerPhone})
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
