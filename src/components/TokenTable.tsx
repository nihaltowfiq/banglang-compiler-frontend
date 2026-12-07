import { Token } from '../types/compiler';

const CATEGORY_STYLE: Record<string, string> = {
  KEYWORD: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  IDENTIFIER: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  LITERAL: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  OPERATOR: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  DELIMITER: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  EOF: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
};

export default function TokenTable({ tokens }: { tokens: Token[] }) {
  if (!tokens.length) {
    return <p className="p-4 text-sm text-slate-400">Compile a program to inspect tokens.</p>;
  }

  return (
    <div className="h-full overflow-auto">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-slate-900 text-xs uppercase text-slate-400 border-b border-slate-800">
          <tr>
            <th className="px-4 py-2.5">#</th>
            <th className="px-4 py-2.5">Category</th>
            <th className="px-4 py-2.5">Token Type</th>
            <th className="px-4 py-2.5">Lexeme</th>
            <th className="px-4 py-2.5">Line</th>
            <th className="px-4 py-2.5">Col</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {tokens.map((t, idx) => (
            <tr key={idx} className="hover:bg-slate-800/40">
              <td className="px-4 py-2 font-mono text-xs text-slate-500">{idx + 1}</td>
              <td className="px-4 py-2">
                <span
                  className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${
                    CATEGORY_STYLE[t.category] || 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {t.category}
                </span>
              </td>
              <td className="px-4 py-2 font-mono text-xs text-slate-200">{t.type}</td>
              <td className="px-4 py-2 font-mono text-sm text-white">
                {t.lexeme === '' ? <span className="text-slate-500 italic">EOF</span> : t.lexeme}
              </td>
              <td className="px-4 py-2 font-mono text-xs text-slate-400">{t.line}</td>
              <td className="px-4 py-2 font-mono text-xs text-slate-400">{t.column}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
