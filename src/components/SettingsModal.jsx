import { useEditorStore } from '../store/useEditorStore';

// Preferences panel (FR-12 / US-08). Persists via electron-store through App.
const FONT_FAMILIES = [
  { label: 'System Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
  { label: 'Courier New', value: '"Courier New", Courier, monospace' },
  { label: 'Menlo', value: 'Menlo, monospace' },
  { label: 'Consolas', value: 'Consolas, monospace' },
];
const FONT_SIZES = [12, 13, 14, 15, 16, 18, 20];
const PREVIEW_THEMES = ['default', 'forest', 'dark', 'neutral', 'base'];
const AUTOSAVE_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '30 seconds', value: 30 },
  { label: '60 seconds', value: 60 },
  { label: '5 minutes', value: 300 },
];

function Row({ label, children }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="opacity-80">{label}</span>
      {children}
    </label>
  );
}

const selectCls =
  'bg-[var(--bg)] border border-[var(--border)] rounded px-2 py-1 text-sm min-w-[180px]';

export default function SettingsModal({ open, onClose, onChange }) {
  const settings = useEditorStore((s) => s.settings);
  if (!open) return null;

  const update = (patch) => onChange(patch);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-[460px] rounded-lg bg-[var(--panel-bg)] text-[var(--fg)] border border-[var(--border)] shadow-xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-semibold mb-3">Preferences</h2>

        <div className="divide-y divide-[var(--border)]">
          <Row label="Appearance theme">
            <select
              className={selectCls}
              value={settings.theme}
              onChange={(e) => update({ theme: e.target.value })}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </Row>

          <Row label="Preview theme">
            <select
              className={selectCls}
              value={settings.previewTheme}
              onChange={(e) => update({ previewTheme: e.target.value })}
            >
              {PREVIEW_THEMES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Row>

          <Row label="Editor font">
            <select
              className={selectCls}
              value={settings.editorFontFamily}
              onChange={(e) => update({ editorFontFamily: e.target.value })}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </Row>

          <Row label="Font size">
            <select
              className={selectCls}
              value={settings.editorFontSize}
              onChange={(e) => update({ editorFontSize: Number(e.target.value) })}
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}px</option>
              ))}
            </select>
          </Row>

          <Row label="Auto-save">
            <select
              className={selectCls}
              value={settings.autoSaveInterval}
              onChange={(e) => update({ autoSaveInterval: Number(e.target.value) })}
            >
              {AUTOSAVE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Row>
        </div>

        <p className="text-xs opacity-60 mt-3">
          Auto-save only applies to tabs already saved to a file.
        </p>

        <div className="mt-4 flex justify-end">
          <button onClick={onClose} className="px-3 py-1.5 text-sm rounded bg-[var(--accent)] text-white hover:opacity-90">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
