import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { cwd } from 'node:process';
import { describe, expect, it } from 'vitest';
import { tokenHookAllowlist, tokenReferences as c } from '../../../../tests/cases/TokenReferences';
import { stylesSrc } from '../../../../tests/setup/styles-src';

// Vitest runs from the package root.
const srcDir = join(cwd(), 'src');
const tokensCss = readFileSync(createRequire(join(cwd(), 'package.json')).resolve('@orvain/tokens/css'), 'utf8');

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : cssFiles(path);
    return /\.(css|vue)$/.test(entry.name) ? [path] : [];
  });
}

describe(c.name, () => {
  it(c.allDefined, () => {
    const defined = new Set(Array.from(tokensCss.matchAll(/(--orvain-[\w-]+)\s*:/g), (m) => m[1]));
    const undefinedRefs: string[] = [];
    for (const file of [...cssFiles(srcDir), ...cssFiles(stylesSrc)]) {
      // .vue files only count inside <style> blocks; scripts build names at runtime.
      const text = readFileSync(file, 'utf8');
      const css = file.endsWith('.vue')
        ? Array.from(text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g), (m) => m[1]).join('\n')
        : text;
      for (const [, name] of css.matchAll(/var\(\s*(--orvain-[\w-]+)/g)) {
        if (!name || defined.has(name) || tokenHookAllowlist.some((re) => re.test(name))) continue;
        undefinedRefs.push(`${relative(cwd(), file)}: ${name}`);
      }
    }
    expect(defined.size).toBeGreaterThan(1000);
    expect(undefinedRefs).toEqual([]);
  });
});
