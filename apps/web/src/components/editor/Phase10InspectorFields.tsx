import React from 'react';
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import type { BlockNode } from '@landing-studio/core';

interface Phase10InspectorFieldsProps {
  node: BlockNode;
  updateBlockProps: (id: string, patch: Record<string, any>) => void;
  onOpenAssetPicker: (cb: (url: string) => void) => void;
}

export const Phase10InspectorFields: React.FC<Phase10InspectorFieldsProps> = ({
  node,
  updateBlockProps,
  onOpenAssetPicker,
}) => {
  if (node.type === 'vn-checkout') {
    const products: Array<{ name: string; price: number; originalPrice?: number }> = Array.isArray(
      node.props.products
    )
      ? node.props.products
      : [];

    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề Form Đặt Hàng</label>
          <input
            type="text"
            value={node.props.heading || ''}
            onChange={(e) => updateBlockProps(node.id, { heading: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Mô tả phụ / Chính sách ship</label>
          <input
            type="text"
            value={node.props.subtitle || ''}
            onChange={(e) => updateBlockProps(node.id, { subtitle: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-slate-400">Phí ship (đ)</label>
            <input
              type="number"
              value={node.props.shippingFee ?? 30000}
              onChange={(e) => updateBlockProps(node.id, { shippingFee: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Freeship từ (đ)</label>
            <input
              type="number"
              value={node.props.freeShipThreshold ?? 500000}
              onChange={(e) =>
                updateBlockProps(node.id, { freeShipThreshold: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2.5">
          <div className="text-[10px] font-bold text-emerald-300 uppercase">Tài khoản nhận VietQR</div>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={node.props.bankId || 'MB'}
              onChange={(e) => updateBlockProps(node.id, { bankId: e.target.value.toUpperCase() })}
              placeholder="Mã NH (MB, VCB, TCB)"
              className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white"
            />
            <input
              type="text"
              value={node.props.accountNo || ''}
              onChange={(e) => updateBlockProps(node.id, { accountNo: e.target.value })}
              placeholder="Số tài khoản"
              className="rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-white"
            />
          </div>
          <input
            type="text"
            value={node.props.accountName || ''}
            onChange={(e) => updateBlockProps(node.id, { accountName: e.target.value })}
            placeholder="Tên chủ tài khoản không dấu"
            className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white"
          />
        </div>

        <div className="space-y-1.5 rounded-xl border border-violet-500/30 bg-violet-500/5 p-2.5">
          <div className="text-[10px] font-bold text-violet-300 uppercase">Tự mở Khóa Học LMS (Phase 29)</div>
          <input
            type="text"
            value={node.props.autoEnrollCourseSlug || ''}
            onChange={(e) => updateBlockProps(node.id, { autoEnrollCourseSlug: e.target.value.trim() })}
            placeholder="Slug khóa học (VD: pheu-ban-hang-x3)"
            className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-white"
          />
          <p className="text-[10px] text-slate-400">
            Khi khách đặt đơn kèm Email, tự động cấp quyền vào /portal/[slug] ngay lập tức.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Danh sách gói sản phẩm</span>
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, {
                  products: [...products, { name: `Combo ${products.length + 1}`, price: 490000, originalPrice: 690000 }],
                })
              }
              className="inline-flex items-center gap-0.5 rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              <Plus className="h-3 w-3" /> Thêm
            </button>
          </div>
          {products.map((p, idx) => (
            <div key={idx} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => {
                    const next = [...products];
                    next[idx] = { ...next[idx], name: e.target.value };
                    updateBlockProps(node.id, { products: next });
                  }}
                  className="min-w-0 flex-1 bg-transparent font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateBlockProps(node.id, { products: products.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  value={p.price}
                  onChange={(e) => {
                    const next = [...products];
                    next[idx] = { ...next[idx], price: Number(e.target.value) };
                    updateBlockProps(node.id, { products: next });
                  }}
                  placeholder="Giá bán"
                  className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-emerald-300"
                />
                <input
                  type="number"
                  value={p.originalPrice || 0}
                  onChange={(e) => {
                    const next = [...products];
                    next[idx] = { ...next[idx], originalPrice: Number(e.target.value) };
                    updateBlockProps(node.id, { products: next });
                  }}
                  placeholder="Giá gốc"
                  className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-400"
                />
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-slate-400">Chữ nút đặt hàng</label>
          <input
            type="text"
            value={node.props.submitText || ''}
            onChange={(e) => updateBlockProps(node.id, { submitText: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
      </div>
    );
  }

  if (node.type === 'product-showcase') {
    const images: string[] = Array.isArray(node.props.images) ? node.props.images : [];
    const variants: Array<{ name: string; price: number; originalPrice?: number; tag?: string }> =
      Array.isArray(node.props.variants) ? node.props.variants : [];

    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-slate-400">Nhãn nổi bật</label>
          <input
            type="text"
            value={node.props.badge || ''}
            onChange={(e) => updateBlockProps(node.id, { badge: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Tên sản phẩm</label>
          <input
            type="text"
            value={node.props.title || ''}
            onChange={(e) => updateBlockProps(node.id, { title: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-slate-400">Ảnh sản phẩm ({images.length})</span>
            <button
              type="button"
              onClick={() =>
                onOpenAssetPicker((url) => updateBlockProps(node.id, { images: [...images, url] }))
              }
              className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              <ImageIcon className="h-3 w-3" /> + Ảnh
            </button>
          </div>
          <div className="space-y-1">
            {images.map((src, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <input
                  type="url"
                  value={src}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx] = e.target.value;
                    updateBlockProps(node.id, { images: next });
                  }}
                  className="min-w-0 flex-1 rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[10px] text-slate-300"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateBlockProps(node.id, { images: images.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Biến thể / Combo</span>
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, {
                  variants: [...variants, { name: `Biến thể ${variants.length + 1}`, price: 590000, originalPrice: 790000, tag: 'Ưu đãi' }],
                })
              }
              className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              + Thêm
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={v.name}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...next[idx], name: e.target.value };
                    updateBlockProps(node.id, { variants: next });
                  }}
                  className="min-w-0 flex-1 bg-transparent font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateBlockProps(node.id, { variants: variants.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <input
                  type="number"
                  value={v.price}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...next[idx], price: Number(e.target.value) };
                    updateBlockProps(node.id, { variants: next });
                  }}
                  className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-emerald-300"
                />
                <input
                  type="text"
                  value={v.tag || ''}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...next[idx], tag: e.target.value };
                    updateBlockProps(node.id, { variants: next });
                  }}
                  placeholder="Nhãn (VD: Hot)"
                  className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-amber-300"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (node.type === 'pricing-toggle') {
    const plans: any[] = Array.isArray(node.props.plans) ? node.props.plans : [];
    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-slate-400">Nhãn giảm giá trả năm</label>
          <input
            type="text"
            value={node.props.yearlyDiscountLabel || '-30%'}
            onChange={(e) => updateBlockProps(node.id, { yearlyDiscountLabel: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        {plans.map((p, idx) => (
          <div key={idx} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2.5">
            <input
              type="text"
              value={p.name}
              onChange={(e) => {
                const next = [...plans];
                next[idx] = { ...next[idx], name: e.target.value };
                updateBlockProps(node.id, { plans: next });
              }}
              className="w-full bg-transparent font-bold text-indigo-300 outline-none"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={p.monthlyPrice}
                onChange={(e) => {
                  const next = [...plans];
                  next[idx] = { ...next[idx], monthlyPrice: e.target.value };
                  updateBlockProps(node.id, { plans: next });
                }}
                placeholder="Giá tháng"
                className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
              />
              <input
                type="text"
                value={p.yearlyPrice}
                onChange={(e) => {
                  const next = [...plans];
                  next[idx] = { ...next[idx], yearlyPrice: e.target.value };
                  updateBlockProps(node.id, { plans: next });
                }}
                placeholder="Giá năm"
                className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-emerald-300"
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (node.type === 'order-bump') {
    const addons: Array<{ id: string; title: string; price: number; originalPrice?: number; badge?: string }> =
      Array.isArray(node.props.addons) ? node.props.addons : [];
    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề hộp Order Bump</label>
          <input
            type="text"
            value={node.props.heading || ''}
            onChange={(e) => updateBlockProps(node.id, { heading: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-slate-400">Sản phẩm chính</label>
            <input
              type="text"
              value={node.props.baseProductName || ''}
              onChange={(e) => updateBlockProps(node.id, { baseProductName: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Giá gốc SP chính</label>
            <input
              type="number"
              value={node.props.basePrice ?? 590000}
              onChange={(e) => updateBlockProps(node.id, { basePrice: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Sản phẩm mua kèm</span>
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, {
                  addons: [...addons, { id: `ad-${Date.now()}`, title: 'Quà mua kèm mới', price: 99000, badge: 'Giảm 50%' }],
                })
              }
              className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              + Thêm
            </button>
          </div>
          {addons.map((a, idx) => (
            <div key={a.id || idx} className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={a.title}
                  onChange={(e) => {
                    const next = [...addons];
                    next[idx] = { ...next[idx], title: e.target.value };
                    updateBlockProps(node.id, { addons: next });
                  }}
                  className="min-w-0 flex-1 bg-transparent font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateBlockProps(node.id, { addons: addons.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="number"
                value={a.price}
                onChange={(e) => {
                  const next = [...addons];
                  next[idx] = { ...next[idx], price: Number(e.target.value) };
                  updateBlockProps(node.id, { addons: next });
                }}
                className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-amber-300"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (node.type === 'google-map') {
    return (
      <div className="space-y-2.5">
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề Showroom</label>
          <input
            type="text"
            value={node.props.title || ''}
            onChange={(e) => updateBlockProps(node.id, { title: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Địa chỉ hiển thị</label>
          <textarea
            rows={2}
            value={node.props.address || ''}
            onChange={(e) =>
              updateBlockProps(node.id, {
                address: e.target.value,
                embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(e.target.value)}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
              })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Hotline</label>
          <input
            type="text"
            value={node.props.hotline || ''}
            onChange={(e) => updateBlockProps(node.id, { hotline: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Giờ mở cửa</label>
          <input
            type="text"
            value={node.props.hours || ''}
            onChange={(e) => updateBlockProps(node.id, { hours: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
      </div>
    );
  }

  if (node.type === 'marquee-ticker') {
    const items: string[] = Array.isArray(node.props.items) ? node.props.items : [];
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-300">Các câu chạy Marquee</span>
          <button
            type="button"
            onClick={() => updateBlockProps(node.id, { items: [...items, '🔥 ƯU ĐÃI MỚI'] })}
            className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
          >
            + Thêm dòng
          </button>
        </div>
        {items.map((txt, idx) => (
          <div key={idx} className="flex gap-1">
            <input
              type="text"
              value={txt}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                updateBlockProps(node.id, { items: next });
              }}
              className="min-w-0 flex-1 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-white"
            />
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, { items: items.filter((_, i) => i !== idx) })
              }
              className="text-slate-500 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (node.type === 'quiz-funnel') {
    const steps: Array<{ question: string; options: string[] }> = Array.isArray(node.props.steps)
      ? node.props.steps
      : [];
    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề Quiz Funnel</label>
          <input
            type="text"
            value={node.props.heading || ''}
            onChange={(e) => updateBlockProps(node.id, { heading: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề bước cuối (nhập SĐT)</label>
          <input
            type="text"
            value={node.props.finalTitle || ''}
            onChange={(e) => updateBlockProps(node.id, { finalTitle: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Các bước câu hỏi ({steps.length})</span>
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, {
                  steps: [
                    ...steps,
                    { question: `Bước ${steps.length + 1}: Câu hỏi mới?`, options: ['Lựa chọn A', 'Lựa chọn B'] },
                  ],
                })
              }
              className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              + Bước
            </button>
          </div>
          {steps.map((st, idx) => (
            <div key={idx} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={st.question}
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = { ...next[idx], question: e.target.value };
                    updateBlockProps(node.id, { steps: next });
                  }}
                  className="min-w-0 flex-1 bg-transparent font-bold text-indigo-300 outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateBlockProps(node.id, { steps: steps.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={3}
                value={(st.options || []).join('\n')}
                onChange={(e) => {
                  const next = [...steps];
                  next[idx] = {
                    ...next[idx],
                    options: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                  };
                  updateBlockProps(node.id, { steps: next });
                }}
                placeholder="Mỗi dòng là 1 lựa chọn"
                className="w-full rounded border border-slate-800 bg-slate-950 p-1.5 text-[11px] text-slate-300"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (node.type === 'booking-calendar') {
    const services: Array<{ name: string; duration: string; price?: string }> = Array.isArray(node.props.services)
      ? node.props.services
      : [];
    const timeSlots: string[] = Array.isArray(node.props.timeSlots) ? node.props.timeSlots : [];

    return (
      <div className="space-y-3 text-xs">
        <div>
          <label className="mb-1 block text-slate-400">Nhãn đầu khối (Badge)</label>
          <input
            type="text"
            value={node.props.badge || ''}
            onChange={(e) => updateBlockProps(node.id, { badge: e.target.value })}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Tiêu đề Lịch đặt hẹn</label>
          <input
            type="text"
            value={node.props.heading || ''}
            onChange={(e) => updateBlockProps(node.id, { heading: e.target.value })}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Địa điểm / Hình thức hẹn</label>
          <input
            type="text"
            value={node.props.location || ''}
            onChange={(e) => updateBlockProps(node.id, { location: e.target.value })}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-slate-400">Khung giờ trống (ngăn cách dấu phẩy)</label>
          <input
            type="text"
            value={timeSlots.join(', ')}
            onChange={(e) =>
              updateBlockProps(node.id, {
                timeSlots: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Danh sách dịch vụ đặt hẹn</span>
            <button
              type="button"
              onClick={() =>
                updateBlockProps(node.id, {
                  services: [...services, { name: `Dịch vụ ${services.length + 1}`, duration: '45 phút', price: 'Miễn phí' }],
                })
              }
              className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
            >
              + Thêm
            </button>
          </div>
          {services.map((sv, idx) => (
            <div key={idx} className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={sv.name}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...next[idx], name: e.target.value };
                    updateBlockProps(node.id, { services: next });
                  }}
                  className="min-w-0 flex-1 bg-transparent font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateBlockProps(node.id, { services: services.filter((_, i) => i !== idx) })}
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <input
                  type="text"
                  value={sv.duration}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...next[idx], duration: e.target.value };
                    updateBlockProps(node.id, { services: next });
                  }}
                  placeholder="30 phút"
                  className="rounded border border-slate-800 bg-slate-950 px-1.5 py-1 text-[11px] text-slate-300"
                />
                <input
                  type="text"
                  value={sv.price || ''}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...next[idx], price: e.target.value };
                    updateBlockProps(node.id, { services: next });
                  }}
                  placeholder="Miễn phí"
                  className="rounded border border-slate-800 bg-slate-950 px-1.5 py-1 text-[11px] text-emerald-300"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
