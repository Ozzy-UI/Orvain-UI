import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { cwd } from 'node:process';

/** The compiled `@orvain/tokens/css`, comments stripped. Tests run from packages/<framework>. */
export function readTokensCss(): string {
  const path = resolvePath(cwd(), '../tokens/dist/tokens.css');
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
}

/** Body of the first top-level rule (or rule nested in `@media …`) with this exact selector. */
export function ruleBody(css: string, selector: string, media?: string): string {
  let scope = css;
  if (media) {
    const at = css.indexOf(`@media ${media} {`);
    if (at === -1) throw new Error(`no @media ${media}`);
    scope = css.slice(at);
  }
  const start = scope.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`no rule ${selector}`);
  return scope.slice(start + selector.length + 2, scope.indexOf('}', start));
}

/** Custom properties declared in a rule body. */
export function declarations(body: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of body.matchAll(/(--orvain-[\w-]+):\s*([^;]+);/g)) out.set(m[1]!, m[2]!.trim());
  return out;
}

/** Resolves `var(--x)` chains against the declarations until a literal remains. */
export function resolve(decls: Map<string, string>, name: string): string {
  let value = decls.get(name);
  for (let i = 0; value !== undefined && i < 20; i++) {
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    if (!ref) return value.toLowerCase();
    value = decls.get(ref[1]!);
  }
  throw new Error(`${name} does not resolve to a literal`);
}

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
};

/** WCAG 2.x contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
