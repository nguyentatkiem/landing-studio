import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  Webhook,
  X,
  XCircle,
} from 'lucide-react';
import {
  createNodeId,
  resolvePageSettings,
  useEditorStore,
  useWorkspaceStore,
  type PageVersionItem,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

interface MarketingSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAssetPicker: (onPicked: (url: string) => void) => void;
  onNotify: (text: string) => void;
}

export const MarketingSettingsModal: React.FC<MarketingSettingsModalProps> = ({
  open,
  onClose,
  onOpenAssetPicker,
  onNotify,
}) => {
  const [tab, setTab] = useState<'widgets' | 'popups' | 'webhooks' | 'tracking' | 'seo' | 'domain'>('widgets');
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResults, setTestResults] = useState<
    Array<{ targetType: string; ok: boolean; statusCode: number | null; errorMessage?: string }> | null
  >(null);

  const [versions, setVersions] = useState<PageVersionItem[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');

  const token = useWorkspaceStore((s) => s.token);
  const doc = useEditorStore((s) => s.doc);
  const setPageSlug = useEditorStore((s) => s.setPageSlug);
  const updateMeta = useEditorStore((s) => s.updateMeta);
  const updateSettings = useEditorStore((s) => s.updateSettings);
  const loadDocument = useEditorStore((s) => s.loadDocument);

  const settings = resolvePageSettings(doc);

  useEffect(() => {
    if (!open || tab !== 'domain' || !token) return;
    setLoadingVersions(true);
    saasApi
      .listVersions(doc.id)
      .then((res) => setVersions(res.versions))
      .catch(() => setVersions([]))
      .finally(() => setLoadingVersions(false));
  }, [open, tab, token, doc.id]);

  if (!open) return null;

  const handleTestWebhooks = async () => {
    setTestingWebhook(true);
    setTestResults(null);
    try {
      const res = await saasApi.testWebhooks({
        pageId: doc.id,
        pageName: doc.name,
        slug: doc.slug,
        webhooks: settings.webhooks,
      });
      setTestResults(res.results);
    } catch (err) {
      setTestResults([
        {
          targetType: 'webhook',
          ok: false,
          statusCode: null,
          errorMessage: err instanceof Error ? err.message : 'Lỗi gửi thử',
        },
      ]);
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleCreateSnapshot = async () => {
    if (!token) {
      onNotify('Hãy đăng nhập Cloud D1 để lưu Lịch sử Phiên bản');
      return;
    }
    try {
      const res = await saasApi.createVersion(doc.id, {
        label: snapshotLabel.trim() || `Snapshot ${new Date().toLocaleTimeString('vi-VN')}`,
        document: doc,
      });
      setVersions((prev) => [res.version, ...prev]);
      setSnapshotLabel('');
      onNotify('Đã lưu Snapshot phiên bản lên Cloudflare D1');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi lưu phiên bản');
    }
  };

  const handleRollback = (v: PageVersionItem) => {
    if (!window.confirm(`Khôi phục trang về phiên bản "${v.label}"?`)) return;
    loadDocument(v.document);
    onNotify(`Đã khôi phục về phiên bản "${v.label}" — nhấn Lưu hoặc Xuất bản để áp dụng.`);
    onClose();
  };

  const tabs = [
    { id: 'widgets', label: 'Chuyển đổi & Popup', icon: Megaphone },
    { id: 'popups', label: 'Multi-Popup Builder', icon: Layers },
    { id: 'webhooks', label: 'Webhook & Telegram', icon: Webhook },
    { id: 'tracking', label: 'Tracking & Pixel', icon: Activity },
    { id: 'seo', label: 'SEO & Schema', icon: Search },
    { id: 'domain', label: 'Domain & Phiên bản', icon: Globe },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-white">
              Marketing, Tích hợp & Xuất bản Nâng cao (Phase 3)
            </h2>
            <p className="text-xs text-slate-400">
              Cấu hình áp dụng đồng thời cho Trang Live (<code>/p/{doc.slug}</code>) và file Xuất HTML
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body with Sidebar Tabs */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-800 bg-slate-900/50 p-2 sm:w-56 sm:flex-col sm:border-r sm:border-b-0">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-5 text-xs">
            {/* TAB 1: CONVERSION WIDGETS */}
            {tab === 'widgets' && (
              <div className="space-y-5">
                {/* 1. Sticky Bar */}
                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">1. Thanh thông báo ghim (Sticky Bar)</h3>
                      <p className="text-slate-400">Hiển thị khuyến mãi nổi bật ghim trên hoặc dưới màn hình</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.widgets.stickyBar.enabled}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.widgets.stickyBar.enabled = e.target.checked;
                        })
                      }
                      className="h-5 w-5 accent-indigo-500"
                    />
                  </div>
                  {settings.widgets.stickyBar.enabled && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-slate-400">Nội dung thông báo</label>
                        <input
                          type="text"
                          value={settings.widgets.stickyBar.text}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.stickyBar.text = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Chữ nút bấm</label>
                        <input
                          type="text"
                          value={settings.widgets.stickyBar.buttonLabel}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.stickyBar.buttonLabel = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Link nút bấm</label>
                        <input
                          type="text"
                          value={settings.widgets.stickyBar.buttonHref}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.stickyBar.buttonHref = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Vị trí</label>
                        <select
                          value={settings.widgets.stickyBar.position}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.stickyBar.position = e.target.value as 'top' | 'bottom';
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        >
                          <option value="top">Ghim đầu trang (Top)</option>
                          <option value="bottom">Ghim cuối trang (Bottom)</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Màu nền</label>
                        <input
                          type="color"
                          value={settings.widgets.stickyBar.backgroundColor}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.stickyBar.backgroundColor = e.target.value;
                            })
                          }
                          className="h-9 w-16 cursor-pointer rounded border border-slate-700 bg-transparent"
                        />
                      </div>
                    </div>
                  )}
                </section>

                {/* 2. Floating CTA */}
                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">2. Nút liên hệ nổi (Floating CTA)</h3>
                      <p className="text-slate-400">Nút Gọi điện, Chat Zalo & Messenger nổi ở góc màn hình</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.widgets.floatingCta.enabled}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.widgets.floatingCta.enabled = e.target.checked;
                        })
                      }
                      className="h-5 w-5 accent-indigo-500"
                    />
                  </div>
                  {settings.widgets.floatingCta.enabled && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-slate-400">Số Hotline gọi ngay</label>
                        <input
                          type="text"
                          value={settings.widgets.floatingCta.phone || ''}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.floatingCta.phone = e.target.value;
                            })
                          }
                          placeholder="0901234567"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Zalo (Số ĐT hoặc link zalo.me)</label>
                        <input
                          type="text"
                          value={settings.widgets.floatingCta.zalo || ''}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.floatingCta.zalo = e.target.value;
                            })
                          }
                          placeholder="https://zalo.me/0901234567"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Link Messenger (m.me/...)</label>
                        <input
                          type="text"
                          value={settings.widgets.floatingCta.messenger || ''}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.floatingCta.messenger = e.target.value;
                            })
                          }
                          placeholder="https://m.me/tenpage"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Góc hiển thị</label>
                        <select
                          value={settings.widgets.floatingCta.position}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.floatingCta.position = e.target.value as 'right' | 'left';
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        >
                          <option value="right">Góc phải (Khuyên dùng)</option>
                          <option value="left">Góc trái</option>
                        </select>
                      </div>
                    </div>
                  )}
                </section>

                {/* 3. Popup Modal */}
                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">3. Popup khuyến mãi / Exit-Intent</h3>
                      <p className="text-slate-400">Tự động bật popup giữ chân khách hoặc tặng voucher</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.widgets.popup.enabled}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.widgets.popup.enabled = e.target.checked;
                        })
                      }
                      className="h-5 w-5 accent-indigo-500"
                    />
                  </div>
                  {settings.widgets.popup.enabled && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-slate-400">Điều kiện kích hoạt</label>
                        <select
                          value={settings.widgets.popup.trigger}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.popup.trigger = e.target.value as 'delay' | 'exit' | 'scroll';
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        >
                          <option value="delay">Sau X giây vào trang</option>
                          <option value="exit">Khi chuẩn bị thoát trang (Exit-Intent)</option>
                          <option value="scroll">Khi cuộn xuống 45% trang</option>
                        </select>
                      </div>
                      {settings.widgets.popup.trigger === 'delay' && (
                        <div>
                          <label className="mb-1 block text-slate-400">Số giây chờ</label>
                          <input
                            type="number"
                            min={1}
                            max={120}
                            value={settings.widgets.popup.delaySeconds}
                            onChange={(e) =>
                              updateSettings((s) => {
                                s.widgets.popup.delaySeconds = Number(e.target.value);
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-slate-400">Tiêu đề Popup</label>
                        <input
                          type="text"
                          value={settings.widgets.popup.title}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.popup.title = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-slate-400">Mô tả ưu đãi</label>
                        <textarea
                          rows={2}
                          value={settings.widgets.popup.description}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.popup.description = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Chữ nút CTA</label>
                        <input
                          type="text"
                          value={settings.widgets.popup.ctaLabel}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.popup.ctaLabel = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Link CTA</label>
                        <input
                          type="text"
                          value={settings.widgets.popup.ctaHref}
                          onChange={(e) =>
                            updateSettings((s) => {
                              s.widgets.popup.ctaHref = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenAssetPicker((url) =>
                              updateSettings((s) => {
                                s.widgets.popup.imageUrl = url;
                              })
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-semibold text-indigo-300 hover:border-indigo-500"
                        >
                          <ImageIcon className="h-3.5 w-3.5" /> Chọn ảnh Banner Popup từ Kho Media
                        </button>
                      </div>
                    </div>
                  )}
                </section>

                {/* 4. Social Proof Toast */}
                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">4. Thông báo Social Proof (Khách vừa đặt hàng)</h3>
                      <p className="text-slate-400">Tạo hiệu ứng đám đông tăng độ tin cậy ở góc dưới màn hình</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.widgets.socialProof.enabled}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.widgets.socialProof.enabled = e.target.checked;
                        })
                      }
                      className="h-5 w-5 accent-indigo-500"
                    />
                  </div>
                  {settings.widgets.socialProof.enabled && (
                    <div className="mt-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Danh sách thông báo xoay vòng</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSettings((s) => {
                              s.widgets.socialProof.items.push({
                                name: 'Anh Hoàng Long',
                                location: 'Hà Nội',
                                action: 'vừa đặt mua combo ưu đãi',
                                timeAgo: 'Vừa xong',
                              });
                            })
                          }
                          className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-1 font-bold text-indigo-300"
                        >
                          <Plus className="h-3 w-3" /> Thêm dòng
                        </button>
                      </div>
                      {settings.widgets.socialProof.items.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-1.5">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateSettings((s) => {
                                s.widgets.socialProof.items[idx].name = e.target.value;
                              })
                            }
                            placeholder="Tên khách"
                            className="col-span-3 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                          />
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) =>
                              updateSettings((s) => {
                                s.widgets.socialProof.items[idx].location = e.target.value;
                              })
                            }
                            placeholder="Tỉnh/TP"
                            className="col-span-2 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                          />
                          <input
                            type="text"
                            value={item.action}
                            onChange={(e) =>
                              updateSettings((s) => {
                                s.widgets.socialProof.items[idx].action = e.target.value;
                              })
                            }
                            placeholder="Hành động"
                            className="col-span-4 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                          />
                          <input
                            type="text"
                            value={item.timeAgo}
                            onChange={(e) =>
                              updateSettings((s) => {
                                s.widgets.socialProof.items[idx].timeAgo = e.target.value;
                              })
                            }
                            placeholder="Thời gian"
                            className="col-span-2 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-300"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSettings((s) => {
                                s.widgets.socialProof.items.splice(idx, 1);
                              })
                            }
                            className="col-span-1 flex items-center justify-center text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 1.5: MULTI-POPUP BUILDER */}
            {tab === 'popups' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                  <div>
                    <div className="text-sm font-bold text-white">Multi-Popup Builder (Gắn vào bất kỳ Nút bấm nào)</div>
                    <p className="text-slate-300">
                      Tạo nhiều Popup (Đặt hàng, Nhận bảng giá, Tư vấn VIP) rồi chọn bất kỳ Nút bấm nào → <strong>Hành động khi Click: Mở Popup</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings((s) => {
                        const list = s.popups ?? [];
                        list.push({
                          id: createNodeId('pop'),
                          name: `Popup mới #${list.length + 1}`,
                          badgeText: '🎁 ƯU ĐÃI ĐẶC BIỆT',
                          title: 'Nhận ngay bảng giá & ưu đãi mới nhất',
                          description: 'Điền SĐT để chuyên viên gửi thông tin chi tiết qua Zalo trong 5 phút.',
                          includeForm: true,
                          submitText: 'Nhận thông tin ngay',
                          successMessage: 'Đã gửi thành công!',
                          ctaLabel: 'Tiếp tục',
                          ctaHref: '#register',
                        });
                        s.popups = list;
                      })
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-500"
                  >
                    <Plus className="h-4 w-4" /> Thêm Popup
                  </button>
                </div>

                {(settings.popups ?? []).map((p, idx) => (
                  <div key={p.id} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          updateSettings((s) => {
                            if (s.popups?.[idx]) s.popups[idx].name = e.target.value;
                          })
                        }
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-bold text-white"
                      />
                      <span className="rounded bg-slate-800 px-2 py-1 font-mono text-[10px] text-slate-400">
                        {p.id}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings((s) => {
                            s.popups = (s.popups ?? []).filter((item) => item.id !== p.id);
                          })
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-slate-400">Tiêu đề Popup</label>
                        <input
                          type="text"
                          value={p.title}
                          onChange={(e) =>
                            updateSettings((s) => {
                              if (s.popups?.[idx]) s.popups[idx].title = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-400">Nhãn nhỏ (Badge)</label>
                        <input
                          type="text"
                          value={p.badgeText}
                          onChange={(e) =>
                            updateSettings((s) => {
                              if (s.popups?.[idx]) s.popups[idx].badgeText = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-slate-400">Mô tả</label>
                        <textarea
                          rows={2}
                          value={p.description}
                          onChange={(e) =>
                            updateSettings((s) => {
                              if (s.popups?.[idx]) s.popups[idx].description = e.target.value;
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-slate-200">
                        <input
                          type="checkbox"
                          checked={p.includeForm}
                          onChange={(e) =>
                            updateSettings((s) => {
                              if (s.popups?.[idx]) s.popups[idx].includeForm = e.target.checked;
                            })
                          }
                          className="h-4 w-4 accent-indigo-500"
                        />
                        Kèm Form thu Họ tên + SĐT ngay trong Popup
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAssetPicker((url) =>
                            updateSettings((s) => {
                              if (s.popups?.[idx]) s.popups[idx].imageUrl = url;
                            })
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-semibold text-indigo-300"
                      >
                        <ImageIcon className="h-3.5 w-3.5" /> Chọn ảnh Banner Popup
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: WEBHOOKS & TELEGRAM */}
            {tab === 'webhooks' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                  <div>
                    <div className="text-sm font-bold text-white">Kích hoạt đẩy Lead tự động (Server-side Edge)</div>
                    <p className="text-slate-300">
                      Khi khách điền Form trên trang Live, Cloudflare Edge tự động bắn dữ liệu về Google Sheets / Telegram / CRM ngay lập tức.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.webhooks.enabled}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.webhooks.enabled = e.target.checked;
                      })
                    }
                    className="h-5 w-5 accent-indigo-500"
                  />
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <h4 className="font-bold text-indigo-300">1. Google Sheets / Make / n8n / CRM Webhook</h4>
                  <input
                    type="url"
                    value={settings.webhooks.webhookUrl || ''}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.webhooks.webhookUrl = e.target.value;
                      })
                    }
                    placeholder="https://script.google.com/macros/s/.../exec hoặc https://hook.eu1.make.com/..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                  <p className="text-[11px] text-slate-400">
                    Gửi JSON POST: <code>{'{ event: "lead.created", pageName, slug, data, timestamp }'}</code>
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <h4 className="font-bold text-sky-300">2. Thông báo tức thì về Telegram Bot</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-slate-400">Bot Token (từ @BotFather)</label>
                      <input
                        type="password"
                        value={settings.webhooks.telegramBotToken || ''}
                        onChange={(e) =>
                          updateSettings((s) => {
                            s.webhooks.telegramBotToken = e.target.value;
                          })
                        }
                        placeholder="123456:ABC-DEF..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-400">Chat ID / Group ID</label>
                      <input
                        type="text"
                        value={settings.webhooks.telegramChatId || ''}
                        onChange={(e) =>
                          updateSettings((s) => {
                            s.webhooks.telegramChatId = e.target.value;
                          })
                        }
                        placeholder="-1001234567890"
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <h4 className="font-bold text-blue-300">3. Zalo / Slack / Discord / Lark Webhook</h4>
                  <input
                    type="url"
                    value={settings.webhooks.zaloWebhookUrl || ''}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.webhooks.zaloWebhookUrl = e.target.value;
                      })
                    }
                    placeholder="https://hooks.slack.com/... hoặc URL Webhook Zalo/Lark của bạn"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={testingWebhook}
                    onClick={handleTestWebhooks}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {testingWebhook ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Gửi thử Lead mẫu ngay
                  </button>
                  <span className="text-slate-400">Nhớ bấm <strong>Xuất bản</strong> sau khi chỉnh sửa.</span>
                </div>

                {testResults && (
                  <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900 p-3">
                    {testResults.map((r, i) => (
                      <div key={i} className="flex items-center gap-2">
                        {r.ok ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400" />
                        )}
                        <span className="font-bold uppercase text-slate-200">{r.targetType}:</span>
                        <span className={r.ok ? 'text-emerald-300' : 'text-rose-300'}>
                          {r.ok ? `Thành công (HTTP ${r.statusCode})` : r.errorMessage || 'Thất bại'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TRACKING & PIXELS */}
            {tab === 'tracking' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">Google Analytics 4 (GA4 ID)</label>
                    <input
                      type="text"
                      value={settings.tracking.ga4Id || ''}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.tracking.ga4Id = e.target.value;
                        })
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">Meta / Facebook Pixel ID</label>
                    <input
                      type="text"
                      value={settings.tracking.metaPixelId || ''}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.tracking.metaPixelId = e.target.value;
                        })
                      }
                      placeholder="123456789012345"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">TikTok Pixel ID</label>
                    <input
                      type="text"
                      value={settings.tracking.tiktokPixelId || ''}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.tracking.tiktokPixelId = e.target.value;
                        })
                      }
                      placeholder="CXXXXXXXXXXXXXXXXX"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">Google Tag Manager (GTM ID)</label>
                    <input
                      type="text"
                      value={settings.tracking.gtmId || ''}
                      onChange={(e) =>
                        updateSettings((s) => {
                          s.tracking.gtmId = e.target.value;
                        })
                      }
                      placeholder="GTM-XXXXXXX"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-emerald-200">
                  Sự kiện chuyển đổi <code>Lead</code> (Meta), <code>generate_lead</code> (GA4) và{' '}
                  <code>SubmitForm</code> (TikTok) sẽ tự động kích hoạt khi khách điền Form thành công!
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Custom &lt;head&gt; Code (HTML / Script)</label>
                  <textarea
                    rows={3}
                    value={settings.tracking.headScript || ''}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.tracking.headScript = e.target.value;
                      })
                    }
                    placeholder="<!-- Dán mã xác minh domain hoặc script tùy chỉnh -->"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2.5 font-mono text-[11px] text-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Custom &lt;body&gt; End Code</label>
                  <textarea
                    rows={3}
                    value={settings.tracking.bodyScript || ''}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.tracking.bodyScript = e.target.value;
                      })
                    }
                    placeholder="<!-- Dán mã Live Chat / Script cuối trang -->"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2.5 font-mono text-[11px] text-slate-200"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: SEO & SCHEMA JSON-LD */}
            {tab === 'seo' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Đường dẫn Slug công khai</label>
                  <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900 px-3">
                    <span className="text-slate-500">/p/</span>
                    <input
                      type="text"
                      value={doc.slug}
                      onChange={(e) => setPageSlug(e.target.value)}
                      className="flex-1 bg-transparent py-2 pl-1 font-mono text-white outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">SEO Title</label>
                  <input
                    type="text"
                    value={doc.meta.title}
                    onChange={(e) => updateMeta({ title: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Meta Description</label>
                  <textarea
                    rows={3}
                    value={doc.meta.description}
                    onChange={(e) => updateMeta({ description: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">Schema JSON-LD (Chuẩn Google)</label>
                    <select
                      value={doc.meta.schemaType || 'none'}
                      onChange={(e) =>
                        updateMeta({
                          schemaType: e.target.value as NonNullable<typeof doc.meta.schemaType>,
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    >
                      <option value="none">Không dùng Schema</option>
                      <option value="Product">Product (Sản phẩm bán hàng)</option>
                      <option value="SoftwareApplication">SoftwareApplication (SaaS / App)</option>
                      <option value="Course">Course (Khóa học / Workshop)</option>
                      <option value="LocalBusiness">LocalBusiness (Doanh nghiệp / BĐS)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-300">Canonical URL</label>
                    <input
                      type="url"
                      value={doc.meta.canonicalUrl || ''}
                      onChange={(e) => updateMeta({ canonicalUrl: e.target.value })}
                      placeholder="https://domain.vn/uu-dai"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Ảnh chia sẻ Facebook / Zalo (OG Image)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={doc.meta.ogImage || ''}
                      onChange={(e) => updateMeta({ ogImage: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenAssetPicker((url) => updateMeta({ ogImage: url }))}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-semibold text-indigo-300 hover:border-indigo-500"
                    >
                      Kho ảnh
                    </button>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(doc.meta.noIndex)}
                    onChange={(e) => updateMeta({ noIndex: e.target.checked })}
                    className="h-4 w-4 accent-indigo-500"
                  />
                  Chặn Google lập chỉ mục trang này (<code>noindex, nofollow</code>)
                </label>
              </div>
            )}

            {/* TAB 5: CUSTOM DOMAIN & VERSION HISTORY */}
            {tab === 'domain' && (
              <div className="space-y-5">
                <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Globe className="h-4 w-4 text-indigo-400" /> Gắn tên miền riêng (Custom Domain SSL)
                  </h3>
                  <input
                    type="text"
                    value={settings.customDomain || ''}
                    onChange={(e) =>
                      updateSettings((s) => {
                        s.customDomain = e.target.value;
                      })
                    }
                    placeholder="km.thuonghieu.vn"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white"
                  />
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-300">
                    <div className="font-bold text-indigo-300">Hướng dẫn trỏ DNS (Miễn phí SSL tự động):</div>
                    <ol className="mt-1 list-decimal space-y-1 pl-4">
                      <li>
                        Tạo bản ghi <strong>CNAME</strong> tại nhà cung cấp tên miền trỏ về{' '}
                        <code className="text-emerald-300">landing-studio-eoi.pages.dev</code>.
                      </li>
                      <li>
                        Thêm tên miền đó vào mục <strong>Custom Domains</strong> của dự án Cloudflare Pages.
                      </li>
                      <li>
                        Bấm <strong>Xuất bản</strong> trong Editor — hệ thống sẽ tự nhận diện tên miền và hiển thị đúng trang này!
                      </li>
                    </ol>
                  </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                      <History className="h-4 w-4 text-amber-400" /> Lịch sử phiên bản & Khôi phục (Rollback)
                    </h3>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={snapshotLabel}
                      onChange={(e) => setSnapshotLabel(e.target.value)}
                      placeholder="Tên mốc lưu (vd: Trước khi đổi Hero)"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                    <button
                      type="button"
                      onClick={handleCreateSnapshot}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-500"
                    >
                      <Save className="h-3.5 w-3.5" /> Lưu Snapshot
                    </button>
                  </div>

                  {!token ? (
                    <div className="rounded-lg border border-dashed border-slate-700 p-4 text-center text-slate-400">
                      Đăng nhập Cloud D1 để lưu và khôi phục lịch sử các phiên bản đã xuất bản.
                    </div>
                  ) : loadingVersions ? (
                    <div className="flex items-center justify-center py-6 text-slate-400">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                  ) : versions.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-slate-500">
                      Chưa có phiên bản nào. Mỗi lần bạn bấm Xuất bản hoặc Lưu Snapshot, bản sao sẽ tự động hiện ở đây.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {versions.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5"
                        >
                          <div>
                            <div className="font-bold text-slate-100">{v.label}</div>
                            <div className="text-[11px] text-slate-500">
                              {new Date(v.createdAt).toLocaleString('vi-VN')} • {v.document.root.length} khối
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRollback(v)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Khôi phục
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-800 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
};
