import { ReactNode, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Play, X } from 'lucide-react';
import { DOC_EXAMPLES, DocExampleKey } from '../data/docsExamples';

interface DocsPanelProps {
  open: boolean;
  onClose: () => void;
  /** Load a snippet into the editor. */
  onTry: (code: string) => void;
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const TOKEN_RE =
  /(\/\/.*)|("[^"\n]*")|(\b(?:shotto-mittha|purno|doshomik|borno)\b)|(\b(?:jodi|noyto|jokhon|jonno)\b)|(\bmudron\b)|(\b(?:true|false)\b)|(\b\d+(?:\.\d+)?\b)/g;

/** Tiny syntax highlighter for BangLang snippets. */
function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    const cls = m[1]
      ? 'text-slate-500 italic'
      : m[2]
        ? 'text-emerald-300'
        : m[3]
          ? 'text-sky-300'
          : m[4]
            ? 'text-fuchsia-300'
            : m[5]
              ? 'text-amber-300'
              : m[6]
                ? 'text-orange-300'
                : 'text-lime-300';
    out.push(
      <span key={key++} className={cls}>
        {m[0]}
      </span>
    );
    last = idx + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

function CodeBlock({ code, onTry }: { code: string; onTry?: (code: string) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-3 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">BangLang</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          {onTry && (
            <button
              onClick={() => onTry(code)}
              className="inline-flex items-center gap-1 rounded bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-sky-500"
            >
              <Play className="h-3 w-3" />
              Try it
            </button>
          )}
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-slate-200">
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

function Example({ name, onTry }: { name: DocExampleKey; onTry: (code: string) => void }) {
  return <CodeBlock code={DOC_EXAMPLES[name]} onTry={onTry} />;
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] text-sky-200">{children}</code>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-3 overflow-x-auto rounded-lg border border-slate-800">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-slate-900 text-[11px] uppercase tracking-wider text-slate-400">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((row, i) => (
            <tr key={i} className="align-top">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 text-slate-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="my-3 rounded-lg border-l-4 border-sky-500 bg-sky-500/10 px-3 py-2 text-[13px] text-slate-300">
      <span className="font-semibold text-sky-300">{title} </span>
      {children}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={`doc-${id}`} data-doc-section={id} className="scroll-mt-4 pb-8">
      <h2 className="mb-3 border-b border-slate-800 pb-2 text-lg font-bold text-white">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed text-slate-300">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  { id: 'intro', title: 'Introduction' },
  { id: 'quickstart', title: 'Quick start' },
  { id: 'types', title: 'Data types' },
  { id: 'variables', title: 'Variables' },
  { id: 'operators', title: 'Operators' },
  { id: 'strings', title: 'Strings' },
  { id: 'output', title: 'Output: mudron' },
  { id: 'jodi', title: 'Conditions: jodi / noyto' },
  { id: 'jokhon', title: 'Loops: jokhon / jonno' },
  { id: 'keywords', title: 'Keyword reference' },
  { id: 'grammar', title: 'Grammar' },
  { id: 'phases', title: 'How it compiles' },
  { id: 'errors', title: 'Errors & limits' }
];

const GRAMMAR = `program     ::= statement*
statement   ::= declaration ";" | assignment ";" | printStmt ";"
              | ifStmt | whileStmt | forStmt
declaration ::= type IDENTIFIER ("=" expression)?
assignment  ::= IDENTIFIER ("=" expression | "++" | "--")
printStmt   ::= "mudron" "(" expression ")"
ifStmt      ::= "jodi" "(" expression ")" block
                ("noyto" (ifStmt | block))?
whileStmt   ::= "jokhon" "(" expression ")" block
forStmt     ::= "jonno" "(" (declaration ";" | assignment ";" | ";")
                expression? ";" assignment? ")" block
block       ::= "{" statement* "}"
type        ::= "purno" | "doshomik" | "shotto-mittha" | "borno"
expression  ::= equality
equality    ::= comparison (("==" | "!=") comparison)*
comparison  ::= term ((">" | "<" | ">=" | "<=") term)*
term        ::= factor (("+" | "-") factor)*
factor      ::= unary (("*" | "/" | "%") unary)*
unary       ::= ("!" | "-") unary | primary
primary     ::= NUMBER | STRING | "true" | "false"
              | IDENTIFIER | "(" expression ")"`;

