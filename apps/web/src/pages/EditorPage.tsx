import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CheckCircle2, ExternalLink, GripVertical, Layers } from 'lucide-react';
import {
  STARTER_SECTIONS,
  canAcceptChildren,
  findNodeById,
  findParentAndIndex,
  resolveFreeformBox,
  useEditorStore,
  useWorkspaceStore,
  type BlockNode,
  type BlockType,
  type PageDocument,
} from '@landing-studio/core';
import { BlockNodeRenderer, ConversionWidgetsOverlay } from '@landing-studio/blocks';
import { LeftSidebar } from '../components/editor/LeftSidebar';
import { RightInspector } from '../components/editor/RightInspector';
import { TopToolbar } from '../components/editor/TopToolbar';
import { MarketingSettingsModal } from '../components/editor/MarketingSettingsModal';
import { AbTestModal } from '../components/editor/AbTestModal';
import { ExportCodeModal } from '../components/editor/ExportCodeModal';
import { CanvasContextMenu } from '../components/editor/CanvasContextMenu';
import { CommandPaletteModal } from '../components/editor/CommandPaletteModal';
import { PageAuditModal } from '../components/editor/PageAuditModal';
import { BrandKitModal } from '../components/editor/BrandKitModal';
import { AiCopilotModal } from '../components/editor/AiCopilotModal';
import { QrShareModal } from '../components/QrShareModal';
import { AssetManagerModal } from '../components/AssetManagerModal';
import { saasApi } from '../lib/api';

function findTopLevelIndex(root: BlockNode[], targetId: string): number {
  const contains = (node: BlockNode): boolean =>
    node.id === targetId || Boolean(node.children?.some(contains));
  return root.findIndex(contains);
}

const smartCollisionDetection: CollisionDetection = (args) => {
  const activeData = args.active.data.current as any;
  const isDraggingLayer = activeData?.kind === 'layer-node';
  const isDraggingSection =
    activeData?.kind === 'palette-section' ||
    ((activeData?.kind === 'palette-block' || activeData?.kind === 'canvas-node') &&
      (activeData?.blockType === 'section' || activeData?.blockType === 'navbar'));

  const rankHits = (hits: ReturnType<typeof pointerWithin>) => {
    if (isDraggingLayer) {
      const layerHits = hits.filter(
        (c) => (c.data?.droppableContainer?.data?.current as any)?.kind === 'layer-node'
      );
      if (layerHits.length > 0) {
        return [...layerHits].sort((a, b) => {
          const ra = a.data?.droppableContainer?.rect?.current;
          const rb = b.data?.droppableContainer?.rect?.current;
          return (ra ? ra.height : 9999) - (rb ? rb.height : 9999);
        });
      }
      return [];
    }

    const specific = hits.filter(
      (c) => c.id !== 'dropzone:root' && c.id !== 'dropzone:viewport'
    );
    if (specific.length === 0) return hits;

    if (isDraggingSection) {
      const sectionHits = specific.filter((c) => {
        const d = c.data?.droppableContainer?.data?.current as any;
        return d?.kind === 'canvas-node' && (d?.blockType === 'section' || d?.blockType === 'navbar');
      });
      if (sectionHits.length > 0) return sectionHits;
      return specific;
    }

    // For regular inner blocks: prefer container-dropzone, then smallest (innermost) node
    return [...specific].sort((a, b) => {
      const da = a.data?.droppableContainer?.data?.current as any;
      const db = b.data?.droppableContainer?.data?.current as any;
      if (da?.kind === 'container-dropzone' && db?.kind !== 'container-dropzone') return -1;
      if (db?.kind === 'container-dropzone' && da?.kind !== 'container-dropzone') return 1;
      const ra = a.data?.droppableContainer?.rect?.current;
      const rb = b.data?.droppableContainer?.rect?.current;
      const areaA = ra ? ra.width * ra.height : Number.MAX_SAFE_INTEGER;
      const areaB = rb ? rb.width * rb.height : Number.MAX_SAFE_INTEGER;
      return areaA - areaB;
    });
  };

  const pointerHits = pointerWithin(args);
  if (pointerHits.length > 0) return rankHits(pointerHits);

  const rectHits = rectIntersection(args);
  if (rectHits.length > 0) return rankHits(rectHits);

  return [];
};

