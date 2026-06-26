// Thin wrappers around the preload IPC for save flows (FR-03 / US-04).

export async function saveCurrent(filePath, content) {
  // Save to existing path, or fall through to Save As inside main if null.
  return window.electronAPI.saveFile(filePath, content);
}

export async function saveAs(content, defaultName) {
  return window.electronAPI.saveFileAs(content, defaultName);
}

export function basename(filePath) {
  if (!filePath) return 'Untitled';
  return filePath.split(/[\\/]/).pop();
}

export function defaultMmdName(filePath) {
  return basename(filePath).replace(/\.(mmd|mermaid)$/i, '') + '.mmd';
}
