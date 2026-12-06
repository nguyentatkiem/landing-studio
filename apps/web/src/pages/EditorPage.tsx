import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CheckCircle2, ExternalLink, GripVertical, Layers } from 'lucide-react';
import {
  STARTER_SECTIONS,
  canAcceptChildren,
  findParentAndIndex,
  useEditorStore,
  useWorkspaceStore,
  type BlockType,
} from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';
import { downloadTextFile, exportPageToHtml, exportPageToJson } from '@landing-studio/exporter';
import { LeftSidebar } from '../components/editor/LeftSidebar';
import { RightInspector } from '../components/editor/RightInspector';
import { TopToolbar } from '../components/editor/TopToolbar';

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
            Kéo thả bất kỳ <strong>Khối dựng sẵn</strong> (Hero, Tính năng, Bảng giá, Form) hoặc{' '}
            <strong>Block</strong> nào từ thanh bên trái vào đây.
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

  const getProjectById = useWorkspaceStore((s) => s.getProjectById);
  const saveProject = useWorkspaceStore((s) => s.saveProject);
  const publishProject = useWorkspaceStore((s) => s.publishProject);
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
    }, 3800);
  };

  // Load project from SaaS workspace
  useEffect(() => {
    if (!id) return;
    const found = getProjectById(id);
    if (!found) {
      navigate('/');
      return;
    }
    loadDocument(found);
  }, [id, getProjectById, loadDocument, navigate]);

  const handleSave = () => {
    const current = useEditorStore.getState().doc;
    saveProject(current);
    markSaved();
    showToast('Đã lưu thay đổi vào Workspace');
  };

  const handlePublish = () => {
    const current = useEditorStore.getState().doc;
    const publishedDoc = { ...current, status: 'published' as const };
    saveProject(publishedDoc);
    publishProject(current.id, 'published');
    loadDocument(publishedDoc);
    showToast('Xuất bản thành công! Trang đã sẵn sàng.', `/p/${publishedDoc.slug}`);
  };

  // Global keyboard shortcuts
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

      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
        return;
      }

      if (isEditingInput) return;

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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, undo, redo, duplicateBlock, deleteBlock]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as any;
    if (data?.label) {
      setActiveDragLabel(data.label);
    } else if (data?.kind === 'canvas-node') {
      setActiveDragLabel(`Di chuyển ${data.blockType}`);
    } else {
      setActiveDragLabel('Block');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragLabel(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as any;
    const overData = over.data.current as any;
    const currentRoot = useEditorStore.getState().doc.root;

    // 1. Palette Starter Section dropped
    if (activeData?.kind === 'palette-section') {
      const preset = STARTER_SECTIONS.find((s) => s.id === activeData.presetId);
      if (!preset) return;
      if (overData?.kind === 'canvas-node') {
        const lookup = findParentAndIndex(currentRoot, overData.nodeId);
        if (lookup && lookup.parent === null) {
          addBlockNode(preset.build(), null, lookup.index + 1);
          return;
        }
      }
      addBlockNode(preset.build(), null);
      return;
    }

    // 2. Palette Block dropped
    if (activeData?.kind === 'palette-block') {
      const blockType = activeData.blockType as BlockType;
      if (overData?.kind === 'container-dropzone') {
        addBlock(blockType, overData.parentId, 0);
        return;
      }
      if (overData?.kind === 'root-dropzone') {
        addBlock(blockType, null);
        return;
      }
      if (overData?.kind === 'canvas-node') {
        if (overData.acceptsChildren && blockType !== 'section') {
          addBlock(blockType, overData.nodeId);
          return;
        }
        const lookup = findParentAndIndex(currentRoot, overData.nodeId);
        if (lookup) {
          addBlock(blockType, lookup.parent?.id ?? null, lookup.index + 1);
          return;
        }
      }
      addBlock(blockType, null);
      return;
    }

    // 3. Existing Canvas Node moved / reordered
    if (activeData?.kind === 'canvas-node') {
      const activeId = String(active.id);
      const overId = String(over.id);
      if (activeId === overId) return;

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

        // If dragging into a different container that accepts children and isn't a sibling reorder
        const sameParent = (activeLookup.parent?.id ?? null) === (overLookup.parent?.id ?? null);
        if (sameParent) {
          const targetIdx =
            activeLookup.index < overLookup.index ? overLookup.index + 1 : overLookup.index;
          moveBlock(activeId, overLookup.parent?.id ?? null, targetIdx);
        } else if (
          canAcceptChildren(overData.blockType) &&
          activeData.blockType !== 'section'
        ) {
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
        onSave={handleSave}
        onPublish={handlePublish}
        onExportHtml={() => {
          const html = exportPageToHtml(doc);
          downloadTextFile(`${doc.slug || 'landing-page'}.html`, html, 'text/html;charset=utf-8');
          showToast(`Đã xuất file ${doc.slug || 'landing-page'}.html`);
        }}
        onExportJson={() => {
          const json = exportPageToJson(doc);
          downloadTextFile(`${doc.slug || 'landing-page'}.json`, json, 'application/json;charset=utf-8');
          showToast('Đã xuất cấu trúc JSON');
        }}
        onImportJson={(content) => {
          const res = importJson(content);
          showToast(res.ok ? 'Đã import JSON thành công!' : `Lỗi import: ${res.error}`);
        }}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {!isPreview && <LeftSidebar />}

          {/* Center Canvas Workspace */}
          <main
            onClick={() => setSelectedId(null)}
            className="relative flex-1 overflow-y-auto bg-slate-900/95 p-6"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148,163,184,0.14) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            <div
              style={{
                fontFamily: `'${doc.theme.fontFamily}', system-ui, sans-serif`,
                backgroundColor: doc.theme.backgroundColor,
                color: doc.theme.textColor,
              }}
              className={`mx-auto min-h-[720px] overflow-x-clip rounded-xl shadow-2xl ring-1 ring-slate-700/70 transition-all duration-200 ${canvasWidthClass}`}
            >
              {isPreview ? (
                <div>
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
                        }}
                      />
                    ))}
                  </SortableContext>
                </RootCanvasDropZone>
              )}
            </div>
          </main>

          {!isPreview && <RightInspector />}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDragLabel ? (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-400 bg-indigo-600/95 px-3.5 py-2 text-xs font-bold text-white shadow-xl">
              <GripVertical className="h-3.5 w-3.5" />
              {activeDragLabel}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Toast Notification */}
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
