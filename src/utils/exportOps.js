// Export the currently-rendered SVG to SVG / PNG via the main process file dialog.

function defaultName(filePath, ext) {
  if (!filePath) return `diagram.${ext}`;
  const base = filePath.split(/[\\/]/).pop().replace(/\.(mmd|mermaid)$/i, '');
  return `${base}.${ext}`;
}

// Pull the live <svg> element out of the preview container.
function getSvgElement(container) {
  return container ? container.querySelector('svg') : null;
}

// Produce a self-contained SVG string (no external font refs — NFR for US-05).
function serializeSvg(svgEl) {
  const clone = svgEl.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone);
}

export async function exportSVG(container, filePath) {
  const svgEl = getSvgElement(container);
  if (!svgEl) return { error: 'Nothing to export — the diagram has not rendered.' };
  const data = serializeSvg(svgEl);
  const res = await window.electronAPI.exportSave({
    data,
    ext: 'svg',
    defaultName: defaultName(filePath, 'svg'),
    isBase64: false,
  });
  return res;
}

// FR-16 — copy the rendered SVG markup to the system clipboard.
export async function copySVGToClipboard(container) {
  const svgEl = getSvgElement(container);
  if (!svgEl) return { error: 'Nothing to copy — the diagram has not rendered.' };
  try {
    await navigator.clipboard.writeText(serializeSvg(svgEl));
    return { ok: true };
  } catch (err) {
    return { error: `Clipboard write failed: ${err.message}` };
  }
}

export async function exportPNG(container, filePath, scale = 1, { transparent = false } = {}) {
  const svgEl = getSvgElement(container);
  if (!svgEl) return { error: 'Nothing to export — the diagram has not rendered.' };

  const svgString = serializeSvg(svgEl);

  // Determine intrinsic dimensions.
  const bbox = svgEl.getBoundingClientRect();
  const viewBox = svgEl.viewBox && svgEl.viewBox.baseVal;
  const width = (viewBox && viewBox.width) || bbox.width || 800;
  const height = (viewBox && viewBox.height) || bbox.height || 600;

  const dataUrl = await new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext('2d');
      if (!transparent) {
        ctx.fillStyle = '#ffffff'; // white background by default (US-05)
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterize SVG for PNG export.'));
    };
    img.src = url;
  });

  const base64 = dataUrl.split(',')[1];
  const res = await window.electronAPI.exportSave({
    data: base64,
    ext: 'png',
    defaultName: defaultName(filePath, 'png'),
    isBase64: true,
  });
  return res;
}
