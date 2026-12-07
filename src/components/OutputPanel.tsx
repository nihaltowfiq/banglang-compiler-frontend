import { AlertCircle, CheckCircle2, MinusCircle, AlertTriangle, Terminal } from 'lucide-react';
import { CompileResponse } from '../types/compiler';

const PHASES = [
  { key: 'lexer', label: '1. Lexer' },
  { key: 'parser', label: '2. Parser & AST' },
  { key: 'semantic', label: '3. Semantic' },
  { key: 'codegen', label: '4. TAC CodeGen' }
];

export default function OutputPanel({
  result,
  networkError,
  height
}: {
  result: CompileResponse | null;
  networkError: string | null;
  height: number;
}) {
  return (
    <div style={{ height }} className="flex shrink-0 flex-col gap-3 overflow-y-auto bg-slate-900/90 p-3">
      {/* Phase Status Stepper */}
      <div className="flex flex-wrap items-center gap-2">
        {PHASES.map((p) => {
          const status = result?.phaseStatus?.[p.key] || 'IDLE';
          let badgeClass = 'border-slate-700 bg-slate-800/70 text-slate-400';
          let icon = <MinusCircle className="h-3.5 w-3.5" />;

          if (status === 'PASSED') {
            badgeClass = 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
            icon = <CheckCircle2 className="h-3.5 w-3.5" />;
          } else if (status === 'FAILED') {
            badgeClass = 'border-rose-500/40 bg-rose-500/15 text-rose-300';
            icon = <AlertCircle className="h-3.5 w-3.5" />;
          }

          return (
            <div
              key={p.key}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${badgeClass}`}
            >
              {icon}
              <span>{p.label}</span>
            </div>
          );
        })}
      </div>

      {/* Network Error */}
      {networkError && (
        <div className="flex items-start gap-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{networkError}</span>
        </div>
      )}

      {/* Diagnostics List */}
      {result && result.diagnostics.length > 0 && (
        <div className="space-y-1.5">
          {result.diagnostics.map((d, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 rounded-md border p-2 text-xs ${
                d.severity === 'WARNING'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {d.severity === 'WARNING' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              )}
              <div>
                <span className="font-mono font-semibold">[{d.phase}]</span>{' '}
                {d.line > 0 && (
                  <span className="font-mono text-slate-400">
                    (Line {d.line}, Col {d.column})
                  </span>
                )}{' '}
                <span>{d.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {result && result.success && result.diagnostics.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>Compilation succeeded with 0 errors.</span>
        </div>
      )}

      {/* Program Output (TAC interpreter) */}
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
          <Terminal className="h-3.5 w-3.5" />
          Output
        </div>
        <div className="min-h-[2.5rem] rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-sm text-slate-100">
          {!result ? (
            <span className="text-slate-500">Click Compile to run your program.</span>
          ) : result.executionOutput.length > 0 ? (
            result.executionOutput.map((line, idx) => <div key={idx}>{line}</div>)
          ) : (
            <span className="text-slate-500">
              {result.success ? '(no output)' : 'Program did not run — fix the errors above.'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
