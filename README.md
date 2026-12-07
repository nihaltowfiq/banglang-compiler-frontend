# BangLang Compiler Frontend

The web interface for **BangLang**, a small educational programming language whose keywords are written in Bangla (in English letters). Write code in the editor, press **Compile**, and watch every compiler phase: tokens, an interactive syntax tree, the symbol table, three-address code and the program output.

It is a React single-page app that talks to the **banglang-compiler-backend** REST API. The compiler itself lives in that repository; this one only displays what it returns.

## Features

- **Monaco editor** with inline error markers placed from the compiler's line and column diagnostics.
- **Tokens, AST, Symbol Table and TAC tabs**, one per compiler phase.
- **Interactive AST graph** (React Flow with automatic layout) with a JSON view toggle.
- **Output panel** showing phase status, diagnostics and the program output.
- **Resizable panes**: drag the divider between the editor and the tabs, and the one above the output panel. Double-click a divider to reset it.
- **Built-in documentation drawer** (the **Docs** button): a full language reference with runnable examples. Click **Try it** to load an example into the editor.
- A dropdown of sample programs, including error cases.

## Tech stack

- React 18 and TypeScript
- Vite 5
- Tailwind CSS 3
- Monaco Editor (`@monaco-editor/react`)
- React Flow (`@xyflow/react`) and dagre for the AST layout
- lucide-react icons
- pnpm for dependency management

## Getting started

### Prerequisites
- Node.js 18 or newer
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- The backend running (see below)

### 1. Start the backend
Clone and run **banglang-compiler-backend**. It serves the API on `http://localhost:8080` by default.

### 2. Run the frontend
```bash
pnpm install
pnpm dev
```
Open **http://localhost:5173**.

### Other scripts
```bash
pnpm build      # type-check (tsc -b), then create a production build in dist/ (see Troubleshooting)
pnpm preview    # serve the production build locally
```

### Pointing at a different backend
The API address comes from the `VITE_API_URL` environment variable and defaults to `http://localhost:8080`. Create a `.env.local` file in the project root:

```bash
VITE_API_URL=http://localhost:9000
```
Restart `pnpm dev` after changing it. The backend allows cross-origin requests, so no proxy is needed.

## Using the app

1. Pick a sample from the dropdown, or write your own program.
2. Press **Compile**. The four phase badges at the bottom show which phases passed.
3. Explore the tabs: **Tokens**, **AST**, **Symbol Table**, **TAC**.
4. The **Output** section at the bottom shows what `mudron` printed. Errors show up there and as red markers in the editor.
5. Open **Docs** for the language reference.

```text
purno a = 10;
purno b = 20;
purno c = a + b * 2;
mudron(c);        // prints 50
```

## Project structure

```text
src/
├── main.tsx                     React entry point
├── App.tsx                      Root component, renders CompilerPage
├── index.css                    Tailwind layers and base styles
├── pages/
│   └── CompilerPage.tsx         The whole screen: header, editor, tabs, output, docs; owns all state
├── components/
│   ├── CodeEditor.tsx           Monaco wrapper with diagnostic markers
│   ├── TokenTable.tsx           Tokens tab
│   ├── ASTViewer.tsx            AST tab: graph and JSON views
│   ├── SymbolTable.tsx          Symbol Table tab
│   ├── TACViewer.tsx            TAC tab
│   ├── OutputPanel.tsx          Phase status, diagnostics and program output
│   ├── ResizeHandle.tsx         VS Code-style draggable divider
│   └── DocsPanel.tsx            Slide-in documentation drawer
├── services/
│   └── compilerApi.ts           fetch wrapper for POST /api/compile
├── types/
│   └── compiler.ts              TypeScript mirror of the backend response
├── utils/
│   └── astToFlow.ts             AST JSON to React Flow nodes and edges (dagre layout)
└── data/
    ├── samplePrograms.ts        Dropdown samples
    └── docsExamples.ts          Runnable examples used by the docs drawer
docs/
├── architecture.md
└── grammar.md
```

## Documentation

- [docs/architecture.md](docs/architecture.md): how the UI is organised and how data flows through it
- [docs/grammar.md](docs/grammar.md): the BangLang language reference this UI presents (the authoritative spec is in the backend repository)

## Troubleshooting

**"Failed to reach compiler backend" or a network error in the output panel.** The backend isn't running or isn't at the expected address. Start it, or set `VITE_API_URL`.

**`pnpm install` fails with `ERR_PNPM_IGNORED_BUILDS`.** pnpm blocks dependency build scripts until you allow them. This project allows esbuild's in `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  esbuild: true
```
(`pnpm-workspace.yaml` is only used for this setting; it does not define a multi-package workspace.)

**A change doesn't show up in the browser.** Hard-refresh with `Ctrl+Shift+R`. If the dev server still serves old code, restart `pnpm dev`.

**`pnpm build` fails at the type-check step.** Two known type errors stop `tsc -b` before the bundle is built:
- `CodeEditor.tsx`: `Cannot find module 'monaco-editor'` (the file imports types from a package that is not a direct dependency).
- `compilerApi.ts`: `Property 'env' does not exist on type 'ImportMeta'` (the project has no `vite/client` type reference, e.g. a `src/vite-env.d.ts`).

`pnpm dev` is unaffected, and `pnpm exec vite build` (which skips type-checking) produces a working bundle. Until these two are fixed, use that command for production builds.
