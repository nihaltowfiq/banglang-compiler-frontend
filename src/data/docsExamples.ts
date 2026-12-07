/**
 * Runnable BangLang snippets used by the Docs drawer.
 * Every example here is compiled and executed against the real backend in tests, so keep them valid.
 */
export const DOC_EXAMPLES = {
  hello: `// My first BangLang program
borno naam = "BangLang";
mudron("Hello, " + naam);`,

  types: `purno ayu = 21;
doshomik gorosori = 3.5;
shotto-mittha pass = true;
borno naam = "Nihal";
mudron(ayu);
mudron(gorosori);
mudron(pass);
mudron(naam);`,

  variables: `purno x = 10;
x = x + 5;
doshomik y = x * 1.5;   // purno values may be used where doshomik is expected
mudron(y);`,

  operators: `mudron(7 / 2);        // 3    (purno division drops the fraction)
mudron(7 / 2.0);      // 3.5
mudron(7 % 3);        // 1
mudron(2 + 3 * 4);    // 14
mudron((2 + 3) * 4);  // 20
mudron(!(3 > 5));     // true
mudron(5 == 5.0);     // true`,

  strings: `borno a = "Bang";
borno b = "Lang";
borno full = a + b;
mudron(full);
mudron(full == "BangLang");`,

  jodi: `purno marks = 75;
jodi (marks >= 80) {
    mudron("A+");
} noyto jodi (marks >= 60) {
    mudron("B");
} noyto {
    mudron("C");
}`,

  jokhon: `purno i = 1;
purno sum = 0;
jokhon (i <= 5) {
    sum = sum + i;
    i = i + 1;
}
mudron(sum);`,

  jonno: `jonno (purno i = 1; i <= 5; i++) {
    mudron(i);
}`,

  jonnoCountdown: `jonno (purno i = 3; i > 0; i--) {
    mudron(i);
}
mudron("Liftoff!");`,

  scope: `purno x = 1;
jodi (x == 1) {
    purno y = 2;
    mudron(x + y);   // x is visible inside the block
}
// mudron(y);        // error: y only exists inside the block`
} as const;

export type DocExampleKey = keyof typeof DOC_EXAMPLES;
