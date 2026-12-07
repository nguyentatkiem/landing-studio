import React, { useMemo, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  GitBranch,
  GraduationCap,
  LayoutGrid,
  Mail,
  MessageSquare,
  Send,
  Split,
  Tag,
  Trash2,
  Webhook,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { WorkflowStep, WorkflowStepType } from '@landing-studio/core';

interface WorkflowFlowCanvasProps {
  triggerLabel: string;
  nodes: WorkflowStep[];
  activeStepId?: string | null;
  onUpdateNode: (id: string, patch: Partial<WorkflowStep>) => void;
  onDeleteNode: (id: string) => void;
}

const NODE_W = 240;
const NODE_H = 84;

const TYPE_STYLE: Record<
  WorkflowStepType,
  { border: string; bg: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  condition: { border: '#f59e0b', bg: 'rgba(245,158,11,0.12)', badge: 'IF / ELSE', icon: GitBranch },
  wait_delay: { border: '#a855f7', bg: 'rgba(168,85,247,0.12)', badge: 'WAIT DELAY', icon: Clock },
  ab_split: { border: '#ec4899', bg: 'rgba(236,72,153,0.12)', badge: 'A/B 50/50', icon: Split },
  auto_enroll_lms: { border: '#8b5cf6', bg: 'rgba(139,92,246,0.14)', badge: 'LMS ENROLL', icon: GraduationCap },
  ai_lead_score: { border: '#d946ef', bg: 'rgba(217,70,239,0.12)', badge: 'WORKERS AI', icon: Bot },
  crm_update_status: { border: '#10b981', bg: 'rgba(16,185,129,0.12)', badge: 'CRM STATUS', icon: Tag },
  crm_add_note: { border: '#6366f1', bg: 'rgba(99,102,241,0.12)', badge: 'CRM NOTE', icon: MessageSquare },
  telegram_alert: { border: '#0ea5e9', bg: 'rgba(14,165,233,0.12)', badge: 'TELEGRAM', icon: Send },
  email_resend: { border: '#7c3aed', bg: 'rgba(124,58,237,0.12)', badge: 'EMAIL', icon: Mail },
  zalo_zns: { border: '#06b6d4', bg: 'rgba(6,182,212,0.12)', badge: 'ZALO ZNS', icon: Zap },
  webhook_http: { border: '#f43f5e', bg: 'rgba(244,63,94,0.12)', badge: 'WEBHOOK', icon: Webhook },
};

function defaultPos(idx: number, branch?: 'main' | 'yes' | 'no'): { x: number; y: number } {
  const baseX = branch === 'yes' ? 80 : branch === 'no' ? 420 : 250;
  return { x: baseX, y: 145 + idx * 124 };
}

export const WorkflowFlowCanvas: React.FC<WorkflowFlowCanvasProps> = ({
  triggerLabel,
  nodes,
  activeStepId,
  onUpdateNode,
  onDeleteNode,
}) => {
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(nodes[0]?.id || null);
  const draggingRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const positioned = useMemo(
    () =>
      nodes.map((n, idx) => ({
        node: n,
        pos: n.position || defaultPos(idx, n.branch),
      })),
    [nodes]
  );

  const canvasHeight = Math.max(520, 220 + positioned.reduce((m, p) => Math.max(m, p.pos.y + 120), 280));
  const triggerPos = { x: 250, y: 24 };

  const handleAutoLayout = () => {
    nodes.forEach((n, idx) => {
      onUpdateNode(n.id, { position: defaultPos(idx, n.branch) });
    });
  };

  const handlePointerDown = (e: React.PointerEvent, id: string, pos: { x: number; y: number }) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(id);
    draggingRef.current = { id, startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = draggingRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / zoom;
    const dy = (e.clientY - d.startY) / zoom;
    onUpdateNode(d.id, {
      position: {
        x: Math.max(16, Math.min(640, Math.round(d.origX + dx))),
        y: Math.max(120, Math.round(d.origY + dy)),
      },
    });
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  // Build SVG Bezier edges connecting Trigger -> Nodes (with branch awareness)
  const edges = useMemo(() => {
    const list: Array<{ x1: number; y1: number; x2: number; y2: number; color: string; label?: string }> = [];
    if (positioned.length === 0) return list;

    // Trigger -> First node
    const first = positioned[0];
    list.push({
      x1: triggerPos.x + NODE_W / 2,
      y1: triggerPos.y + 72,
      x2: first.pos.x + NODE_W / 2,
      y2: first.pos.y,
      color: '#6366f1',
    });

    for (let i = 0; i < positioned.length - 1; i += 1) {
      const curr = positioned[i];
      const next = positioned[i + 1];
      const isBranchNode = curr.node.type === 'condition' || curr.node.type === 'ab_split';
      const edgeColor =
        next.node.branch === 'no'
          ? '#f43f5e'
          : next.node.branch === 'yes' || isBranchNode
          ? '#10b981'
          : '#64748b';
      const edgeLabel =
        next.node.branch === 'no'
          ? 'SAI / Nhánh B'
          : next.node.branch === 'yes'
          ? 'ĐÚNG / Nhánh A'
          : isBranchNode
          ? 'ĐẠT ✓'
          : undefined;

      list.push({
        x1: curr.pos.x + NODE_W / 2,
        y1: curr.pos.y + NODE_H,
        x2: next.pos.x + NODE_W / 2,
        y2: next.pos.y,
        color: edgeColor,
        label: edgeLabel,
      });
    }
    return list;
  }, [positioned]);

  const selectedNode = nodes.find((n) => n.id === selectedId) || null;

  return (
    <div className="space-y-3">
      {/* Canvas Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs">
        <span className="font-bold text-slate-300">
          🗺️ Kéo thả tự do các Node trên bảng vẽ • Hỗ trợ rẽ nhánh Đúng/Sai & Wait Delay
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            title="Thu nhỏ"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[11px] font-bold text-indigo-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            title="Phóng to"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleAutoLayout}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:border-indigo-500"
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Căn đều
          </button>
        </div>
      </div>

      {/* Interactive Node Graph Canvas */}
      <div
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative overflow-auto rounded-2xl border border-slate-800 bg-slate-950"
        style={{
          height: 520,
          backgroundImage: 'radial-gradient(circle, rgba(148,163,184,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          style={{
            width: 820,
            height: canvasHeight,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
          }}
          className="relative"
        >
          {/* SVG Bezier Wires */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {edges.map((e, idx) => {
              const midY = (e.y1 + e.y2) / 2;
              const d = `M ${e.x1} ${e.y1} C ${e.x1} ${midY}, ${e.x2} ${midY}, ${e.x2} ${e.y2}`;
              return (
                <g key={idx}>
                  <path d={d} fill="none" stroke={e.color} strokeWidth={2.5} strokeDasharray={e.label ? '6 3' : undefined} />
                  <circle cx={e.x2} cy={e.y2} r={4} fill={e.color} />
                  {e.label && (
                    <text
                      x={(e.x1 + e.x2) / 2 + 8}
                      y={midY}
                      fill={e.color}
                      fontSize="10"
                      fontWeight="800"
                    >
                      {e.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Trigger Node */}
          <div
            style={{ left: triggerPos.x, top: triggerPos.y, width: NODE_W }}
            className="absolute rounded-2xl border-2 border-indigo-500 bg-indigo-950/90 p-3 shadow-xl shadow-indigo-500/20"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-black text-amber-300 uppercase">
              <Zap className="h-3.5 w-3.5" /> TRIGGER KHỞI PHÁT
            </div>
            <div className="mt-1 truncate text-xs font-extrabold text-white">{triggerLabel}</div>
          </div>

          {/* Draggable Action / Condition / Wait Nodes */}
          {positioned.map(({ node, pos }, idx) => {
            const st = TYPE_STYLE[node.type] || TYPE_STYLE.condition;
            const Icon = st.icon;
            const isSelected = node.id === selectedId;
            const isLiveHit = node.id === activeStepId;
            return (
              <div
                key={node.id}
                onPointerDown={(e) => handlePointerDown(e, node.id, pos)}
                style={{
                  left: pos.x,
                  top: pos.y,
                  width: NODE_W,
                  minHeight: NODE_H,
                  borderColor: isLiveHit ? '#10b981' : isSelected ? '#ffffff' : st.border,
                  backgroundColor: st.bg,
                }}
                className={`absolute cursor-grab select-none rounded-2xl border-2 p-3 backdrop-blur-md transition-shadow active:cursor-grabbing ${
                  isLiveHit ? 'shadow-xl shadow-emerald-500/40 ring-2 ring-emerald-400' : 'shadow-lg'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 text-[9px] font-black tracking-wider text-slate-200 uppercase">
                    <Icon className="h-3 w-3" /> #{idx + 1} {st.badge}
                  </span>
                  <div className="flex items-center gap-1">
                    <select
                      value={node.branch || 'main'}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateNode(node.id, { branch: e.target.value as 'main' | 'yes' | 'no' })
                      }
                      className="rounded bg-slate-950/80 px-1 py-0.5 text-[9px] font-bold text-slate-300 outline-none"
                    >
                      <option value="main">Trục chính</option>
                      <option value="yes">Nhánh ĐÚNG</option>
                      <option value="no">Nhánh SAI</option>
                    </select>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onDeleteNode(node.id)}
                      className="rounded p-0.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="mt-1.5 truncate text-xs font-extrabold text-white">{node.label}</div>
                <div className="mt-1 truncate font-mono text-[10px] text-slate-400">
                  {Object.values(node.config || {}).filter(Boolean).join(' • ') || 'Click để chỉnh cấu hình'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Selected Node Label Editor */}
      {selectedNode && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
          <span className="font-black text-indigo-300">Đang chọn Node:</span>
          <input
            type="text"
            value={selectedNode.label}
            onChange={(e) => onUpdateNode(selectedNode.id, { label: e.target.value })}
            className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-indigo-500"
          />
        </div>
      )}
    </div>
  );
};
