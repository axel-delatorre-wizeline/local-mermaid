import { useEditorStore } from '../store/useEditorStore';
import { basename } from '../utils/fileOps';

// Tab strip — one file per tab (FR-18). Shows dirty dot + close button.
export default function TabBar({ onNew }) {
  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);
  const setActiveTab = useEditorStore((s) => s.setActiveTab);
  const closeTab = useEditorStore((s) => s.closeTab);

  const handleClose = (e, tab) => {
    e.stopPropagation();
    if (tab.isDirty) {
      const ok = window.confirm(`"${basename(tab.filePath)}" has unsaved changes. Close anyway?`);
      if (!ok) return;
    }
    closeTab(tab.id);
  };

  return (
    <div className="flex items-stretch h-9 bg-[var(--panel-bg)] border-b border-[var(--border)] overflow-x-auto select-none">
      {tabs.map((tab) => {
        const active = tab.id === activeTabId;
        return (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`group flex items-center gap-2 px-3 max-w-[200px] cursor-pointer border-r border-[var(--border)] text-xs ${
              active
                ? 'bg-[var(--bg)] text-[var(--fg)]'
                : 'text-[var(--statusbar-fg)] hover:bg-[var(--border)]'
            }`}
            title={tab.filePath || 'Untitled'}
          >
            <span className="truncate">
              {tab.isDirty && <span className="text-[var(--accent)] mr-1">●</span>}
              {basename(tab.filePath)}
            </span>
            <button
              onClick={(e) => handleClose(e, tab)}
              className="shrink-0 rounded px-1 opacity-40 group-hover:opacity-100 hover:bg-[var(--border)]"
              aria-label="Close tab"
            >
              ×
            </button>
          </div>
        );
      })}
      <button
        onClick={onNew}
        className="px-3 text-[var(--statusbar-fg)] hover:bg-[var(--border)] text-base leading-none"
        title="New tab (Cmd/Ctrl+N)"
        aria-label="New tab"
      >
        +
      </button>
    </div>
  );
}
