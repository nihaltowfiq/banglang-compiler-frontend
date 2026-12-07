# BangLang Frontend Architecture

The frontend is a single-page React app with **no compiler logic of its own**. It sends the source text to the **banglang-compiler-backend** REST API and renders whatever comes back. All compilation, type checking and execution happen on the server.

```text
 ┌──────────────────────────── CompilerPage (owns all state) ────────────────────────────┐
 │ Header: sample picker · Compile · Docs                                                  │
 │ ┌─────────────┐ ┃ ┌───────────────────────────────────────────────────────────────┐   │
 │ │ CodeEditor  │ ┃ │ Tabs: Tokens │ AST │ Symbol Table │ TAC                        │   │
 │ │  (Monaco)   │ ┃ │   TokenTable / ASTViewer / SymbolTable / TACViewer             │   │
 │ └─────────────┘ ┃ └───────────────────────────────────────────────────────────────┘   │
 │ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ResizeHandle ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
 │ OutputPanel: phase badges · diagnostics · program output                                │
 └─────────────────────────────────────────────────────────────────────────────────────────┘
                       DocsPanel: slide-in drawer, opened from the header
```

The `┃` and `━` bars are `ResizeHandle` dividers.

## Technology

React 18 and TypeScript (strict), Vite 5 for dev server and bundling, Tailwind CSS 3 for styling, Monaco for the editor, React Flow with dagre for the AST graph, lucide-react for icons. There is no router, no global state library and no CSS-in-JS: the app is one screen with local state.

## Data flow

1. The user edits the source; `CompilerPage` keeps it in `source` state.
2. **Compile** calls `compileSource(source)` in `services/compilerApi.ts`: `POST {VITE_API_URL}/api/compile` with `{ source }`.
3. The JSON response (typed as `CompileResponse` in `types/compiler.ts`) is stored in `result`. A network failure or non-2xx status is stored in `networkError` instead, with a hint to check that the backend is running.
4. Everything visible is derived from `result`:

| UI | Reads from `result` |
|---|---|
| Tokens tab and its count badge | `tokens` |
| AST tab | `ast` (converted by `utils/astToFlow.ts`) |
| Symbol Table tab | `symbolTable` |
| TAC tab | `intermediateCode` |
| Phase badges (Lexer, Parser & AST, Semantic, TAC CodeGen) | `phaseStatus` |
| Diagnostics list | `diagnostics` |
| Output section | `executionOutput`, `success` |
| Editor error markers | `diagnostics` (those with `line > 0`) |

Tabs are rendered **conditionally**, so only the active one is mounted. Each one handles its own empty state ("No AST available. Fix any lexical or syntax errors...") because the backend stops at the first failing phase and returns later fields empty.

Choosing a sample, or pressing **Try it** in the docs, replaces `source` and clears `result`, so stale output never sits next to new code.

## State

All state lives in `CompilerPage`:

| State | Purpose |
|---|---|
| `source` | editor contents |
| `selectedSample` | sample dropdown value |
| `result` | last `CompileResponse`, or `null` |
| `loading`, `networkError` | request status |
| `activeTab` | `tokens`, `ast`, `symbols` or `tac` |
| `editorPct` | editor width as a percentage of the workspace (default 41.67, clamped to 20 to 80) |
| `outputHeight` | output panel height in pixels (default 220, minimum 72, maximum 75% of the window) |
| `docsOpen` | whether the docs drawer is open |

Components below it are presentational and receive props.

## Components

| Component | Notes |
|---|---|
| `CodeEditor` | `@monaco-editor/react` with `automaticLayout`, so it follows pane resizing. A `useEffect` turns diagnostics into Monaco markers with `setModelMarkers(model, 'banglang', ...)`. The editor uses Monaco's built-in C language mode for colouring, as BangLang has no Monaco grammar of its own |
| `TokenTable` | One row per token: a coloured category badge (`KEYWORD`, `IDENTIFIER`, `LITERAL`, `OPERATOR`, `DELIMITER`, `EOF`), token type, lexeme, line and column |
| `ASTViewer` | **Graph** (React Flow, non-draggable nodes, zoom controls, background grid) and **JSON** views |
| `SymbolTable` | Name, type, scope and line of each declared variable |
| `TACViewer` | Numbered instruction listing, labels highlighted, with a Copy button |
| `OutputPanel` | Phase badges, network error, diagnostics, "Compilation succeeded" line and the program output |
| `ResizeHandle` | The VS Code-style divider, described below |
| `DocsPanel` | The slide-in documentation drawer, described below |

### AST rendering
`utils/astToFlow.ts` walks the backend's `AstJsonNode` tree and produces React Flow `nodes` and `edges`. Positions come from a **dagre** top-to-bottom layout. Node colours are chosen by the node's `kind` through the `KIND_COLORS` table; an unknown `kind` falls back to a neutral grey. If the backend adds a node kind (as it did for `For`), add an entry there to give it a colour.

### Resizable panes
`ResizeHandle` implements the behaviour of a VS Code sash:

- a 1px line with an 8px invisible hit area, turning blue (`#007fd4`) on hover after a short delay and while dragging,
- window-level `pointermove` / `pointerup` listeners while dragging, plus a full-screen transparent overlay so Monaco can never swallow the pointer,
- double-click to reset (detected by timing two presses, because the overlay appears under the cursor on the first press and prevents a native `dblclick`),
- arrow keys for keyboard users (`role="separator"`, focusable).

`CompilerPage` turns the pointer position into a size: the editor width from the pointer's offset inside the workspace, the output height from its distance to the bottom of the page. The layout is always side by side, with the editor width as an inline percentage.

### Documentation drawer
`DocsPanel` is a fixed-position `aside` that slides in from the right (a `translate-x` transition, with `visibility` toggled so it is not focusable while closed). It has a section sidebar with scroll-spy, a backdrop, and closes on Escape or a backdrop click.

- The prose is written as JSX in the component. Code samples are rendered with a small regex highlighter and a **Try it** button that calls back into `CompilerPage` to load the snippet.
- Runnable snippets live in `data/docsExamples.ts`. They are plain strings so that they can be checked automatically: each one has been compiled against the backend and its documented output verified.
- The EBNF shown in the drawer is the `GRAMMAR` constant in `DocsPanel.tsx`.

## Configuration

| Setting | Where | Default |
|---|---|---|
| Backend URL | `VITE_API_URL` environment variable, read in `services/compilerApi.ts` | `http://localhost:8080` |
| Dev server port | `vite.config.ts` | `5173` |
| Tailwind content paths | `tailwind.config.js` | `index.html`, `src/**/*.{js,ts,jsx,tsx}` |

The backend sends permissive CORS headers, so the browser calls it directly without a dev proxy.

## Keeping it in sync with the backend

The frontend duplicates three things from the backend, and they must change together:

1. **The JSON contract** in `types/compiler.ts` (the `CompileResponse` shape).
2. **The language** presented in the docs drawer and samples (keywords, types, syntax). See [grammar.md](grammar.md).
3. **AST node kinds** that have a colour in `astToFlow.ts`.

When the language gains a feature, update the backend first, then the docs drawer text and examples, the sample programs, the grammar, and the AST colour if there is a new node kind.

## Known issues

- `pnpm build` runs `tsc -b` first and stops on two type errors (`monaco-editor` types in `CodeEditor.tsx`, `import.meta.env` in `compilerApi.ts`). Development and `vite build` are not affected.
- Pane sizes and the selected tab are not persisted; they reset on reload.
- There are no automated frontend tests.
