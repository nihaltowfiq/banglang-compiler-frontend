import { useRef, useState } from 'react';
import { Play, Cpu, Code2, GitFork, Table2, FileCode2, Loader2, BookOpen } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import TokenTable from '../components/TokenTable';
import ASTViewer from '../components/ASTViewer';
import SymbolTable from '../components/SymbolTable';
import TACViewer from '../components/TACViewer';
import OutputPanel from '../components/OutputPanel';
import ResizeHandle from '../components/ResizeHandle';
import DocsPanel from '../components/DocsPanel';
import { SAMPLE_PROGRAMS } from '../data/samplePrograms';
import { compileSource } from '../services/compilerApi';
import { CompileResponse } from '../types/compiler';

type ActiveTab = 'tokens' | 'ast' | 'symbols' | 'tac';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const MIN_EDITOR_PCT = 20;
const MAX_EDITOR_PCT = 80;
const MIN_OUTPUT_PX = 72;
const DEFAULT_EDITOR_PCT = 41.67;
const DEFAULT_OUTPUT_PX = 220;

export default function CompilerPage() {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS[0].code);
  const [selectedSample, setSelectedSample] = useState<string>(SAMPLE_PROGRAMS[0].id);
  const [result, setResult] = useState<CompileResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('tokens');
  const [docsOpen, setDocsOpen] = useState<boolean>(false);

  // Resizable panes: editor width (% of the workspace) and bottom output panel height (px)
  const [editorPct, setEditorPct] = useState<number>(DEFAULT_EDITOR_PCT);
  const [outputHeight, setOutputHeight] = useState<number>(DEFAULT_OUTPUT_PX);
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const resizeEditor = (clientX: number) => {
    const rect = mainRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setEditorPct(clamp(((clientX - rect.left) / rect.width) * 100, MIN_EDITOR_PCT, MAX_EDITOR_PCT));
  };

  const resizeOutput = (clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Panel is anchored to the bottom of the page: its height is the distance from the pointer to the bottom.
    setOutputHeight(clamp(rect.bottom - clientY, MIN_OUTPUT_PX, rect.height * 0.75));
  };

  const handleSampleChange = (id: string) => {
    setSelectedSample(id);
    const sample = SAMPLE_PROGRAMS.find((s) => s.id === id);
    if (sample) {
      setSource(sample.code);
      setResult(null);
      setNetworkError(null);
    }
  };

  // Load a snippet from the docs into the editor
  const handleTryExample = (code: string) => {
    setSource(code);
    setResult(null);
    setNetworkError(null);
  };

  const handleCompile = async () => {
    setLoading(true);
    setNetworkError(null);
    try {
      const data = await compileSource(source);
      setResult(data);
    } catch (err) {
      setResult(null);
      setNetworkError(
        err instanceof Error
          ? `${err.message}. Ensure the Spring Boot backend is running on http://localhost:8080.`
          : 'Failed to reach compiler backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: ActiveTab; label: string; icon: JSX.Element; count?: number }[] = [
    { id: 'tokens', label: 'Tokens', icon: <Code2 className="h-4 w-4" />, count: result?.tokens.length },
    { id: 'ast', label: 'AST', icon: <GitFork className="h-4 w-4" /> },
    { id: 'symbols', label: 'Symbol Table', icon: <Table2 className="h-4 w-4" />, count: result?.symbolTable.length },
    { id: 'tac', label: 'TAC', icon: <FileCode2 className="h-4 w-4" />, count: result?.intermediateCode.length }
  ];

  return (
    <div ref={rootRef} className="flex h-screen flex-col bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">BangLang Compiler</h1>
            <p className="text-xs text-slate-400">Java &amp; Spring Boot Engine · Interactive Phase Visualizer</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSample}
            onChange={(e) => handleSampleChange(e.target.value)}
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {SAMPLE_PROGRAMS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleCompile}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md bg-sky-600 px-4 py-1.5 text-sm font-semibold text-white shadow hover:bg-sky-500 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {loading ? 'Compiling...' : 'Compile'}
          </button>

          <button
            onClick={() => setDocsOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-sm font-semibold text-slate-100 hover:border-sky-500 hover:text-sky-300"
          >
            <BookOpen className="h-4 w-4" />
            Docs
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main ref={mainRef} className="flex min-h-0 flex-1 flex-row overflow-hidden">
        {/* Left: Code Editor */}
        <section className="flex min-h-0 min-w-0 shrink-0 flex-col p-3" style={{ width: `${editorPct}%` }}>
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Source Code (BangLang)
            </span>
            <span className="text-xs text-slate-500">Types: purno, doshomik, shotto-mittha, borno</span>
          </div>
          <div className="flex-1 min-h-[260px]">
            <CodeEditor
              value={source}
              onChange={setSource}
              diagnostics={result?.diagnostics ?? []}
            />
          </div>
        </section>

        <ResizeHandle
          orientation="vertical"
          label="Resize editor"
          onDrag={resizeEditor}
          onNudge={(d) => setEditorPct((p) => clamp(p + d * 2, MIN_EDITOR_PCT, MAX_EDITOR_PCT))}
          onReset={() => setEditorPct(DEFAULT_EDITOR_PCT)}
        />

        {/* Right: Phase Visualization Tabs */}
        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-900/60 px-3 pt-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-t-md border-b-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'border-sky-400 bg-slate-950 text-sky-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden bg-slate-950">
            {activeTab === 'tokens' && <TokenTable tokens={result?.tokens ?? []} />}
            {activeTab === 'ast' && <ASTViewer ast={result?.ast ?? null} />}
            {activeTab === 'symbols' && <SymbolTable symbols={result?.symbolTable ?? []} />}
            {activeTab === 'tac' && (
              <TACViewer instructions={result?.intermediateCode ?? []} />
            )}
          </div>
        </section>
      </main>

      {/* Bottom panel: phase status, diagnostics & program output */}
      <ResizeHandle
        orientation="horizontal"
        label="Resize output panel"
        onDrag={resizeOutput}
        onNudge={(d) => setOutputHeight((h) => Math.max(MIN_OUTPUT_PX, h - d * 20))}
        onReset={() => setOutputHeight(DEFAULT_OUTPUT_PX)}
      />
      <OutputPanel result={result} networkError={networkError} height={outputHeight} />

      <DocsPanel open={docsOpen} onClose={() => setDocsOpen(false)} onTry={handleTryExample} />
    </div>
  );
}
