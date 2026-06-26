import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useEditorStore } from './store/useEditorStore';
import Editor from './components/Editor';
import Preview, { PREVIEW_CONTAINER_ID } from './components/Preview';
import Splitter from './components/Splitter';
import StatusBar from './components/StatusBar';
import ErrorBanner from './components/ErrorBanner';
import NewFileModal from './components/NewFileModal';
import SettingsModal from './components/SettingsModal';
import CommandPalette from './components/CommandPalette';
import TabBar from './components/TabBar';
import { saveCurrent, saveAs, basename, defaultMmdName } from './utils/fileOps';
import { exportSVG, exportPNG, copySVGToClipboard } from './utils/exportOps';

function previewContainer() {
  return document.getElementById(PREVIEW_CONTAINER_ID);
}

export default function App() {
  const [leftWidth, setLeftWidth] = useState(50);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const containerRef = useRef(null);

  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);
  const settings = useEditorStore((s) => s.settings);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const flash = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }, []);

  // --- Settings: load once, persist on change -------------------------------
  useEffect(() => {
    (async () => {
      if (!window.electronAPI) return;
      const stored = await window.electronAPI.getSettings();
      if (stored) {
        // Only adopt keys we know about; map legacy 'system' theme to light.
        const theme = stored.theme === 'dark' ? 'dark' : 'light';
        useEditorStore.getState().applySettings({ ...stored, theme });
      }
    })();
  }, []);

  const changeSettings = useCallback((patch) => {
    useEditorStore.getState().applySettings(patch);
    if (window.electronAPI) window.electronAPI.setSettings(patch);
  }, []);

  // --- Save flow (operates on the active tab) -------------------------------
  const doSave = useCallback(async () => {
    const tab = useEditorStore.getState().getActiveTab();
    const res = await saveCurrent(tab.filePath, tab.content);
    if (res.canceled) return false;
    useEditorStore.getState().markActiveSaved(res.filePath);
    return true;
  }, []);

  const doSaveAs = useCallback(async () => {
    const tab = useEditorStore.getState().getActiveTab();
    const res = await saveAs(tab.content, defaultMmdName(tab.filePath));
    if (res.canceled) return false;
    useEditorStore.getState().markActiveSaved(res.filePath);
    return true;
  }, []);

  const openNew = useCallback(() => setNewModalOpen(true), []);

  const handleNewType = useCallback((type, template) => {
    useEditorStore.getState().openInNewTab({ content: template, filePath: null, dirty: true });
    setNewModalOpen(false);
  }, []);

  const closeActiveTab = useCallback(() => {
    const tab = useEditorStore.getState().getActiveTab();
    if (tab.isDirty) {
      const ok = window.confirm(`"${basename(tab.filePath)}" has unsaved changes. Close anyway?`);
      if (!ok) return;
    }
    useEditorStore.getState().closeTab(tab.id);
  }, []);

  const doCopySVG = useCallback(async () => {
    const res = await copySVGToClipboard(previewContainer());
    flash(res.error ? res.error : 'SVG copied to clipboard');
  }, [flash]);

  const doExportSVG = useCallback(async () => {
    await exportSVG(previewContainer(), useEditorStore.getState().getActiveTab().filePath);
  }, []);

  const doExportPNG = useCallback(async (scale) => {
    await exportPNG(previewContainer(), useEditorStore.getState().getActiveTab().filePath, scale);
  }, []);

  const openFind = useCallback(() => {
    if (window.__openFind) window.__openFind();
  }, []);

  // --- Command palette command set (FR-19) ----------------------------------
  const commands = useMemo(() => [
    { id: 'new', title: 'New Diagram…', hint: '⌘N', run: openNew },
    { id: 'save', title: 'Save', hint: '⌘S', run: doSave },
    { id: 'saveAs', title: 'Save As…', hint: '⇧⌘S', run: doSaveAs },
    { id: 'closeTab', title: 'Close Tab', hint: '⌘W', run: closeActiveTab },
    { id: 'find', title: 'Find / Replace', hint: '⌘F', run: openFind },
    { id: 'copySvg', title: 'Copy Diagram as SVG', hint: '⇧⌘C', run: doCopySVG },
    { id: 'exportSvg', title: 'Export as SVG…', hint: '⌘E', run: doExportSVG },
    { id: 'exportPng1', title: 'Export as PNG (1x)…', run: () => doExportPNG(1) },
    { id: 'exportPng2', title: 'Export as PNG (2x)…', run: () => doExportPNG(2) },
    { id: 'exportPng3', title: 'Export as PNG (3x)…', run: () => doExportPNG(3) },
    { id: 'theme', title: 'Toggle Light / Dark Theme', hint: '⇧⌘L', run: () => changeSettings({ theme: useEditorStore.getState().settings.theme === 'light' ? 'dark' : 'light' }) },
    { id: 'prefs', title: 'Preferences…', hint: '⌘,', run: () => setSettingsOpen(true) },
    { id: 'zoomIn', title: 'Zoom In', run: () => useEditorStore.getState().zoomIn() },
    { id: 'zoomOut', title: 'Zoom Out', run: () => useEditorStore.getState().zoomOut() },
    { id: 'zoomReset', title: 'Reset Zoom', run: () => useEditorStore.getState().resetZoom() },
  ], [openNew, doSave, doSaveAs, closeActiveTab, openFind, doCopySVG, doExportSVG, doExportPNG, changeSettings]);

  // --- Wire up main-process menu actions ------------------------------------
  useEffect(() => {
    if (!window.electronAPI) return;
    return window.electronAPI.onMenuAction(async ({ action, payload }) => {
      switch (action) {
        case 'file:new': openNew(); break;
        case 'file:opened':
          useEditorStore.getState().openInNewTab({ content: payload.content, filePath: payload.filePath, dirty: false });
          break;
        case 'file:save': await doSave(); break;
        case 'file:saveAs': await doSaveAs(); break;
        case 'tab:close': closeActiveTab(); break;
        case 'edit:find': openFind(); break;
        case 'file:copySVG': await doCopySVG(); break;
        case 'export:svg': await doExportSVG(); break;
        case 'export:png': await doExportPNG(payload?.scale || 1); break;
        case 'app:preferences': setSettingsOpen(true); break;
        case 'app:commandPalette': setPaletteOpen((v) => !v); break;
        case 'view:toggle-theme':
          changeSettings({ theme: useEditorStore.getState().settings.theme === 'light' ? 'dark' : 'light' });
          break;
        case 'view:zoom-in': useEditorStore.getState().zoomIn(); break;
        case 'view:zoom-out': useEditorStore.getState().zoomOut(); break;
        case 'view:zoom-reset': useEditorStore.getState().resetZoom(); break;
        case 'app:close-request': {
          const dirty = useEditorStore.getState().tabs.some((t) => t.isDirty);
          if (dirty && !window.confirm('You have unsaved changes in one or more tabs. Quit without saving?')) return;
          window.electronAPI.confirmClose();
          break;
        }
        default: break;
      }
    });
  }, [openNew, doSave, doSaveAs, closeActiveTab, openFind, doCopySVG, doExportSVG, doExportPNG, changeSettings]);

  // Keyboard shortcuts (FR-15) are owned by the native menu accelerators in
  // electron/main.js, which dispatch the same menu actions handled above.
  // This avoids double-firing from a parallel renderer keydown listener.
  // CodeMirror keeps its own in-editor shortcuts (e.g. Cmd+F) which are
  // idempotent with the menu's Find action.

  // --- Auto-save active tab (FR-11) -----------------------------------------
  useEffect(() => {
    const interval = settings.autoSaveInterval;
    if (!interval) return;
    const id = setInterval(async () => {
      const tab = useEditorStore.getState().getActiveTab();
      if (tab.isDirty && tab.filePath) {
        await saveCurrent(tab.filePath, tab.content);
        useEditorStore.getState().markActiveSaved(tab.filePath);
      }
    }, interval * 1000);
    return () => clearInterval(id);
  }, [settings.autoSaveInterval]);

  // --- Theme class + window title (FR-14) -----------------------------------
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  useEffect(() => {
    const title = `${activeTab.isDirty ? '● ' : ''}${basename(activeTab.filePath)} — Local Mermaid`;
    document.title = title;
    if (window.electronAPI) window.electronAPI.setTitle(title);
  }, [activeTab.filePath, activeTab.isDirty]);

  // --- Drag & drop open → new tab (FR-01) -----------------------------------
  useEffect(() => {
    const onDrop = async (e) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const text = await file.text();
      useEditorStore.getState().openInNewTab({ content: text, filePath: file.path || null, dirty: false });
    };
    const onDragOver = (e) => e.preventDefault();
    window.addEventListener('drop', onDrop);
    window.addEventListener('dragover', onDragOver);
    return () => {
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('dragover', onDragOver);
    };
  }, []);

  const editorKey = `${activeTabId}-${settings.theme}-${settings.editorFontFamily}-${settings.editorFontSize}`;

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--bg)] text-[var(--fg)]">
      <TabBar onNew={openNew} />
      <div ref={containerRef} className="flex-1 flex min-h-0">
        <div style={{ width: `${leftWidth}%` }} className="h-full min-w-0 border-r border-[var(--border)]">
          <Editor key={editorKey} />
        </div>
        <Splitter onResize={setLeftWidth} containerRef={containerRef} />
        <div style={{ width: `${100 - leftWidth}%` }} className="h-full min-w-0">
          <Preview />
        </div>
      </div>
      <ErrorBanner />
      <StatusBar />

      <NewFileModal open={newModalOpen} onSelect={handleNewType} onCancel={() => setNewModalOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} onChange={changeSettings} />
      <CommandPalette open={paletteOpen} commands={commands} onClose={() => setPaletteOpen(false)} />

      {toast && (
        <div className="fixed bottom-9 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded bg-black/80 text-white text-xs shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
