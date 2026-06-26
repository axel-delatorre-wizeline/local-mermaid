import mermaid from 'mermaid';

let initialized = false;
let currentTheme = null;

// Map app preview-theme choice → mermaid theme name.
const THEME_MAP = {
  default: 'default',
  forest: 'forest',
  dark: 'dark',
  neutral: 'neutral',
  base: 'base',
};

export function initMermaid(previewTheme = 'default') {
  const theme = THEME_MAP[previewTheme] || 'default';
  if (initialized && theme === currentTheme) return;
  mermaid.initialize({
    startOnLoad: false,
    theme,
    securityLevel: 'strict', // no external content; offline-safe (NFR: security)
    fontFamily: 'inherit',
  });
  initialized = true;
  currentTheme = theme;
}

let renderCounter = 0;

// Render mermaid source to an SVG string. Never throws — returns { svg, error }.
export async function renderDiagram(content, previewTheme = 'default') {
  if (!content || !content.trim()) {
    return { svg: '', error: null };
  }
  initMermaid(previewTheme);
  const id = `mmd-render-${renderCounter++}`;
  try {
    // mermaid.parse throws on syntax errors with a useful message.
    await mermaid.parse(content);
    const { svg } = await mermaid.render(id, content);
    return { svg, error: null };
  } catch (err) {
    const message = (err && (err.str || err.message)) || String(err);
    return { svg: null, error: message };
  }
}
