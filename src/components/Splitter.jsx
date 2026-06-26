import { useCallback, useEffect, useRef } from 'react';

// Draggable horizontal splitter (FR-08). Reports new left-panel width % via onResize.
export default function Splitter({ onResize, containerRef }) {
  const draggingRef = useRef(false);

  const onMouseMove = useCallback(
    (e) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      onResize(Math.min(80, Math.max(20, pct)));
    },
    [onResize, containerRef]
  );

  const onMouseUp = useCallback(() => {
    draggingRef.current = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  const onMouseDown = () => {
    draggingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  return (
    <div
      onMouseDown={onMouseDown}
      className="w-1 cursor-col-resize bg-[var(--border)] hover:bg-[var(--accent)] transition-colors shrink-0"
      role="separator"
      aria-orientation="vertical"
    />
  );
}
