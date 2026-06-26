# Local Mermaid

A fully local, offline-first desktop editor for [Mermaid](https://mermaid.js.org/) diagrams.
Create, edit, live-preview, and export `.mmd` files with zero network calls.

## Features (MVP v1.0)

- **Open & edit** `.mmd` files (File > Open or drag-and-drop)
- **Create new** diagrams from templates (flowchart, sequence, class, state, gantt, ER, pie, mindmap)
- **Live preview** — re-renders within ~300 ms of the last keystroke
- **Save / Save As** to the filesystem with a dirty-state title indicator
- **Export** to SVG and PNG (1x / 2x / 3x)
- Inline parse-error banner (never crashes the preview)
- Resizable editor/preview splitter, zoom controls
- Light / dark theme, keyboard shortcuts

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
