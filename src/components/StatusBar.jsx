import { useEditorStore } from '../store/useEditorStore';

// Always-visible 24px status bar: type | lines | zoom controls (active tab).
export default function StatusBar() {
  const content = useEditorStore((s) => s.getActiveTab().content);
  const diagramType = useEditorStore((s) => s.getActiveTab().diagramType);
  const zoom = useEditorStore((s) => s.zoom);
  const zoomIn = useEditorStore((s) => s.zoomIn);
  const zoomOut = useEditorStore((s) => s.zoomOut);
  const resetZoom = useEditorStore((s) => s.resetZoom);

  const lines = content ? content.split('\n').length : 0;

  return (
    <div className="h-6 flex items-center gap-4 px-3 text-xs bg-[var(--statusbar-bg)] text-[var(--statusbar-fg)] border-t border-[var(--border)] select-none">
      <span>Type: <strong className="font-medium">{diagramType}</strong></span>
      <span className="opacity-50">|</span>
      <span>Lines: {lines}</span>
      <span className="opacity-50">|</span>
      <div className="flex items-center gap-1">
        <span>Zoom:</span>
        <button onClick={zoomOut} className="px-1.5 rounded hover:bg-[var(--border)]" title="Zoom out">−</button>
        <button onClick={resetZoom} className="min-w-[3rem] text-center hover:underline" title="Reset zoom">
          {Math.round(zoom * 100)}%
        </button>
        <button onClick={zoomIn} className="px-1.5 rounded hover:bg-[var(--border)]" title="Zoom in">+</button>
      </div>
    </div>
  );
}
