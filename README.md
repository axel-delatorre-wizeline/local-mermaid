# Local Mermaid

A fully local, offline-first desktop editor for [Mermaid](https://mermaid.js.org/) diagrams.
Create, edit, live-preview, and export `.mmd` files with zero network calls.

## Features

- **Open & edit** `.mmd` files (File > Open, Open Recent, or drag-and-drop)
- **Multiple tabs** — one file per tab, with per-tab dirty state
- **Create new** diagrams from templates (flowchart, sequence, class, state, gantt, ER, pie, mindmap)
- **Live preview** — re-renders within ~300 ms of the last keystroke
- **Save / Save As** with a dirty-state title indicator, plus optional **auto-save** (30s / 60s / 5 min)
- **Export** to SVG and PNG (1x / 2x / 3x); **copy diagram as SVG** to the clipboard
- **Find & replace** in the editor (Cmd/Ctrl+F)
- **Command palette** (Cmd/Ctrl+P) for every action
- **Preferences**: appearance theme, preview theme, editor font & size, auto-save interval — persisted between sessions
- Inline parse-error banner (never crashes the preview)
- Resizable editor/preview splitter, zoom controls, diagram-type auto-detection
- Light / dark theme, full keyboard shortcuts

## Tech stack

Electron · React 18 + Vite · CodeMirror 6 · mermaid.js · Zustand · Tailwind CSS · electron-store

## Development

Requires Node.js (LTS) and [pnpm](https://pnpm.io/).

```bash
pnpm install      # install dependencies
pnpm dev          # run Vite + Electron in development
pnpm start        # run Electron against the built renderer
pnpm build        # produce a packaged installer (.dmg / .exe / .AppImage)
pnpm check:licenses  # verify all deps are permissively licensed
```

## License

[MIT](LICENSE) — all bundled dependencies are MIT / Apache-2.0 / BSD / ISC.