export default function DocsPanel({ open, onClose, onTry }: DocsPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  // Close on Escape, focus the close button when opened
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Highlight the section currently at the top of the scroll area
  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const top = container.getBoundingClientRect().top + 24;
    let current = SECTIONS[0].id;
    container.querySelectorAll<HTMLElement>('[data-doc-section]').forEach((el) => {
      if (el.getBoundingClientRect().top <= top) current = el.dataset.docSection ?? current;
    });
    setActive(current);
  };

  const goTo = (id: string) => {
    scrollRef.current
      ?.querySelector(`#doc-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActive(id);
  };

  const tryExample = (code: string) => {
    onTry(code);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-label="BangLang documentation"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(760px,100vw)] flex-col border-l border-slate-800 bg-slate-900 shadow-2xl transition-[transform,visibility] duration-300 ease-out ${
          open ? 'translate-x-0 visible' : 'invisible translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-sky-400" />
            <h1 className="text-base font-bold text-white">BangLang Documentation</h1>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close documentation"
            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          {/* Table of contents */}
          <nav className="hidden w-52 shrink-0 overflow-y-auto border-r border-slate-800 bg-slate-950/40 py-4 sm:block">
            <ul className="space-y-0.5">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => goTo(s.id)}
                    className={`block w-full border-l-2 px-4 py-1.5 text-left text-[13px] transition-colors ${
                      active === s.id
                        ? 'border-sky-400 bg-sky-500/10 font-semibold text-sky-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Content */}
          <div ref={scrollRef} onScroll={handleScroll} className="min-w-0 flex-1 overflow-y-auto px-6 py-5">
            <Section id="intro" title="Introduction">
              <p>
                <strong className="text-white">BangLang</strong> is a small, statically typed teaching language whose
                keywords are written in Bangla (in English letters). It is compiled by a Java engine that you can watch
                phase by phase: tokens, syntax tree, symbol table and three-address code.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Every statement ends with a semicolon <Code>;</Code>.
                </li>
                <li>
                  Comments start with <Code>//</Code> and run to the end of the line.
                </li>
                <li>Whitespace and indentation do not matter.</li>
                <li>
                  Names are case-sensitive and may contain letters, digits and <Code>_</Code>, but can't start with a
                  digit.
                </li>
                <li>Blocks are written with curly braces.</li>
              </ul>
              <p>
                Click <strong className="text-white">Try it</strong> on any example below to load it into the editor.
              </p>
            </Section>

            <Section id="quickstart" title="Quick start">
              <p>
                A program is a list of statements. This one stores a string and prints a greeting. Press{' '}
                <strong className="text-white">Compile</strong> to run it.
              </p>
              <Example name="hello" onTry={tryExample} />
            </Section>

            <Section id="types" title="Data types">
              <p>BangLang has four types. Every variable has one type, fixed when it is declared.</p>
              <Table
                head={['Type', 'Holds', 'Examples', 'English idea']}
                rows={[
                  [<Code key="a">purno</Code>, 'Whole numbers', <Code key="b">0 42 -7</Code>, 'int'],
                  [<Code key="c">doshomik</Code>, 'Decimal numbers', <Code key="d">3.14 0.5</Code>, 'float'],
                  [<Code key="e">shotto-mittha</Code>, 'True or false', <Code key="f">true false</Code>, 'bool'],
                  [<Code key="g">borno</Code>, 'Text', <Code key="h">"Hello"</Code>, 'string']
                ]}
              />
              <Note title="Note:">
                <Code>shotto-mittha</Code> (“true-false”) contains a hyphen, but it is a single keyword. The literals{' '}
                <Code>true</Code> and <Code>false</Code> stay in English.
              </Note>
              <Example name="types" onTry={tryExample} />
            </Section>

            <Section id="variables" title="Variables">
              <p>
                Declare a variable with its type, a name and an optional starting value. Assign later with{' '}
                <Code>=</Code>.
              </p>
              <CodeBlock code={`purno count = 0;   // declaration with a value\npurno total;       // declaration without a value\ncount = count + 1; // assignment\ncount++;           // same as count = count + 1\ncount--;           // same as count = count - 1`} />
              <ul className="list-disc space-y-1 pl-5">
                <li>The value must match the variable's type.</li>
                <li>
                  The one exception: a <Code>purno</Code> value may be used where a <Code>doshomik</Code> is expected.
                  The reverse is an error.
                </li>
                <li>
                  A variable must be declared before use, and can only be declared once per scope.
                </li>
                <li>
                  Give variables a value when you declare them. Reading one that was never assigned is not detected and
                  gives <Code>0</Code>.
                </li>
              </ul>
              <Example name="variables" onTry={tryExample} />

              <h3 className="pt-2 font-semibold text-white">Scope</h3>
              <p>
                Each <Code>{'{ }'}</Code> block of a <Code>jodi</Code>, <Code>noyto</Code> or <Code>jokhon</Code> has its
                own scope. Code inside a block can see variables from outside it, but not the other way round. The Symbol
                Table tab shows which scope each variable belongs to.
              </p>
              <Example name="scope" onTry={tryExample} />
              <Note title="Tip:">
                Avoid giving a variable inside a block the same name as one outside it. The compiler allows it, but when
                the program runs both share one storage slot.
              </Note>
            </Section>

            <Section id="operators" title="Operators">
              <p>Listed from highest precedence (binds tightest) to lowest. Use parentheses to change the order.</p>
              <Table
                head={['Level', 'Operators', 'Operands', 'Result']}
                rows={[
                  [1, <Code key="1">( )</Code>, 'grouping', '—'],
                  [2, <Code key="2">! -</Code>, <><Code>!</Code> shotto-mittha; <Code>-</Code> number</>, 'same type'],
                  [3, <Code key="3">* / %</Code>, 'numbers (% needs purno)', 'purno, or doshomik if either side is'],
                  [4, <Code key="4">+ -</Code>, <>numbers; also <Code>+</Code> on two borno</>, 'number, or borno'],
                  [5, <Code key="5">{'> < >= <='}</Code>, 'numbers', 'shotto-mittha'],
                  [6, <Code key="6">== !=</Code>, 'two of the same type (or two numbers)', 'shotto-mittha']
                ]}
              />
              <Example name="operators" onTry={tryExample} />
              <Note title="Careful:">
                Dividing two <Code>purno</Code> values gives a <Code>purno</Code> (<Code>7 / 2</Code> is <Code>3</Code>).
                Make one side <Code>doshomik</Code> to keep the fraction. There is no <Code>&amp;&amp;</Code> or{' '}
                <Code>||</Code>; combine conditions with nested <Code>jodi</Code>.
              </Note>
            </Section>

            <Section id="strings" title="Strings (borno)">
              <p>
                String literals are written in double quotes and may contain spaces and symbols. Join strings with{' '}
                <Code>+</Code> and compare them with <Code>==</Code> and <Code>!=</Code>.
              </p>
              <Example name="strings" onTry={tryExample} />
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  A string must end on the same line it starts. A missing closing quote gives an “Unterminated string
                  literal” error.
                </li>
                <li>
                  There are no escape sequences, so a <Code>"</Code> can't appear inside a string.
                </li>
                <li>
                  <Code>+</Code> needs a <Code>borno</Code> on both sides. <Code>"Age: " + 5</Code> is a type error.
                </li>
              </ul>
            </Section>

            <Section id="output" title="Output: mudron">
              <p>
                <Code>mudron(expression);</Code> evaluates the expression and prints the result in the Output panel at
                the bottom (“mudron” means “print”). Strings are printed without their quotes.
              </p>
              <CodeBlock code={`mudron("Total: ");\nmudron(2 + 3);`} onTry={tryExample} />
            </Section>

            <Section id="jodi" title="Conditions: jodi / noyto">
              <p>
                <Code>jodi</Code> (“if”) runs its block when the condition is <Code>true</Code>. An optional{' '}
                <Code>noyto</Code> (“otherwise”) block runs when it is <Code>false</Code>. The condition must be a{' '}
                <Code>shotto-mittha</Code> and must be in parentheses; both blocks always need braces.
              </p>
              <CodeBlock code={`jodi (x > 0) {\n    mudron("positive");\n} noyto {\n    mudron("zero or negative");\n}`} />
              <p>
                To test several conditions in turn, chain them with <Code>noyto jodi</Code> (“else if”). The first
                condition that is <Code>true</Code> wins, and a final <Code>noyto</Code> block catches everything
                else.
              </p>
              <Example name="jodi" onTry={tryExample} />
            </Section>

            <Section id="jokhon" title="Loops: jokhon">
              <p>
                <Code>jokhon</Code> (“while”) repeats its block for as long as the condition is <Code>true</Code>. Make
                sure something inside the loop eventually makes it false.
              </p>
              <Example name="jokhon" onTry={tryExample} />

              <h3 className="pt-2 font-semibold text-white">jonno: counted loops</h3>
              <p>
                <Code>jonno</Code> (“for”) puts the setup, the test and the step of a loop in one header, separated by
                semicolons:
              </p>
              <CodeBlock code={`jonno (initializer; condition; update) {\n    // body\n}`} />
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong className="text-white">initializer</strong> runs once, before the loop. It can declare a
                  variable (<Code>purno i = 0</Code>) or assign an existing one (<Code>i = 0</Code>).
                </li>
                <li>
                  <strong className="text-white">condition</strong> is checked before every round and must be a{' '}
                  <Code>shotto-mittha</Code>. The loop stops when it is <Code>false</Code>.
                </li>
                <li>
                  <strong className="text-white">update</strong> runs after every round: <Code>i++</Code>,{' '}
                  <Code>i--</Code> or an assignment such as <Code>i = i + 2</Code>.
                </li>
                <li>
                  Any of the three parts may be left empty, but both semicolons must stay.
                </li>
                <li>
                  A variable declared in the initializer only exists inside the loop.
                </li>
              </ul>
              <Example name="jonno" onTry={tryExample} />
              <Example name="jonnoCountdown" onTry={tryExample} />
              <Note title="Safety net:">
                The interpreter stops a program after 10,000 steps and adds a halt message to the output, so an infinite
                loop can't hang the page.
              </Note>
            </Section>

            <Section id="keywords" title="Keyword reference">
              <Table
                head={['Keyword', 'Purpose', 'Like in other languages']}
                rows={[
                  [<Code key="1">purno</Code>, 'whole-number type', 'int'],
                  [<Code key="2">doshomik</Code>, 'decimal type', 'float / double'],
                  [<Code key="3">shotto-mittha</Code>, 'true/false type', 'bool'],
                  [<Code key="4">borno</Code>, 'text type', 'string'],
                  [<Code key="5">jodi</Code>, 'conditional', 'if'],
                  [<Code key="6">noyto</Code>, 'alternative branch (noyto jodi = else if)', 'else / else if'],
                  [<Code key="7">jokhon</Code>, 'loop while true', 'while'],
                  [<Code key="8">jonno</Code>, 'counted loop', 'for'],
                  [<Code key="9">mudron</Code>, 'print a value', 'print'],
                  [<Code key="10">true</Code>, 'boolean literal', 'true'],
                  [<Code key="11">false</Code>, 'boolean literal', 'false']
                ]}
              />
              <p>
                Keywords can't be used as variable names. The English words <Code>int</Code>, <Code>while</Code>,{' '}
                <Code>print</Code> and so on are <em>not</em> keywords in BangLang; they are ordinary names.
              </p>
            </Section>

            <Section id="grammar" title="Grammar">
              <p>The complete syntax in EBNF. It matches the parser exactly.</p>
              <CodeBlock code={GRAMMAR} />
            </Section>

            <Section id="phases" title="How it compiles">
              <p>The compiler runs four phases in order and stops at the first one that reports an error.</p>
              <Table
                head={['Phase', 'What it does', 'Shown in']}
                rows={[
                  ['1. Lexer', 'Splits the source into tokens (keywords, names, numbers, strings, symbols).', 'Tokens tab'],
                  ['2. Parser', 'Checks the grammar and builds the abstract syntax tree.', 'AST tab'],
                  [
                    '3. Semantic analysis',
                    'Checks declarations, scopes and types; builds the symbol table.',
                    'Symbol Table tab'
                  ],
                  ['4. Code generation', 'Produces three-address code, then runs it to get the output.', 'TAC tab and Output panel']
                ]}
              />
              <p>
                Errors from the first three phases appear in the bottom panel and as red markers in the editor. When a
                phase fails, later tabs stay empty because those phases never ran.
              </p>
            </Section>

            <Section id="errors" title="Errors & limits">
              <p>Common messages and what causes them:</p>
              <Table
                head={['Message', 'Cause']}
                rows={[
                  [<Code key="1">Unexpected character '@'</Code>, 'A symbol BangLang doesn’t use (Lexer).'],
                  [<Code key="2">Unterminated string literal</Code>, 'A string with no closing quote on its line (Lexer).'],
                  [<Code key="3">Expected ';' after variable declaration</Code>, 'A missing semicolon (Parser).'],
                  [<Code key="4">Undeclared variable 'x'</Code>, 'Using a variable that was never declared, or is out of scope (Semantic).'],
                  [
                    <Code key="5">Type mismatch: cannot assign 'shotto-mittha' to variable 'x' of type 'purno'</Code>,
                    'The value’s type doesn’t fit the variable (Semantic).'
                  ],
                  [
                    <Code key="6">Condition in 'jodi' statement must be of type 'shotto-mittha'</Code>,
                    'A number or string used as a condition (Semantic).'
                  ],
                  [<Code key="7">Duplicate declaration of variable 'x'</Code>, 'Declaring the same name twice in one scope (Semantic).'],
                  [<Code key="8">Division by zero</Code>, 'A runtime warning; the program output is skipped.']
                ]}
              />
              <h3 className="pt-2 font-semibold text-white">Not in the language (yet)</h3>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Logical operators <Code>&amp;&amp;</Code> and <Code>||</Code>.
                </li>
                <li>Functions, arrays and user input.</li>
                <li>
                  <Code>+=</Code>, <Code>-=</Code> and the prefix forms <Code>++i</Code> / <Code>--i</Code>.
                </li>
                <li>Statements without braces: every block needs <Code>{'{ }'}</Code>.</li>
                <li>String escape sequences and multi-line strings.</li>
              </ul>
            </Section>
          </div>
        </div>
      </aside>
    </>
  );
}
