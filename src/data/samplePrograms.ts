export interface SampleProgram {
  id: string;
  name: string;
  description: string;
  code: string;
}

export const SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'demo-precedence',
    name: 'Demo: Precedence & Arithmetic',
    description: 'Core demonstration program showing operator precedence and TAC generation',
    code: `// Core BangLang demonstration program
purno a = 10;
purno b = 20;
purno c = a + b * 2;
mudron(c);`
  },
  {
    id: 'conditional',
    name: 'Conditional (jodi / noyto)',
    description: 'Demonstrates relational comparison and branching in AST & TAC',
    code: `purno score = 75;
jodi (score >= 50) {
    mudron(score);
} noyto {
    mudron(0);
}`
  },
  {
    id: 'while-loop',
    name: 'Jokhon Loop (Optional Extension)',
    description: 'Demonstrates loop labels and conditional jumps in TAC',
    code: `purno i = 1;
purno sum = 0;
jokhon (i <= 5) {
    sum = sum + i;
    i = i + 1;
}
mudron(sum);`
  },
  {
    id: 'for-loop',
    name: 'Jonno Loop (for)',
    description: 'A counted loop with initializer, condition and ++ update',
    code: `jonno (purno i = 1; i <= 5; i++) {
    mudron(i);
}`
  },
  {
    id: 'else-if',
    name: 'Else-if (noyto jodi)',
    description: 'Chained conditions with noyto jodi',
    code: `purno marks = 75;
jodi (marks >= 80) {
    mudron("A+");
} noyto jodi (marks >= 60) {
    mudron("B");
} noyto {
    mudron("C");
}`
  },
  {
    id: 'strings',
    name: 'Strings (borno)',
    description: 'Declares string variables, concatenates them with + and prints the result',
    code: `borno name = "KAZI NIHAL TOWFIQ";
borno greeting = "Hello, " + name;
mudron(greeting);`
  },
  {
    id: 'err-syntax',
    name: 'Error: Missing Semicolon',
    description: 'Triggers a syntax error in the Parser phase',
    code: `purno x = 10
mudron(x);`
  },
  {
    id: 'err-undeclared',
    name: 'Error: Undeclared Variable',
    description: 'Triggers a semantic error for using an undeclared variable',
    code: `x = 10;
mudron(x);`
  },
  {
    id: 'err-type',
    name: 'Error: Type Mismatch',
    description: 'Triggers a semantic type mismatch error',
    code: `purno x = true;
mudron(x);`
  }
];
