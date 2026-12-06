import React, { useRef, useState } from 'react';
import { Check, Copy, ImagePlus, Loader2, Sparkles, Trash2, UploadCloud, Wand2, X } from 'lucide-react';
import { createNodeId, useWorkspaceStore } from '@landing-studio/core';
import { compressImageToWebP, saasApi } from '../lib/api';

const STOCK_LIBRARY = [
  {
    category: 'SaaS & Tech',
    label: 'Dashboard Analytics',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'SaaS & Tech',
    label: 'Laptop Workspace',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'SaaS & Tech',
    label: 'Developer Desk',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'E-Commerce',
    label: 'Headphones Pro',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'E-Commerce',
    label: 'Luxury Watch',
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'E-Commerce',
    label: 'Skincare Studio',
    url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'Bất Động Sản',
    label: 'Modern Villa',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'Bất Động Sản',
    label: 'Luxury Interior',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'Đội ngũ',
    label: 'Team Meeting',
    url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    category: 'Đội ngũ',
    label: 'Startup Collaboration',
    url: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80',
  },
];

interface AssetManagerPanelProps {
  onSelectUrl?: (url: string) => void;
}

export const AssetManagerPanel: React.FC<AssetManagerPanelProps> = ({ onSelectUrl }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'uploads' | 'stock' | 'ai'>('uploads');
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const token = useWorkspaceStore((s) => s.token);
  const assets = useWorkspaceStore((s) => s.assets);
  const addAsset = useWorkspaceStore((s) => s.addAsset);
  const deleteAsset = useWorkspaceStore((s) => s.deleteAsset);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const compressed = await compressImageToWebP(file, 1400, 0.82);

        if (token) {
          const { asset } = await saasApi.uploadAsset(compressed);
          addAsset(asset);
        } else {
          // Local guest mode fallback
          addAsset({
            id: createNodeId('ast'),
            name: compressed.name,
            url: compressed.dataBase64,
            mimeType: compressed.mimeType,
            sizeBytes: compressed.sizeBytes,
            width: compressed.width,
            height: compressed.height,
            createdAt: new Date().toISOString(),
          });
        }
      }
      setTab('uploads');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải ảnh lên');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    deleteAsset(id);
    if (token) {
      try {
        await saasApi.deleteAsset(id);
      } catch {
        // ignore
      }
    }
  };

  const handleGenerateAiImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setError(null);
    setGeneratingAi(true);
    try {
      const { asset } = await saasApi.aiGenerateImage(aiPrompt.trim());
      addAsset(asset);
      setAiPrompt('');
      setTab('uploads');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi AI sinh ảnh, vui lòng thử lại');
    } finally {
      setGeneratingAi(false);
    }
  };

  const copyUrl = (id: string, url: string) => {
    const fullUrl = url.startsWith('/') ? `${window.location.origin}${url}` : url;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Upload Dropzone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/60 px-6 py-7 text-center transition hover:border-indigo-500 hover:bg-slate-900"
      >
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        ) : (
          <UploadCloud className="h-8 w-8 text-indigo-400" />
        )}
        <div className="mt-2 text-sm font-bold text-slate-100">
          {uploading ? 'Đang nén WebP & tải ảnh lên...' : 'Kéo thả ảnh vào đây hoặc Click để tải lên'}
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Tự động tối ưu nén sang <strong>WebP</strong> siêu nhẹ •{' '}
          {token ? 'Lưu Cloud Cloudflare D1 + CDN Cache' : 'Chế độ Local (Đăng nhập để lưu Cloud)'}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setTab('uploads')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
            tab === 'uploads' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ImagePlus className="h-3.5 w-3.5" /> Ảnh của tôi ({assets.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('stock')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
            tab === 'stock' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Kho Stock miễn phí ({STOCK_LIBRARY.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('ai')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
            tab === 'ai' ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5" /> Tạo ảnh AI (Flux)
        </button>
      </div>

      {tab === 'ai' && (
        <form onSubmit={handleGenerateAiImage} className="space-y-3 rounded-2xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-4">
          <div className="text-xs font-extrabold text-white">
            ✨ Sinh ảnh quảng cáo & Banner bằng Cloudflare Workers AI (Flux-1-Schnell)
          </div>
          <textarea
            rows={3}
            required
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Mô tả ảnh bằng tiếng Anh hoặc tiếng Việt (VD: Luxury skincare serum bottle on marble podium with warm sunlight, studio product photography)..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white outline-none focus:border-fuchsia-500"
          />
          <button
            type="submit"
            disabled={generatingAi}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50"
          >
            {generatingAi ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
            {generatingAi ? 'AI đang vẽ ảnh...' : 'Tạo ảnh & Lưu vào Kho Media'}
          </button>
        </form>
      )}

      {/* Uploads Grid */}
      {tab === 'uploads' && (
        <>
          {assets.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-xs text-slate-500">
              Chưa có ảnh tải lên. Hãy kéo thả ảnh vào khung phía trên hoặc chọn ảnh từ tab Kho Stock miễn phí.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
                >
                  <div className="relative h-28 bg-slate-950">
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-slate-950/70 opacity-0 transition group-hover:opacity-100">
                      {onSelectUrl && (
                        <button
                          type="button"
                          onClick={() => onSelectUrl(asset.url)}
                          className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
                        >
                          Chọn ảnh
                        </button>
                      )}
                      <button
                        type="button"
                        title="Copy URL"
                        onClick={() => copyUrl(asset.id, asset.url)}
                        className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                      >
                        {copiedId === asset.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Xóa ảnh"
                        onClick={() => handleDelete(asset.id)}
                        className="rounded-lg bg-rose-600/80 p-1.5 text-white hover:bg-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-2">
                    <div className="truncate text-[11px] font-semibold text-slate-200">
                      {asset.name}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {(asset.sizeBytes / 1024).toFixed(0)} KB • WebP
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Stock Grid */}
      {tab === 'stock' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {STOCK_LIBRARY.map((item) => (
            <div
              key={item.url}
              className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            >
              <div className="relative h-28 bg-slate-950">
                <img src={item.url} alt={item.label} className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-slate-950/70 opacity-0 transition group-hover:opacity-100">
                  {onSelectUrl ? (
                    <button
                      type="button"
                      onClick={() => onSelectUrl(item.url)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
                    >
                      Dùng ảnh này
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => copyUrl(item.url, item.url)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-700"
                    >
                      {copiedId === item.url ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" /> Đã copy
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy link
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
              <div className="p-2">
                <div className="truncate text-[11px] font-semibold text-slate-200">{item.label}</div>
                <div className="text-[10px] text-indigo-400">{item.category}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface AssetManagerModalProps {
  open: boolean;
  onClose: () => void;
  onSelectUrl: (url: string) => void;
}

export const AssetManagerModal: React.FC<AssetManagerModalProps> = ({
  open,
  onClose,
  onSelectUrl,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-white">Kho Media (Asset Manager)</h2>
            <p className="text-xs text-slate-400">
              Tải ảnh từ máy tính (tự nén WebP) hoặc chọn nhanh từ kho Stock chất lượng cao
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
        <div className="flex-1 overflow-y-auto p-5">
          <AssetManagerPanel
            onSelectUrl={(url) => {
              onSelectUrl(url);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
