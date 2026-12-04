import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { theming as c } from '../../../../tests/cases/Theming';
import { contrast, declarations, readTokensCss, resolve, ruleBody } from '../../../../tests/setup/tokens-css';
import { stylesSrc } from '../../../../tests/setup/styles-src';

const css = readTokensCss();
const root = declarations(ruleBody(css, ':root'));
const value = (name: string) => resolve(root, `--orvain-color-${name}`);

const cssModules = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? cssModules(join(dir, e.name)) : e.name.endsWith('.module.css') ? [join(dir, e.name)] : [],
  );

describe(c.name, () => {
  it(c.darkOptIn, () => {
    const dark = '--orvain-color-surface-light: var(--orvain-color-primitive-zinc-950)';
    const media = '@media (prefers-color-scheme: dark) {';
    // Every dark declaration sits in a [data-theme="dark"] rule or in the system rule inside the media query.
    expect(css.split(media)).toHaveLength(2);
    expect(css.split(media)[1]!.trimStart().startsWith('[data-theme="system"] {')).toBe(true);
    expect(css.split(dark)).toHaveLength(3);
    expect(ruleBody(css, '[data-theme="dark"]')).toContain(dark);
    expect(ruleBody(css, ':root')).not.toContain(dark);
    expect(css).not.toContain(':root:not([data-theme="light"])');
  });

  it(c.systemMatchesDark, () => {
    const dark = declarations(ruleBody(css, '[data-theme="dark"]'));
    const system = declarations(ruleBody(css, '[data-theme="system"]', '(prefers-color-scheme: dark)'));
    // tokens.css re-declares only the shipped tokens per theme (~520); the full set has ~660.
    expect(system.size).toBeGreaterThan(400);
    expect(Object.fromEntries(system)).toEqual(Object.fromEntries(dark));
  });

  it(c.fontFamilySans, () => {
    expect(root.get('--orvain-global-font-family-sans')).toBe('var(--orvain-typography-font-family-primary)');
    expect(resolve(root, '--orvain-global-font-family-sans')).toContain("'satoshi'");
  });

  it(c.statusText, () => {
    const white = value('surface-light');
    for (const s of ['error', 'success', 'warning']) {
      const clear = value(`${s}-surface-clear`);
      for (const bg of [white, clear]) expect(contrast(value(`${s}-content-default`), bg)).toBeGreaterThanOrEqual(4.5);
      for (const bg of [white, clear, value(`${s}-surface-subtle`)]) {
        expect(contrast(value(`${s}-content-on-tint`), bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it(c.solidFills, () => {
    const white = value('content-on-solid');
    for (const s of ['error', 'success']) expect(contrast(white, value(`${s}-surface-solid`))).toBeGreaterThanOrEqual(4.5);
    for (const fill of ['success-surface-base', 'success-surface-hover', 'warning-surface-base', 'warning-surface-hover']) {
      expect(contrast(value('content-on-bright'), value(fill))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it(c.componentText, () => {
    // Text declarations in rules that style text (icon / check / glyph rules only need 3:1).
    const textDecl =
      /(?:^|[{;])\s*(color|--[a-z0-9-]+-(text|label|text-engaged|error-color|error-message|badge-text))\s*:\s*var\(--orvain-color-(success|warning|error)-border-focused/;
    const offenders: string[] = [];
    for (const file of cssModules(stylesSrc)) {
      const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, selector, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/icon|check|glyph/i.test(selector!)) continue;
        if (textDecl.test(`{${body}`)) offenders.push(`${file}: ${selector!.trim()}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
