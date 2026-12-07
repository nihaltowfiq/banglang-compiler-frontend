import dagre from 'dagre';
import { Edge, Node } from '@xyflow/react';
import { AstJsonNode } from '../types/compiler';

const NODE_WIDTH = 170;
const NODE_HEIGHT = 48;

const KIND_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  Program: { bg: '#1e3a5f', border: '#38bdf8', text: '#f8fafc' },
  Block: { bg: '#1e293b', border: '#64748b', text: '#f1f5f9' },
  VarDecl: { bg: '#1e293b', border: '#818cf8', text: '#e0e7ff' },
  Assign: { bg: '#1e293b', border: '#a78bfa', text: '#ede9fe' },
  Print: { bg: '#164e63', border: '#22d3ee', text: '#ecfeff' },
  If: { bg: '#3b0764', border: '#c084fc', text: '#faf5ff' },
  While: { bg: '#3b0764', border: '#e879f9', text: '#fdf4ff' },
  For: { bg: '#3b0764', border: '#f0abfc', text: '#fdf4ff' },
  BinaryExpr: { bg: '#451a03', border: '#f59e0b', text: '#fef3c7' },
  UnaryExpr: { bg: '#451a03', border: '#fb923c', text: '#ffedd5' },
  Literal: { bg: '#064e3b', border: '#34d399', text: '#d1fae5' },
  Identifier: { bg: '#172554', border: '#60a5fa', text: '#dbeafe' }
};

export function astToFlow(root: AstJsonNode | null): { nodes: Node[]; edges: Edge[] } {
  if (!root) {
    return { nodes: [], edges: [] };
  }

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: 'TB', nodesep: 36, ranksep: 64 });

  const rawNodes: Node[] = [];
  const edges: Edge[] = [];

  function traverse(node: AstJsonNode) {
    const palette = KIND_COLORS[node.kind] || {
      bg: '#1e293b',
      border: '#94a3b8',
      text: '#f8fafc'
    };

    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    rawNodes.push({
      id: node.id,
      data: { label: node.label },
      position: { x: 0, y: 0 },
      style: {
        background: palette.bg,
        color: palette.text,
        border: `1.5px solid ${palette.border}`,
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 600,
        width: NODE_WIDTH,
        padding: '8px 10px',
        textAlign: 'center'
      }
    });

    for (const child of node.children || []) {
      edges.push({
        id: `${node.id}->${child.id}`,
        source: node.id,
        target: child.id,
        animated: false,
        style: { stroke: '#64748b', strokeWidth: 1.75 }
      });
      dagreGraph.setEdge(node.id, child.id);
      traverse(child);
    }
  }

  traverse(root);
  dagre.layout(dagreGraph);

  const layoutedNodes = rawNodes.map((n) => {
    const pos = dagreGraph.node(n.id);
    return {
      ...n,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2
      }
    };
  });

  return { nodes: layoutedNodes, edges };
}
