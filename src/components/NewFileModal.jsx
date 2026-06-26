import { DIAGRAM_TEMPLATES, DIAGRAM_TYPE_LABELS } from '../utils/diagramTemplates';

// Prompt for diagram type when creating a new file (US-03).
export default function NewFileModal({ open, onSelect, onCancel }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onCancel}
    >
      <div
        className="w-[420px] rounded-lg bg-[var(--panel-bg)] text-[var(--fg)] border border-[var(--border)] shadow-xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-semibold mb-1">New Diagram</h2>
        <p className="text-xs opacity-70 mb-4">Choose a diagram type to start from a template.</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.keys(DIAGRAM_TEMPLATES).map((type) => (
            <button
              key={type}
              onClick={() => onSelect(type, DIAGRAM_TEMPLATES[type])}
              className="text-left px-3 py-2 rounded border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--border)] text-sm transition-colors"
            >
              {DIAGRAM_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={onCancel} className="px-3 py-1.5 text-sm rounded hover:bg-[var(--border)]">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
