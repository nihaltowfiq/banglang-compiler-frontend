import { useEffect, useRef } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import type * as monacoEditor from 'monaco-editor';
import { Diagnostic } from '../types/compiler';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  diagnostics: Diagnostic[];
}

export default function CodeEditor({ value, onChange, diagnostics }: CodeEditorProps) {
  const editorRef = useRef<monacoEditor.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: monacoEditor.editor.IMarkerData[] = diagnostics
      .filter((d) => d.line > 0)
      .map((d) => ({
        startLineNumber: d.line,
        startColumn: Math.max(1, d.column),
        endLineNumber: d.line,
        endColumn: Math.max(2, d.column + 4),
        message: `[${d.phase}] ${d.message}`,
        severity:
          d.severity === 'WARNING'
            ? monacoRef.current!.MarkerSeverity.Warning
            : monacoRef.current!.MarkerSeverity.Error
      }));

    monacoRef.current.editor.setModelMarkers(model, 'banglang', markers);
  }, [diagnostics]);

  return (
    <div className="h-full w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
      <Editor
        height="100%"
        defaultLanguage="c"
        theme="vs-dark"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        onMount={(editor, monaco) => {
          editorRef.current = editor;
          monacoRef.current = monaco;
        }}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
          lineNumbersMinChars: 3
        }}
      />
    </div>
  );
}
