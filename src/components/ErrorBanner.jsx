import { useEditorStore } from '../store/useEditorStore';

// Inline parse-error banner for the active tab (FR-07, US-02).
export default function ErrorBanner() {
  const error = useEditorStore((s) => s.getActiveTab().error);
  const setActiveError = useEditorStore((s) => s.setActiveError);

  if (!error) return null;

  return (
    <div className="flex items-start gap-2 px-3 py-1.5 text-xs bg-[var(--error-bg)] text-[var(--error-fg)] border-t border-[var(--error-border)]">
      <span className="shrink-0 mt-0.5">⚠</span>
      <pre className="flex-1 whitespace-pre-wrap font-mono leading-snug overflow-hidden">{error}</pre>
      <button
        onClick={() => setActiveError(null)}
        className="shrink-0 px-1 hover:opacity-70"
        aria-label="Dismiss error"
        title="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
