import { useMemo, useState } from 'react';
import { Background, Controls, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AstJsonNode } from '../types/compiler';
import { astToFlow } from '../utils/astToFlow';

export default function ASTViewer({ ast }: { ast: AstJsonNode | null }) {
  const [viewMode, setViewMode] = useState<'graph' | 'json'>('graph');
  const { nodes, edges } = useMemo(() => astToFlow(ast), [ast]);

  if (!ast) {
    return (
      <p className="p-4 text-sm text-slate-400">
        No AST available. Fix any lexical or syntax errors and compile again.
      </p>
    );
  }

  return (
    <div className="relative h-full w-full flex flex-col">
      <div className="flex items-center justify-end gap-2 border-b border-slate-800 bg-slate-900/80 px-3 py-2">
        <button
          onClick={() => setViewMode('graph')}
          className={`rounded px-2.5 py-1 text-xs font-medium ${
            viewMode === 'graph' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Graph View
        </button>
        <button
          onClick={() => setViewMode('json')}
          className={`rounded px-2.5 py-1 text-xs font-medium ${
            viewMode === 'json' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          JSON View
        </button>
      </div>

      {viewMode === 'graph' ? (
        <div className="flex-1 w-full bg-slate-950">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            nodesDraggable={false}
            nodesConnectable={false}
            colorMode="dark"
          >
            <Background color="#1e293b" gap={20} />
            <Controls />
          </ReactFlow>
        </div>
      ) : (
        <pre className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-200 bg-slate-950">
          {JSON.stringify(ast, null, 2)}
        </pre>
      )}
    </div>
  );
}
