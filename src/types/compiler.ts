export interface Token {
  type: string;
  category: string;
  lexeme: string;
  line: number;
  column: number;
}

export interface Diagnostic {
  phase: string;
  severity: 'ERROR' | 'WARNING';
  message: string;
  line: number;
  column: number;
}

export interface SymbolEntry {
  name: string;
  type: string;
  scope: string;
  line: number;
}

export interface AstJsonNode {
  id: string;
  kind: string;
  label: string;
  value: string | null;
  line: number;
  column: number;
  children: AstJsonNode[];
}

export interface CompileResponse {
  success: boolean;
  failedPhase: string | null;
  phaseStatus: Record<string, string>;
  tokens: Token[];
  ast: AstJsonNode | null;
  symbolTable: SymbolEntry[];
  intermediateCode: string[];
  executionOutput: string[];
  diagnostics: Diagnostic[];
}
