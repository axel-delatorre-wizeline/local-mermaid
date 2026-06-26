import { useEffect, useRef, useState, useCallback } from 'react';
import { useEditorStore } from './store/useEditorStore';
import Editor from './components/Editor';
import Preview, { PREVIEW_CONTAINER_ID } from './components/Preview';
import Splitter from './components/Splitter';
import StatusBar from './components/StatusBar';
import ErrorBanner from './components/ErrorBanner';
import NewFileModal from './components/NewFileModal';
import { saveCurrent, saveAs, basename, defaultMmdName } from './utils/fileOps';
import { exportSVG, exportPNG } from './utils/exportOps';

export default function App() {
  const [leftWidth, setLeftWidth] = useState(50);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const containerRef = useRef(null);

  const filePath = useEditorStore((s) => s.filePath);
  const isDirty = useEditorStore((s) => s.isDirty);
  const theme = useEditorStore((s) => s.theme);

  // --- Save flow (returns true if saved, false if canceled) -----------------
  const doSave = useCallback(async () => {
    const { content, filePath } = useEditorStore.getState();
    const res = await saveCurrent(filePath, content);
    if (res.canceled) return false;
    useEditorStore.getState().loadDocument({ content, filePath: res.filePath, dirty: false });
    return true;
  }, []);

  const doSaveAs = useCallback(async () => {
    const { content, filePath } = useEditorStore.getState();
    const res = await saveAs(content, defaultMmdName(filePath));
    if (res.canceled) return false;
    useEditorStore.getState().loadDocument({ content, filePath: res.filePath, dirty: false });
    return true;
  }, []);

  const openNew = useCallback(async () => {
    if (useEditorStore.getState().isDirty) {
      const proceed = window.confirm('You have unsaved changes. Discard them and create a new file?');
      if (!proceed) return;
    }
    setNewModalOpen(true);
  }, []);

  const handleNewType = useCallback((type, template) => {
    useEditorStore.getState().loadDocument({ content: template, filePath: null, dirty: true });
    setNewModalOpen(false);
  }, []);

  // --- Wire up main-process menu actions ------------------------------------
  useEffect(() => {
    if (!window.electronAPI) return;
    const unsubscribe = window.electronAPI.onMenuAction(async ({ action, payload }) => {
      switch (action) {
        case 'file:new':
          openNew();
          break;
        case 'file:opened': {
          const store = useEditorStore.getState();
          if (store.isDirty) {
            const proceed = window.confirm('You have unsaved changes. Discard them and open this file?');
            if (!proceed) return;
          }
          store.loadDocument({ content: payload.content, filePath: payload.filePath, dirty: false });
          break;
        }
        case 'file:save':
          await doSave();
          break;
        case 'file:saveAs':
          await doSaveAs();
          break;
        case 'export:svg': {
          const container = document.getElementById(PREVIEW_CONTAINER_ID);
          await exportSVG(container, useEditorStore.getState().filePath);
          break;
        }
        case 'export:png': {
          const container = document.getElementById(PREVIEW_CONTAINER_ID);
          await exportPNG(container, useEditorStore.getState().filePath, payload?.scale || 1);
          break;
        }
        case 'view:toggle-theme':
          useEditorStore.getState().toggleTheme();
          break;
        case 'view:zoom-in':
          useEditorStore.getState().zoomIn();
          break;
        case 'view:zoom-out':
          useEditorStore.getState().zoomOut();
          break;
        case 'view:zoom-reset':
          useEditorStore.getState().resetZoom();
          break;
        case 'app:close-request': {
          if (useEditorStore.getState().isDirty) {
            const proceed = window.confirm('You have unsaved changes. Quit without saving?');
            if (!proceed) return;
          }
          window.electronAPI.confirmClose();
          break;
        }
        default:
          break;
      }
    });
    return unsubscribe;
  }, [openNew, doSave, doSaveAs, handleNewType]);

  // --- Renderer-side keyboard shortcuts (FR-15) ------------------------------
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === 's' && e.shiftKey) { e.preventDefault(); doSaveAs(); }
      else if (k === 's') { e.preventDefault(); doSave(); }
      else if (k === 'n') { e.preventDefault(); openNew(); }
      else if (k === 'e') {
        e.preventDefault();
        const container = document.getElementById(PREVIEW_CONTAINER_ID);
        exportSVG(container, useEditorStore.getState().filePath);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doSave, doSaveAs, openNew]);

  // --- Apply theme class + window title (FR-14 dirty indicator) -------------
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const name = basename(filePath);
    const title = `${isDirty ? '● ' : ''}${name} — Local Mermaid`;
    document.title = title;
    if (window.electronAPI) window.electronAPI.setTitle(title);
  }, [filePath, isDirty]);

  // --- Drag & drop open (FR-01) ---------------------------------------------
  useEffect(() => {
    const onDrop = async (e) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const text = await file.text();
      const store = useEditorStore.getState();
      if (store.isDirty) {
        const proceed = window.confirm('You have unsaved changes. Discard them and open this file?');
        if (!proceed) return;
      }
      store.loadDocument({ content: text, filePath: file.path || null, dirty: false });
    };
    const onDragOver = (e) => e.preventDefault();
    window.addEventListener('drop', onDrop);
    window.addEventListener('dragover', onDragOver);
    return () => {
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('dragover', onDragOver);
    };
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--bg)] text-[var(--fg)]">
      <div ref={containerRef} className="flex-1 flex min-h-0">
        <div style={{ width: `${leftWidth}%` }} className="h-full min-w-0 border-r border-[var(--border)]">
          <Editor />
        </div>
        <Splitter onResize={setLeftWidth} containerRef={containerRef} />
        <div style={{ width: `${100 - leftWidth}%` }} className="h-full min-w-0">
          <Preview />
        </div>
      </div>
      <ErrorBanner />
      <StatusBar />
      <NewFileModal open={newModalOpen} onSelect={handleNewType} onCancel={() => setNewModalOpen(false)} />
    </div>
  );
}
