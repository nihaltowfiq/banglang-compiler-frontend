import { SymbolEntry } from '../types/compiler';

export default function SymbolTable({ symbols }: { symbols: SymbolEntry[] }) {
  if (!symbols.length) {
    return (
      <p className="p-4 text-sm text-slate-400">
        No symbols recorded yet. Compile a valid program with variable declarations.
      </p>
    );
  }

  return (
    <div className="h-full overflow-auto">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-slate-900 text-xs uppercase text-slate-400 border-b border-slate-800">
          <tr>
            <th className="px-4 py-2.5">Identifier</th>
            <th className="px-4 py-2.5">Type</th>
            <th className="px-4 py-2.5">Scope</th>
            <th className="px-4 py-2.5">Declared Line</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {symbols.map((s, idx) => (
            <tr key={idx} className="hover:bg-slate-800/40">
              <td className="px-4 py-2.5 font-mono font-semibold text-sky-300">{s.name}</td>
              <td className="px-4 py-2.5">
                <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-mono text-xs text-indigo-300">
                  {s.type}
                </span>
              </td>
              <td className="px-4 py-2.5 font-mono text-xs text-slate-300">{s.scope}</td>
              <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{s.line}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
