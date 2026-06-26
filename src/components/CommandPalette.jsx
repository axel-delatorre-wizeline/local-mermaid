import { useEffect, useMemo, useRef, useState } from 'react';

// Command palette (FR-19). `commands` is [{ id, title, hint, run }].
export default function CommandPalette({ open, commands, onClose }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      // focus after mount
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.title.toLowerCase().includes(q));
  }, [query, commands]);

  useEffect(() => {
    if (index >= filtered.length) setIndex(0);
  }, [filtered, index]);

  if (!open) return null;

  const run = (cmd) => {
    onClose();
    cmd?.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(filtered[index]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/30" onClick={onClose}>
      <div
        className="w-[520px] rounded-lg bg-[var(--panel-bg)] text-[var(--fg)] border border-[var(--border)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type a command…"
          className="w-full px-4 py-3 bg-transparent outline-none border-b border-[var(--border)] text-sm"
        />
        <ul className="max-h-[320px] overflow-y-auto py-1">
          {filtered.length === 0 && (
            <li className="px-4 py-3 text-sm opacity-60">No matching commands</li>
          )}
          {filtered.map((cmd, i) => (
            <li
              key={cmd.id}
              onMouseEnter={() => setIndex(i)}
              onClick={() => run(cmd)}
              className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer ${
                i === index ? 'bg-[var(--accent)] text-white' : 'hover:bg-[var(--border)]'
              }`}
            >
              <span>{cmd.title}</span>
              {cmd.hint && (
                <span className={`text-xs ${i === index ? 'text-white/80' : 'opacity-50'}`}>{cmd.hint}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
