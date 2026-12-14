// The Product Photo Prompt Formula — writes the entry text to /output/entry.txt
// (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = `FORMULA: E-commerce studio photo of [PRODUCT] in [FINISH], centered on [BACKGROUND: seamless warm-white backdrop], [ANGLE: 45-degree three-quarter, eye-level], [LENS: 85mm, f/8, tack-sharp], [LIGHTING: big softbox upper-left, bounce card right, faint rim light], [STYLE: clean catalog look, true color, soft contact shadow, no props/hands/text, square crop, wide margins, ultra-detailed].
EXAMPLE: E-commerce studio photo of a ceramic pour-over dripper in speckled cream glaze, centered on a seamless warm-white backdrop, 45-degree three-quarter, eye-level, 85mm, f/8, tack-sharp, big softbox upper-left, bounce card right, faint rim light, clean catalog look, true color, soft contact shadow, no props/hands/text, square crop, wide margins, ultra-detailed.`;

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.txt'), ENTRY + '\n', 'utf8');
console.log(`wrote entry.txt (${ENTRY.length} chars, ${ENTRY.split(/\s+/).length} words)`);

// Self-check: the brief caps the entry at 780 characters / 120 words and
// wants exactly one FORMULA line plus one filled EXAMPLE line.
const chars = ENTRY.length;
const words = ENTRY.split(/\s+/).length;
if (chars > 780) throw new Error(`entry too long: ${chars} chars (max 780)`);
if (words > 120) throw new Error(`entry too long: ${words} words (max 120)`);
if (!ENTRY.startsWith('FORMULA: ') || !ENTRY.includes('\nEXAMPLE: ')) {
  throw new Error('entry must be one FORMULA line and one EXAMPLE line');
}
console.log(`entry ok: ${chars}/780 chars, ${words}/120 words`);
