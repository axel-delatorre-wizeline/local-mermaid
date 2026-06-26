import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { renderDiagram } from '../utils/mermaidRenderer';

// Live, debounced Mermaid preview of the active tab (FR-04, US-02).
export const PREVIEW_CONTAINER_ID = 'mermaid-preview-container';
const DEBOUNCE_MS = 300;

export default function Preview() {
  const activeTabId = useEditorStore((s) => s.activeTabId);
  const content = useEditorStore((s) => s.getActiveTab().content);
  const previewTheme = useEditorStore((s) => s.settings.previewTheme);
  const zoom = useEditorStore((s) => s.zoom);
  const setActiveError = useEditorStore((s) => s.setActiveError);
  const [svg, setSvg] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      const { svg: out, error } = await renderDiagram(content, previewTheme);
      if (error) {
        setActiveError(error); // banner shows; keep last good SVG visible
      } else {
        setActiveError(null);
        setSvg(out || '');
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(timerRef.current);
  }, [content, previewTheme, activeTabId, setActiveError]);

  return (
    <div className="h-full w-full overflow-auto bg-[var(--preview-bg)]">
      <div
        id={PREVIEW_CONTAINER_ID}
        className="min-h-full flex items-center justify-center p-6"
        style={{ transform: `scale(${zoom})`, transformOrigin: 'center top' }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
