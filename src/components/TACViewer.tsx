import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface TACViewerProps {
  instructions: string[];
}

export default function TACViewer({ instructions }: TACViewerProps) {
  const [copied, setCopied] = useState(false);

  if (!instructions.length) {
    return (
      <p className="p-4 text-sm text-slate-400">
        No Three-Address Code generated. Resolve earlier phase errors and compile again.
      </p>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(instructions.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-4 py-2">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Three-Address Code ({instructions.length} instructions)
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy TAC'}
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 font-mono text-sm">
        {instructions.map((line, idx) => {
          const isLabel = line.endsWith(':');
          return (
            <div key={idx} className="flex items-baseline gap-4 py-0.5 hover:bg-slate-800/40 rounded px-2">
              <span className="w-7 select-none text-right text-xs text-slate-500">{idx + 1}</span>
              <span className={isLabel ? 'font-bold text-amber-300' : 'text-emerald-300'}>
                {isLabel ? line : `  ${line}`}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