function CanvasViewportDropArea({
  children,
  onBackgroundClick,
}: {
  children: React.ReactNode;
  onBackgroundClick: () => void;
}) {
  const { setNodeRef } = useDroppable({
    id: 'dropzone:viewport',
    data: { kind: 'root-dropzone' },
  });
  return (
    <main
      ref={setNodeRef}
      onClick={onBackgroundClick}
      className="relative flex-1 overflow-y-auto bg-slate-900/95 p-6"
      style={{
        backgroundImage:
          'radial-gradient(circle, rgba(148,163,184,0.14) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {children}
    </main>
  );
}

function RootCanvasDropZone({ children, isEmpty }: { children: React.ReactNode; isEmpty: boolean }) {
  const { isOver, setNodeRef } = useDroppable({
    id: 'dropzone:root',
    data: { kind: 'root-dropzone' },
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[680px] w-full transition ${
        isOver && isEmpty ? 'bg-indigo-50/70 ring-2 ring-indigo-500 ring-inset' : ''
      }`}
    >
      {children}
      {isEmpty && (
        <div className="flex min-h-[540px] flex-col items-center justify-center p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
            <Layers className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-800">
            Bắt đầu thiết kế Landing Page của bạn
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            Kéo thả bất kỳ trong số <strong>38 Khối dựng sẵn</strong> hoặc{' '}
            <strong>38 Block lõi</strong> (bao gồm Lịch Đặt Hẹn, VietQR, AI Copilot) từ thanh bên trái vào đây.
          </p>
        </div>
      )}
    </div>
  );
}

export const EditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; link?: string } | null>(null);
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const [abTestOpen, setAbTestOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [brandKitOpen, setBrandKitOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; nodeId: string } | null>(null);
  const assetCallbackRef = useRef<((url: string) => void) | null>(null);

  const token = useWorkspaceStore((s) => s.token);
  const savedBlocks = useWorkspaceStore((s) => s.savedBlocks);
  const getProjectById = useWorkspaceStore((s) => s.getProjectById);
  const saveProject = useWorkspaceStore((s) => s.saveProject);
  const publishProject = useWorkspaceStore((s) => s.publishProject);
  const saveCustomBlock = useWorkspaceStore((s) => s.saveCustomBlock);
  const addLead = useWorkspaceStore((s) => s.addLead);

  const doc = useEditorStore((s) => s.doc);
  const selectedId = useEditorStore((s) => s.selectedId);
  const hoveredId = useEditorStore((s) => s.hoveredId);
  const viewport = useEditorStore((s) => s.viewport);
  const isPreview = useEditorStore((s) => s.isPreview);

  const loadDocument = useEditorStore((s) => s.loadDocument);
  const setSelectedId = useEditorStore((s) => s.setSelectedId);
  const setHoveredId = useEditorStore((s) => s.setHoveredId);
  const addBlock = useEditorStore((s) => s.addBlock);
  const addBlockNode = useEditorStore((s) => s.addBlockNode);
  const moveBlock = useEditorStore((s) => s.moveBlock);
  const moveBlockStep = useEditorStore((s) => s.moveBlockStep);
  const updateBlockProps = useEditorStore((s) => s.updateBlockProps);
  const updateBlockStyle = useEditorStore((s) => s.updateBlockStyle);
  const updateBlockFreeform = useEditorStore((s) => s.updateBlockFreeform);
  const autoArrangeMobileFreeform = useEditorStore((s) => s.autoArrangeMobileFreeform);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const importJson = useEditorStore((s) => s.importJson);
  const markSaved = useEditorStore((s) => s.markSaved);

  const showToast = (text: string, link?: string) => {
    setToast({ text, link });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  };

  // Load project from SaaS workspace
  useEffect(() => {
    if (!id) return;
    const found = getProjectById(id);
    if (!found) {
      navigate('/dashboard');
      return;
    }
    loadDocument(found);
  }, [id, getProjectById, loadDocument, navigate]);

  const handleSave = async () => {
    const current = useEditorStore.getState().doc;
    saveProject(current);
    markSaved();
    if (token) {
      try {
        const res = await saasApi.upsertPage(current);
        saveProject(res.page);
        showToast('Đã đồng bộ lưu lên Cloudflare D1!');
      } catch (err) {
        showToast(err instanceof Error ? `Lưu cục bộ (Cloud lỗi: ${err.message})` : 'Đã lưu cục bộ');
      }
    } else {
      showToast('Đã lưu vào Workspace (Đăng nhập để đồng bộ Cloud)');
    }
  };

  const handlePublish = async () => {
    const current = useEditorStore.getState().doc;
    let publishedDoc: PageDocument = { ...current, status: 'published' };
    saveProject(publishedDoc);
    publishProject(current.id, 'published');
    loadDocument(publishedDoc);

    if (token) {
      try {
        const res = await saasApi.upsertPage(publishedDoc);
        publishedDoc = res.page;
        saveProject(publishedDoc);
        loadDocument(publishedDoc);
        showToast('Xuất bản toàn cầu lên Cloudflare D1 thành công!', `/p/${publishedDoc.slug}`);
        return;
      } catch (err) {
        showToast(
          err instanceof Error ? `Lỗi Cloud: ${err.message}` : 'Xuất bản cục bộ',
          `/p/${publishedDoc.slug}`
        );
        return;
      }
    }
    showToast('Xuất bản thành công (Chế độ trình duyệt hiện tại)', `/p/${publishedDoc.slug}`);
  };

  const handleSavePersonalBlock = async (node: BlockNode) => {
    const label = window.prompt('Đặt tên cho Khối cá nhân này:', node.name);
    if (!label) return;
    if (token) {
      try {
        const { block } = await saasApi.createSavedBlock({ name: label, node });
        saveCustomBlock(block.name, block.node, block.id);
        showToast(`Đã lưu "${block.name}" lên Cloud (tab Khối)`);
        return;
      } catch {
        // fallback local
      }
    }
    saveCustomBlock(label, node);
    showToast(`Đã lưu "${label}" vào Khối cá nhân (tab Khối)`);
  };

  // Phase 9: Debounced local auto-save every 3s when editing
  const isDirty = useEditorStore((s) => s.isDirty);
  useEffect(() => {
    if (!isDirty) return;
    const timer = window.setTimeout(() => {
      const current = useEditorStore.getState().doc;
      saveProject(current);
      const now = new Date();
      setLastAutoSavedAt(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [isDirty, doc, saveProject]);

  // Global keyboard shortcuts (Cmd+K, Cmd+S, Undo/Redo, Duplicate, Delete, Free-Form Nudge)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
        return;
      }
      if (isEditingInput) return;

      if (e.key === 'Escape') {
        setSelectedId(null);
        setContextMenu(null);
        return;
      }

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (mod && ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')) {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        duplicateBlock(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        deleteBlock(selectedId);
      } else if (
        selectedId &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        const state = useEditorStore.getState();
        const node = findNodeById(state.doc.root, selectedId);
        if (node?.freeform) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const box = resolveFreeformBox(node.freeform, state.viewport);
          const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
          const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
          updateBlockFreeform(selectedId, {
            x: Math.max(0, box.x + dx),
            y: Math.max(0, box.y + dy),
          });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, undo, redo, duplicateBlock, deleteBlock, updateBlockFreeform, setSelectedId, token]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as any;
    if (data?.label) setActiveDragLabel(data.label);
    else if (data?.kind === 'canvas-node') setActiveDragLabel(`Di chuyển ${data.blockType}`);
    else setActiveDragLabel('Block');
  };

  const scrollToNode = (nodeId: string) => {
    window.setTimeout(() => {
      const el = document.querySelector(`[data-ls-node-id="${nodeId}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragLabel(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as any;
    const overData = over.data.current as any;
    const currentRoot = useEditorStore.getState().doc.root;

    // 1. Saved Personal Block dropped
    if (activeData?.kind === 'palette-saved') {
      const saved = savedBlocks.find((b) => b.id === activeData.savedId);
      if (!saved) return;
      let newId: string;
      if (saved.node.type === 'section' || saved.node.type === 'navbar') {
        const topIdx =
          overData?.kind === 'canvas-node'
            ? findTopLevelIndex(currentRoot, overData.nodeId)
            : -1;
        newId = addBlockNode(saved.node, null, topIdx >= 0 ? topIdx + 1 : undefined);
      } else if (overData?.kind === 'canvas-node') {
        const lookup = findParentAndIndex(currentRoot, overData.nodeId);
        newId = lookup
          ? addBlockNode(saved.node, lookup.parent?.id ?? null, lookup.index + 1)
          : addBlockNode(saved.node, null);
      } else {
        newId = addBlockNode(saved.node, null);
      }
      scrollToNode(newId);
      showToast(`Đã thả khối cá nhân "${saved.name}" vào trang!`);
      return;
    }

    // 2. Palette Starter Section dropped (works even when dropped onto ANY inner child of a section!)
    if (activeData?.kind === 'palette-section') {
      const preset = STARTER_SECTIONS.find((s) => s.id === activeData.presetId);
      if (!preset) return;
      let insertIdx: number | undefined;
      if (overData?.kind === 'canvas-node') {
        const topIdx = findTopLevelIndex(currentRoot, overData.nodeId);
        if (topIdx >= 0) insertIdx = topIdx + 1;
      } else if (overData?.kind === 'container-dropzone' && overData.parentId) {
        const topIdx = findTopLevelIndex(currentRoot, overData.parentId);
        if (topIdx >= 0) insertIdx = topIdx + 1;
      }
      const newId = addBlockNode(preset.build(), null, insertIdx);
      scrollToNode(newId);
      showToast(`Đã chèn Section "${preset.label}" vào trang!`);
      return;
    }

    // 3. Palette Block dropped
    if (activeData?.kind === 'palette-block') {
      const blockType = activeData.blockType as BlockType;
      let newId: string;
      if (blockType === 'section' || blockType === 'navbar') {
        const topIdx =
          overData?.kind === 'canvas-node'
            ? findTopLevelIndex(currentRoot, overData.nodeId)
            : overData?.kind === 'container-dropzone' && overData.parentId
            ? findTopLevelIndex(currentRoot, overData.parentId)
            : -1;
        newId = addBlock(blockType, null, topIdx >= 0 ? topIdx + 1 : undefined);
      } else if (overData?.kind === 'container-dropzone') {
        newId = addBlock(blockType, overData.parentId, 0);
      } else if (overData?.kind === 'root-dropzone') {
        newId = addBlock(blockType, null);
      } else if (overData?.kind === 'canvas-node') {
        if (overData.acceptsChildren) {
          newId = addBlock(blockType, overData.nodeId);
        } else {
          const lookup = findParentAndIndex(currentRoot, overData.nodeId);
          newId = lookup
            ? addBlock(blockType, lookup.parent?.id ?? null, lookup.index + 1)
            : addBlock(blockType, null);
        }
      } else {
        newId = addBlock(blockType, null);
      }
      scrollToNode(newId);
      showToast(`Đã thêm khối "${activeData.label || blockType}"!`);
      return;
    }

    // 5. Layer Tree Node Reordered (Phase 37)
    if (activeData?.kind === 'layer-node' && overData?.kind === 'layer-node') {
      const activeNodeId = String(activeData.nodeId || '');
      const overNodeId = String(overData.nodeId || '');
      if (!activeNodeId || !overNodeId || activeNodeId === overNodeId) return;

      if (activeData.blockType === 'section' || activeData.blockType === 'navbar') {
        const activeTopIdx = findTopLevelIndex(currentRoot, activeNodeId);
        const overTopIdx = findTopLevelIndex(currentRoot, overNodeId);
        if (activeTopIdx >= 0 && overTopIdx >= 0 && activeTopIdx !== overTopIdx) {
          const targetIdx = activeTopIdx < overTopIdx ? overTopIdx + 1 : overTopIdx;
          moveBlock(activeNodeId, null, targetIdx);
          scrollToNode(activeNodeId);
          showToast('Đã sắp xếp lại thứ tự Layer!');
        }
        return;
      }

      const activeLookup = findParentAndIndex(currentRoot, activeNodeId);
      const overLookup = findParentAndIndex(currentRoot, overNodeId);
      if (!activeLookup || !overLookup) return;

      const sameParent = (activeLookup.parent?.id ?? null) === (overLookup.parent?.id ?? null);
      if (sameParent) {
        const targetIdx =
          activeLookup.index < overLookup.index ? overLookup.index + 1 : overLookup.index;
        moveBlock(activeNodeId, overLookup.parent?.id ?? null, targetIdx);
      } else if (canAcceptChildren(overData.blockType)) {
        moveBlock(activeNodeId, overNodeId);
      } else {
        moveBlock(activeNodeId, overLookup.parent?.id ?? null, overLookup.index);
      }
      scrollToNode(activeNodeId);
      showToast('Đã sắp xếp lại thứ tự Layer!');
      return;
    }

    // 4. Existing Canvas Node moved / reordered
    if (activeData?.kind === 'canvas-node') {
      const activeId = String(active.id);
      const overId = String(over.id);
      if (activeId === overId) return;

      if (activeData.blockType === 'section' || activeData.blockType === 'navbar') {
        const activeTopIdx = findTopLevelIndex(currentRoot, activeId);
        const overTopIdx =
          overData?.kind === 'canvas-node'
            ? findTopLevelIndex(currentRoot, overData.nodeId)
            : -1;
        if (activeTopIdx >= 0 && overTopIdx >= 0 && activeTopIdx !== overTopIdx) {
          const targetIdx = activeTopIdx < overTopIdx ? overTopIdx + 1 : overTopIdx;
          moveBlock(activeId, null, targetIdx);
        }
        return;
      }

      if (overData?.kind === 'container-dropzone') {
        moveBlock(activeId, overData.parentId, 0);
        return;
      }
      if (overData?.kind === 'root-dropzone') {
        moveBlock(activeId, null);
        return;
      }
      if (overData?.kind === 'canvas-node') {
        const activeLookup = findParentAndIndex(currentRoot, activeId);
        const overLookup = findParentAndIndex(currentRoot, overId);
        if (!activeLookup || !overLookup) return;

        const sameParent = (activeLookup.parent?.id ?? null) === (overLookup.parent?.id ?? null);
        if (sameParent) {
          const targetIdx =
            activeLookup.index < overLookup.index ? overLookup.index + 1 : overLookup.index;
          moveBlock(activeId, overLookup.parent?.id ?? null, targetIdx);
        } else if (canAcceptChildren(overData.blockType)) {
          moveBlock(activeId, overId);
        } else {
          moveBlock(activeId, overLookup.parent?.id ?? null, overLookup.index);
        }
      }
    }
  };

  const canvasWidthClass =
    viewport === 'mobile'
      ? 'w-[390px]'
      : viewport === 'tablet'
      ? 'w-[768px]'
      : 'w-full max-w-[1280px]';

  const rootIds = doc.root.map((n) => n.id);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <TopToolbar
        lastAutoSavedAt={lastAutoSavedAt}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenCopilot={() => setCopilotOpen(true)}
        onOpenAudit={() => setAuditOpen(true)}
        onOpenBrandKit={() => setBrandKitOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onOpenMarketing={() => setMarketingOpen(true)}
        onOpenAbTest={() => setAbTestOpen(true)}
        onOpenExportCode={() => setExportOpen(true)}
        onSave={handleSave}
        onPublish={handlePublish}
        onImportJson={(content) => {
          const res = importJson(content);
          showToast(res.ok ? 'Đã import JSON thành công!' : `Lỗi import: ${res.error}`);
        }}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={smartCollisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {!isPreview && <LeftSidebar />}

          <CanvasViewportDropArea onBackgroundClick={() => setSelectedId(null)}>
            <div
              data-ls-canvas="true"
              style={{
                fontFamily: `'${doc.theme.fontFamily}', system-ui, sans-serif`,
                backgroundColor: doc.theme.backgroundColor,
                color: doc.theme.textColor,
              }}
              className={`mx-auto min-h-[720px] overflow-x-clip rounded-xl shadow-2xl ring-1 ring-slate-700/70 transition-all duration-200 ${canvasWidthClass}`}
            >
              {isPreview ? (
                <div className="relative">
                  <ConversionWidgetsOverlay
                    doc={doc}
                    previewMode={true}
                    onFormSubmit={(data) => {
                      addLead(doc.id, doc.name, data);
                      showToast('Đã lưu Lead từ Popup vào Dashboard!');
                    }}
                  />
                  {doc.root.map((node) => (
                    <BlockNodeRenderer
                      key={node.id}
                      node={node}
                      viewport={viewport}
                      theme={doc.theme}
                      isEditor={false}
                      onFormSubmit={(data) => {
                        addLead(doc.id, doc.name, data);
                        showToast('Đã lưu Lead mới vào Dashboard!');
                      }}
                    />
                  ))}
                </div>
              ) : (
                <RootCanvasDropZone isEmpty={doc.root.length === 0}>
                  <SortableContext items={rootIds} strategy={verticalListSortingStrategy}>
                    {doc.root.map((node) => (
                      <BlockNodeRenderer
                        key={node.id}
                        node={node}
                        viewport={viewport}
                        theme={doc.theme}
                        isEditor={true}
                        callbacks={{
                          selectedId,
                          hoveredId,
                          onSelect: setSelectedId,
                          onHover: setHoveredId,
                          onInlineTextChange: (nodeId, propKey, value) =>
                            updateBlockProps(nodeId, { [propKey]: value }),
                          onMoveStep: moveBlockStep,
                          onDuplicate: duplicateBlock,
                          onDelete: deleteBlock,
                          onUpdateFreeform: updateBlockFreeform,
                          onUpdateStyle: (nodeId, patch) => updateBlockStyle(nodeId, patch),
                          onAutoArrangeMobile: (secId) => {
                            autoArrangeMobileFreeform(secId);
                            showToast('Đã tự động dàn gọn toàn bộ khối cho màn hình Mobile!');
                          },
                          onContextMenu: (e, nodeId) =>
                            setContextMenu({ x: e.clientX, y: e.clientY, nodeId }),
                        }}
                      />
                    ))}
                  </SortableContext>
                </RootCanvasDropZone>
              )}
            </div>
          </CanvasViewportDropArea>

          {!isPreview && (
            <RightInspector
              onOpenAssetPicker={(cb) => {
                assetCallbackRef.current = cb;
                setAssetPickerOpen(true);
              }}
              onSavePersonalBlock={handleSavePersonalBlock}
            />
          )}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDragLabel ? (
            <div className="pointer-events-none flex items-center gap-2 rounded-xl border border-indigo-400 bg-indigo-600/95 px-3.5 py-2 text-xs font-bold text-white shadow-xl">
              <GripVertical className="h-3.5 w-3.5" />
              {activeDragLabel}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <MarketingSettingsModal
        open={marketingOpen}
        onClose={() => setMarketingOpen(false)}
        onOpenAssetPicker={(cb) => {
          assetCallbackRef.current = cb;
          setAssetPickerOpen(true);
        }}
        onNotify={(msg) => showToast(msg)}
      />

      <AbTestModal
        open={abTestOpen}
        onClose={() => setAbTestOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />

      <ExportCodeModal
        open={exportOpen}
        doc={doc}
        onClose={() => setExportOpen(false)}
      />

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSave={handleSave}
        onPublish={handlePublish}
        onOpenAudit={() => setAuditOpen(true)}
        onOpenBrandKit={() => setBrandKitOpen(true)}
        onOpenMarketing={() => setMarketingOpen(true)}
        onOpenAbTest={() => setAbTestOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onNotify={(msg) => showToast(msg)}
      />

      <PageAuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        onOpenMarketing={() => setMarketingOpen(true)}
        onNotify={(msg) => showToast(msg)}
      />

      <BrandKitModal
        open={brandKitOpen}
        onClose={() => setBrandKitOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />

      <AiCopilotModal
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        onToast={(msg) => showToast(msg)}
      />

      <QrShareModal page={shareOpen ? doc : null} onClose={() => setShareOpen(false)} />

      <CanvasContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onSavePersonalBlock={handleSavePersonalBlock}
        onNotify={(msg) => showToast(msg)}
      />

      <AssetManagerModal
        open={assetPickerOpen}
        onClose={() => setAssetPickerOpen(false)}
        onSelectUrl={(url) => assetCallbackRef.current?.(url)}
      />

      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900/95 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast.text}</span>
          {toast.link && (
            <a
              href={toast.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-500"
            >
              Mở trang <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};
