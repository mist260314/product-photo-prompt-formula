// The Product Photo Prompt Formula — make.fun entry program.
//
// Writes the two-line entry (one reusable FORMULA with fill-in slots, one
// filled EXAMPLE) to $MAKEFUN_OUTPUT_DIR/entry.txt, defaulting to /output
// where the grader collects it. The brief caps the entry at 780 characters
// and 120 words, so the program validates its own output before writing
// and refuses to emit anything that would break the rules.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FORMULA_LINE =
  'FORMULA: E-commerce studio photo of [PRODUCT] in [FINISH], centered on ' +
  '[BACKGROUND: seamless warm-white backdrop], [ANGLE: 45-degree ' +
  'three-quarter, eye-level], [LENS: 85mm, f/8, tack-sharp], [LIGHTING: ' +
  'big softbox upper-left, bounce card right, faint rim light], [STYLE: ' +
  'clean catalog look, true color, soft contact shadow, no ' +
  'props/hands/text, square crop, wide margins, ultra-detailed].';

const EXAMPLE_LINE =
  'EXAMPLE: E-commerce studio photo of a ceramic pour-over dripper in ' +
  'speckled cream glaze, centered on a seamless warm-white backdrop, ' +
  '45-degree three-quarter, eye-level, 85mm, f/8, tack-sharp, big softbox ' +
  'upper-left, bounce card right, faint rim light, clean catalog look, ' +
  'true color, soft contact shadow, no props/hands/text, square crop, ' +
  'wide margins, ultra-detailed.';

const MAX_CHARS = 780;
const MAX_WORDS = 120;

// The seven decisions the formula locks down, in the order they appear.
// Two are bare fill-ins (product, finish); the other five carry a proven
// default after the colon so a seller can leave them untouched.
const EXPECTED_SLOTS = [
  'PRODUCT',
  'FINISH',
  'BACKGROUND',
  'ANGLE',
  'LENS',
  'LIGHTING',
  'STYLE',
];

// Canonical form: LF line endings, no trailing spaces on any line, no
// leading/trailing blank lines. Normalizing before validating means the
// char/word counts always describe exactly the bytes that get written,
// and repeated runs produce byte-identical output.
function normalize(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
}

// Pull the slot names out of the FORMULA line, e.g. "[BACKGROUND: ...]"
// yields "BACKGROUND". Comparing the full ordered list (not just checking
// each slot exists) also catches duplicates and accidental reordering.
function slotInventory(formulaLine: string): string[] {
  const names: string[] = [];
  for (const match of formulaLine.matchAll(/\[([A-Z]+)(?::|\])/g)) {
    names.push(match[1]);
  }
  return names;
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

function validate(entry: string): void {
  const lines = entry.split('\n');
  if (lines.length !== 2) {
    throw new Error(`entry must be exactly 2 lines, got ${lines.length}`);
  }
  if (!lines[0].startsWith('FORMULA: ')) {
    throw new Error('first line must start with "FORMULA: "');
  }
  if (!lines[1].startsWith('EXAMPLE: ')) {
    throw new Error('second line must start with "EXAMPLE: "');
  }

  const chars = entry.length;
  if (chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} chars, over the ${MAX_CHARS} cap`);
  }
  const words = countWords(entry);
  if (words > MAX_WORDS) {
    throw new Error(`entry is ${words} words, over the ${MAX_WORDS} cap`);
  }

  // The FORMULA line must carry exactly the seven expected slots, in
  // order, otherwise the formula is not actually reusable as advertised.
  const found = slotInventory(lines[0]);
  if (found.join(',') !== EXPECTED_SLOTS.join(',')) {
    throw new Error(
      `FORMULA slots are [${found.join(', ')}], ` +
        `expected [${EXPECTED_SLOTS.join(', ')}]`,
    );
  }
  // The EXAMPLE must be fully filled in: no leftover bracket slots.
  if (lines[1].includes('[') || lines[1].includes(']')) {
    throw new Error('EXAMPLE line still contains unfilled [slots]');
  }
  // And it should demonstrate the defaults: each defaulted slot's value
  // from the FORMULA line appears verbatim in the EXAMPLE, proving the
  // example really is the formula with only product/finish swapped.
  for (const match of lines[0].matchAll(/\[[A-Z]+: ([^\]]+)\]/g)) {
    if (!lines[1].includes(match[1])) {
      throw new Error(`EXAMPLE does not reuse the default "${match[1]}"`);
    }
  }
}

const entry = normalize(`${FORMULA_LINE}\n${EXAMPLE_LINE}`);
validate(entry);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.txt'), `${entry}\n`, 'utf8');

console.log(
  `wrote entry.txt: ${entry.length}/${MAX_CHARS} chars, ` +
    `${countWords(entry)}/${MAX_WORDS} words`,
);
