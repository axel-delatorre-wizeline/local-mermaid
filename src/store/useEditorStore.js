import { create } from 'zustand';
import { detectDiagramType } from '../utils/diagramTemplates';

const DEFAULT_CONTENT = `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do the thing]
    B -->|No| D[Stop]
    C --> D
`;

export const useEditorStore = create((set, get) => ({
  // Document state
  content: DEFAULT_CONTENT,
  filePath: null,
  isDirty: false,
  diagramType: detectDiagramType(DEFAULT_CONTENT),

  // Preview / view state
  errorMessage: null,
  zoom: 1.0,
  theme: 'light', // 'light' | 'dark'
  previewTheme: 'default',

  // --- Actions ---------------------------------------------------------------

  setContent: (content) =>
    set({
      content,
      isDirty: true,
      diagramType: detectDiagramType(content),
    }),

  // Load a file or template without marking dirty unless requested.
  loadDocument: ({ content, filePath, dirty = false }) =>
    set({
      content,
      filePath: filePath ?? null,
      isDirty: dirty,
      diagramType: detectDiagramType(content),
      errorMessage: null,
    }),

  setFilePath: (filePath) => set({ filePath }),
  markClean: () => set({ isDirty: false }),
  markDirty: () => set({ isDirty: true }),

  setError: (errorMessage) => set({ errorMessage }),
  clearError: () => set({ errorMessage: null }),

  setZoom: (zoom) => set({ zoom: Math.min(4, Math.max(0.25, zoom)) }),
  zoomIn: () => get().setZoom(get().zoom + 0.1),
  zoomOut: () => get().setZoom(get().zoom - 0.1),
  resetZoom: () => set({ zoom: 1.0 }),

  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),
  setPreviewTheme: (previewTheme) => set({ previewTheme }),
}));
