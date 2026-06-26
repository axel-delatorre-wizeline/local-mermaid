import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { search, searchKeymap, openSearchPanel } from '@codemirror/search';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { useEditorStore } from '../store/useEditorStore';

// CodeMirror 6 editor bound to the active tab. Remounts on tab/theme/font
// change via a `key` in the parent, so each mount is a clean editor instance.
export default function Editor() {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const theme = useEditorStore((s) => s.settings.theme);
  const fontFamily = useEditorStore((s) => s.settings.editorFontFamily);
  const fontSize = useEditorStore((s) => s.settings.editorFontSize);
  const setContent = useEditorStore((s) => s.setContent);

  useEffect(() => {
    if (!hostRef.current) return;
    const initialDoc = useEditorStore.getState().getActiveTab().content;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const text = update.state.doc.toString();
        if (text !== useEditorStore.getState().getActiveTab().content) {
          setContent(text);
        }
      }
    });

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      history(),
      search({ top: true }),
      keymap.of([...searchKeymap, ...defaultKeymap, ...historyKeymap]),
      markdown(),
      EditorView.lineWrapping,
      updateListener,
      EditorView.theme({
        '&': { height: '100%', fontSize: `${fontSize}px` },
        '.cm-scroller': { fontFamily },
        '.cm-content': { caretColor: 'var(--accent)' },
      }),
    ];
    if (theme === 'dark') extensions.push(oneDark);

    const view = new EditorView({
      state: EditorState.create({ doc: initialDoc, extensions }),
      parent: hostRef.current,
    });
    viewRef.current = view;

    // Allow external code (menu / command palette) to open Find.
    const openFind = () => openSearchPanel(view);
    window.__openFind = openFind;

    return () => {
      if (window.__openFind === openFind) delete window.__openFind;
      view.destroy();
      viewRef.current = null;
    };
  }, [theme, fontFamily, fontSize, setContent]);

  return <div ref={hostRef} className="h-full w-full overflow-hidden" />;
}
