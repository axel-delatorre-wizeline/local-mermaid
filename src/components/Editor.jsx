import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { useEditorStore } from '../store/useEditorStore';

// CodeMirror 6 editor. Mermaid has no official lezer grammar yet, so we use the
// markdown language for reasonable token highlighting (FR-05, MVP).
export default function Editor() {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const theme = useEditorStore((s) => s.theme);
  const setContent = useEditorStore((s) => s.setContent);

  // Recreate the view when theme changes (light/dark) so styling matches.
  useEffect(() => {
    if (!hostRef.current) return;

    const initialDoc = useEditorStore.getState().content;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const text = update.state.doc.toString();
        // Avoid clobbering store updates from file loads.
        if (text !== useEditorStore.getState().content) {
          setContent(text);
        }
      }
    });

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      markdown(),
      EditorView.lineWrapping,
      updateListener,
      EditorView.theme({
        '&': { height: '100%', fontSize: '14px' },
        '.cm-scroller': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
        '.cm-content': { caretColor: 'var(--accent)' },
      }),
    ];
    if (theme === 'dark') extensions.push(oneDark);

    const state = EditorState.create({ doc: initialDoc, extensions });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [theme, setContent]);

  // Sync external content changes (file open / new) into the view.
  const content = useEditorStore((s) => s.content);
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (content !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: content },
      });
    }
  }, [content]);

  return <div ref={hostRef} className="h-full w-full overflow-hidden" />;
}
