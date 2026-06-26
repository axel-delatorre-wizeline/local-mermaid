import { create } from 'zustand';
import { detectDiagramType } from '../utils/diagramTemplates';

const DEFAULT_CONTENT = `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do the thing]
    B -->|No| D[Stop]
    C --> D
`;

let tabSeq = 0;
function makeTab(overrides = {}) {
  const content = overrides.content ?? '';
  return {
    id: ++tabSeq,
    content,
    filePath: overrides.filePath ?? null,
    isDirty: overrides.isDirty ?? false,
    diagramType: detectDiagramType(content),
    error: null,
  };
}

const DEFAULT_SETTINGS = {
  theme: 'light', // 'light' | 'dark'
  previewTheme: 'default', // default | forest | dark | neutral | base
  editorFontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  editorFontSize: 14,
  autoSaveInterval: 0, // 0=off | 30 | 60 | 300 (seconds)
};

const firstTab = makeTab({ content: DEFAULT_CONTENT });

export const useEditorStore = create((set, get) => ({
  // --- Multi-tab document model (FR-18) ------------------------------------
  tabs: [firstTab],
  activeTabId: firstTab.id,

  // --- Global view state ---------------------------------------------------
  zoom: 1.0,
  settings: { ...DEFAULT_SETTINGS },

  // --- Selectors -----------------------------------------------------------
  getActiveTab: () => {
    const { tabs, activeTabId } = get();
    return tabs.find((t) => t.id === activeTabId) || tabs[0];
  },

  // --- Tab actions ---------------------------------------------------------
  _patchActive: (patch) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, ...patch } : t)),
    })),

  setContent: (content) =>
    set((s) => ({
      tabs: s.tabs.map((t) =>
        t.id === s.activeTabId
          ? { ...t, content, isDirty: true, diagramType: detectDiagramType(content) }
          : t
      ),
    })),

  setActiveError: (error) => get()._patchActive({ error }),

  // Open content into a NEW tab. If the file is already open, just focus it.
  openInNewTab: ({ content, filePath, dirty = false }) =>
    set((s) => {
      if (filePath) {
        const existing = s.tabs.find((t) => t.filePath === filePath);
        if (existing) return { activeTabId: existing.id };
      }
      const tab = makeTab({ content, filePath, isDirty: dirty });
      return { tabs: [...s.tabs, tab], activeTabId: tab.id };
    }),

  setActiveTab: (id) => set({ activeTabId: id }),

  closeTab: (id) =>
    set((s) => {
      const idx = s.tabs.findIndex((t) => t.id === id);
      if (idx === -1) return {};
      const remaining = s.tabs.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const fresh = makeTab({ content: '' });
        return { tabs: [fresh], activeTabId: fresh.id };
      }
      let activeTabId = s.activeTabId;
      if (id === s.activeTabId) {
        const neighbor = remaining[Math.min(idx, remaining.length - 1)];
        activeTabId = neighbor.id;
      }
      return { tabs: remaining, activeTabId };
    }),

  // Mark the active tab as saved at a given path.
  markActiveSaved: (filePath) =>
    get()._patchActive({ filePath, isDirty: false }),

  // --- Zoom (FR-09) --------------------------------------------------------
  setZoom: (zoom) => set({ zoom: Math.min(4, Math.max(0.25, zoom)) }),
  zoomIn: () => get().setZoom(get().zoom + 0.1),
  zoomOut: () => get().setZoom(get().zoom - 0.1),
  resetZoom: () => set({ zoom: 1.0 }),

  // --- Settings (FR-12) ----------------------------------------------------
  applySettings: (partial) =>
    set((s) => ({ settings: { ...s.settings, ...partial } })),
  toggleTheme: () =>
    set((s) => ({
      settings: { ...s.settings, theme: s.settings.theme === 'light' ? 'dark' : 'light' },
    })),
}));
