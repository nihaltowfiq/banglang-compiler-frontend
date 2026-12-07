# BangLang Language Reference

This is the language reference that the frontend presents in its **Docs** drawer and in its sample programs. The **authoritative specification** lives in the backend repository (`docs/grammar.md` in **banglang-compiler-backend**), because the compiler's parser defines the language. If the two ever disagree, the backend is right and this file should be updated.

## Keywords

| Keyword | Meaning | Like |
|---|---|---|
| `purno` | whole-number type | `int` |
| `doshomik` | decimal type | `float` |
| `shotto-mittha` | true/false type (one keyword, hyphen included) | `bool` |
| `borno` | text type | `string` |
| `jodi` | conditional | `if` |
| `noyto` | alternative branch; `noyto jodi` chains conditions | `else` / `else if` |
| `jokhon` | loop while a condition holds | `while` |
| `jonno` | counted loop | `for` |
| `mudron` | print a value | `print` |
| `true`, `false` | boolean literals | |

Comments start with `//`. Every simple statement ends with `;`. Blocks use `{ }` and are mandatory for `jodi`, `noyto`, `jokhon` and `jonno`.

## Grammar (EBNF)

```ebnf
program       ::= statement*

statement     ::= declaration ";"
                | assignment ";"
                | printStmt ";"
                | ifStmt
                | whileStmt
                | forStmt

declaration   ::= type IDENTIFIER ("=" expression)?
assignment    ::= IDENTIFIER ( "=" expression | "++" | "--" )
printStmt     ::= "mudron" "(" expression ")"

ifStmt        ::= "jodi" "(" expression ")" block ( "noyto" ( ifStmt | block ) )?
whileStmt     ::= "jokhon" "(" expression ")" block
forStmt       ::= "jonno" "(" forInit expression? ";" assignment? ")" block
forInit       ::= declaration ";" | assignment ";" | ";"

block         ::= "{" statement* "}"
type          ::= "purno" | "doshomik" | "shotto-mittha" | "borno"

expression    ::= equality
equality      ::= comparison ( ( "==" | "!=" ) comparison )*
comparison    ::= term ( ( ">" | "<" | ">=" | "<=" ) term )*
term          ::= factor ( ( "+" | "-" ) factor )*
factor        ::= unary ( ( "*" | "/" | "%" ) unary )*
unary         ::= ( "!" | "-" ) unary | primary
primary       ::= INT_LITERAL | FLOAT_LITERAL | STRING_LITERAL
                | "true" | "false" | IDENTIFIER | "(" expression ")"
```

## Operator precedence (highest to lowest)

| Level | Operators |
|---|---|
| 1 | `( )`, literals, identifiers |
| 2 | unary `!`, `-` |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `>` `<` `>=` `<=` |
| 6 | `==` `!=` |

## Rules worth knowing

- **Types:** each variable has one type. A `purno` value may be used where a `doshomik` is expected; nothing else converts implicitly.
- **Conditions** of `jodi`, `jokhon` and `jonno` must be `shotto-mittha`.
- **Strings:** double-quoted, single line, no escapes. `+` joins two `borno` values; `==` and `!=` compare them.
- **Division:** `purno / purno` is integer division (`7 / 2` is `3`). `%` needs `purno` operands.
- **Scope:** each block has its own scope; a `jonno` header variable exists only inside its loop.
- **`x++` / `x--`** are statements (and loop updates), not expressions.
- **Safety:** programs stop after 10,000 interpreter steps.

## Where this appears in the frontend

| What | File |
|---|---|
| The prose, tables and EBNF shown in the Docs drawer | `src/components/DocsPanel.tsx` (the `GRAMMAR` constant holds the EBNF) |
| Runnable examples | `src/data/docsExamples.ts` |
| Dropdown samples | `src/data/samplePrograms.ts` |
| The "Types:" hint above the editor | `src/pages/CompilerPage.tsx` |

When the language changes, update the backend first, then each of these.
