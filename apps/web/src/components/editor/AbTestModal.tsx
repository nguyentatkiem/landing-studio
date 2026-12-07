import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  FlaskConical,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  deepClone,
  useEditorStore,
  useWorkspaceStore,
  type AbTestRecord,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

interface AbTestModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function calcCr(leads: number, views: number): string {
  if (!views) return '0.0%';
  return `${((leads / views) * 100).toFixed(1)}%`;
}

export const AbTestModal: React.FC<AbTestModalProps> = ({ open, onClose, onNotify }) => {
  const token = useWorkspaceStore((s) => s.token);
  const saveProject = useWorkspaceStore((s) => s.saveProject);
  const doc = useEditorStore((s) => s.doc);
  const loadDocument = useEditorStore((s) => s.loadDocument);

  const [test, setTest] = useState<AbTestRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testName, setTestName] = useState('Thử nghiệm Tiêu đề & Nút CTA');
  const [splitRatio, setSplitRatio] = useState(50);

  useEffect(() => {
    if (!open || !token) return;
    setLoading(true);
    saasApi
      .getAbTest(doc.id)
      .then((res) => {
        setTest(res.test);
        if (res.test) {
          setTestName(res.test.name);
          setSplitRatio(res.test.splitRatio);
        }
      })
      .catch(() => setTest(null))
      .finally(() => setLoading(false));
  }, [open, token, doc.id]);

  if (!open) return null;

  const handleCreateFromCurrent = async () => {
    if (!token) {
      onNotify('Hãy đăng nhập Cloud D1 để bật A/B Testing');
      return;
    }
    setSaving(true);
    try {
      // Ensure main page is published to D1 first
      const mainPublished = { ...doc, status: 'published' as const };
      await saasApi.upsertPage(mainPublished);
      saveProject(mainPublished);

      const res = await saasApi.saveAbTest(doc.id, {
        name: testName,
        status: 'running',
        splitRatio,
        variantB: deepClone(mainPublished),
      });
      setTest(res.test);
      onNotify('Đã khởi tạo A/B Testing (chia traffic 50/50)! Hãy chỉnh sửa trang rồi bấm "Cập nhật thành Bản B".');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi tạo A/B Test');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCurrentAsVariantB = async () => {
    if (!test) return;
    setSaving(true);
    try {
      const res = await saasApi.saveAbTest(doc.id, {
        name: testName,
        status: test.status,
        splitRatio,
        variantB: deepClone(doc),
      });
      setTest(res.test);
      onNotify('Đã cập nhật nội dung Editor hiện tại làm Bản B!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi cập nhật Bản B');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!test) return;
    setSaving(true);
    try {
      const nextStatus = test.status === 'running' ? 'paused' : 'running';
      const res = await saasApi.saveAbTest(doc.id, {
        name: testName,
        status: nextStatus,
        splitRatio,
      });
      setTest(res.test);
      onNotify(nextStatus === 'running' ? 'Đã chạy A/B Testing' : 'Đã tạm dừng A/B Testing');
    } finally {
      setSaving(false);
    }
  };

  const handlePromoteWinnerB = async () => {
    if (!test) return;
    if (!window.confirm('Đưa Bản B lên làm bản chính thức và kết thúc thử nghiệm?')) return;
    setSaving(true);
    try {
      const res = await saasApi.saveAbTest(doc.id, {
        name: testName,
        status: 'completed',
        splitRatio,
        variantB: test.variantB,
        winner: 'B',
        promoteWinnerB: true,
      });
      setTest(res.test);
      loadDocument(test.variantB);
      saveProject(test.variantB);
      onNotify('Bản B đã trở thành phiên bản chính thức!');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!test) return;
    setSaving(true);
    try {
      const res = await saasApi.saveAbTest(doc.id, {
        name: testName,
        status: test.status,
        splitRatio,
        resetStats: true,
      });
      setTest(res.test);
      onNotify('Đã đặt lại số liệu đo lường A/B về 0');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!test || !window.confirm('Xóa thử nghiệm A/B này?')) return;
    setSaving(true);
    try {
      await saasApi.deleteAbTest(doc.id);
      setTest(null);
      onNotify('Đã xóa thử nghiệm A/B');
    } finally {
      setSaving(false);
    }
  };

  const crA = test && test.viewsA ? test.leadsA / test.viewsA : 0;
  const crB = test && test.viewsB ? test.leadsB / test.viewsB : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-extrabold text-white">A/B Testing (Chia Traffic & Đo Chuyển Đổi)</h2>
              <p className="text-xs text-slate-400">
                Tự động phân bổ khách vào Bản A / Bản B tại link <code>/p/{doc.slug}</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 text-xs">
          {!token ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-center text-amber-200">
              Vui lòng đăng nhập <strong>Cloud D1</strong> từ Dashboard để kích hoạt chia traffic A/B Testing thực tế trên Cloudflare Edge.
            </div>
          ) : loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
            </div>
          ) : !test ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-slate-300">
                <strong>Cách hoạt động:</strong> Bản A là trang hiện đã xuất bản. Khi tạo thử nghiệm, hệ thống nhân bản ra <strong>Bản B</strong> và tự chia traffic (mặc định 50/50) cho khách truy cập link <code>/p/{doc.slug}</code>, đồng thời đo riêng Lượt xem, Số Lead & Tỷ lệ chốt đơn (CR%).
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Tên chiến dịch thử nghiệm</label>
                  <input
                    type="text"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">
                    Tỷ lệ traffic sang Bản B: <strong className="text-cyan-300">{splitRatio}%</strong>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    step={5}
                    value={splitRatio}
                    onChange={(e) => setSplitRatio(Number(e.target.value))}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleCreateFromCurrent}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-2.5 text-sm font-bold text-white hover:bg-cyan-500 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Bắt đầu A/B Testing ngay (Tạo Bản B)
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      test.status === 'running'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : test.status === 'completed'
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {test.status === 'running' ? '● Đang chạy' : test.status === 'completed' ? 'Hoàn thành' : 'Tạm dừng'}
                  </span>
                  <span className="font-bold text-white">{test.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleToggleStatus}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 font-semibold text-white hover:bg-slate-700"
                  >
                    {test.status === 'running' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {test.status === 'running' ? 'Tạm dừng' : 'Chạy tiếp'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Reset số liệu về 0"
                    className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    title="Xóa A/B Test"
                    className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Side-by-Side Comparison */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-indigo-300">BẢN A (Gốc • {100 - splitRatio}%)</span>
                    {crA > crB && test.viewsA > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Trophy className="h-3 w-3" /> Dẫn đầu
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-white">{test.viewsA}</div>
                      <div className="text-[10px] text-slate-400">Lượt xem</div>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-cyan-300">{test.leadsA}</div>
                      <div className="text-[10px] text-slate-400">Leads</div>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-emerald-400">{calcCr(test.leadsA, test.viewsA)}</div>
                      <div className="text-[10px] text-slate-400">CR%</div>
                    </div>
                  </div>
                  <a
                    href={`/p/${doc.slug}?variant=a`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:underline"
                  >
                    Xem thử Bản A <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-cyan-300">BẢN B (Thử nghiệm • {splitRatio}%)</span>
                    {crB > crA && test.viewsB > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Trophy className="h-3 w-3" /> Dẫn đầu
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-white">{test.viewsB}</div>
                      <div className="text-[10px] text-slate-400">Lượt xem</div>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-cyan-300">{test.leadsB}</div>
                      <div className="text-[10px] text-slate-400">Leads</div>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2">
                      <div className="text-lg font-extrabold text-emerald-400">{calcCr(test.leadsB, test.viewsB)}</div>
                      <div className="text-[10px] text-slate-400">CR%</div>
                    </div>
                  </div>
                  <a
                    href={`/p/${doc.slug}?variant=b`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:underline"
                  >
                    Xem thử Bản B <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Variant B Editing Controls */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    loadDocument(test.variantB);
                    onNotify('Đã tải Bản B vào Editor. Sửa xong hãy mở lại A/B Test và bấm "Lưu Editor thành Bản B"!');
                    onClose();
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 font-bold text-slate-200 hover:bg-slate-700"
                >
                  Nạp Bản B vào Editor để sửa
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveCurrentAsVariantB}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-2 font-bold text-white hover:bg-cyan-500"
                >
                  <Save className="h-3.5 w-3.5" /> Lưu Editor hiện tại thành Bản B
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handlePromoteWinnerB}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-500"
                >
                  <Trophy className="h-3.5 w-3.5" /> Chọn Bản B thắng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
