import { useEditorStore } from '../store/useEditorStore';

// Inline parse-error banner between editor area and status bar (FR-07, US-02).
export default function ErrorBanner() {
  const errorMessage = useEditorStore((s) => s.errorMessage);
  const clearError = useEditorStore((s) => s.clearError);

  if (!errorMessage) return null;

  return (
    <div className="flex items-start gap-2 px-3 py-1.5 text-xs bg-[var(--error-bg)] text-[var(--error-fg)] border-t border-[var(--error-border)]">
      <span className="shrink-0 mt-0.5">⚠</span>
      <pre className="flex-1 whitespace-pre-wrap font-mono leading-snug overflow-hidden">{errorMessage}</pre>
      <button
        onClick={clearError}
        className="shrink-0 px-1 hover:opacity-70"
        aria-label="Dismiss error"
        title="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
