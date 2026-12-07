import { CompileResponse } from '../types/compiler';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function compileSource(source: string): Promise<CompileResponse> {
  const response = await fetch(`${API_BASE_URL}/api/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error (${response.status}): ${text}`);
  }

  return (await response.json()) as CompileResponse;
}
