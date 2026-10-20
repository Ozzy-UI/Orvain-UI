import { readFileSync } from 'node:fs';
import { preprocessCSS, type Plugin, type ResolvedConfig } from 'vite';

const PREFIX = '\0orvain-css-keys:';
// The `.js` suffix keeps Vite's own CSS plugin (which matches `.css` ids) away.
const SUFFIX = '.keys.js';

/**
 * Test-only replacement for `*.module.css` imports (`@orvain/styles/…`):
 * exports `{ className: className }` for every key the stylesheet's class map
 * exports, without injecting any CSS.
 *
 * Why: Vitest's default CSS-module proxy returns a name for ANY key, so a class
 * the stylesheet doesn't have would pass `toHaveClass`. Processing the real CSS
 * fixes that but injects it into jsdom, whose selector engine throws on some
 * modern selectors used here (and `pointer-events: none` then blocks user-event).
 * Exporting just the real keys keeps class assertions honest and the DOM style-free.
 * The keys come from Vite's CSS Modules pass, the same one that the library
 * builds and the generated declarations (packages/styles/scripts/gen-types.mjs)
 * use, so tests, types and dist agree on what a stylesheet exports.
 */
export function cssModuleKeys(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'orvain:test-css-module-keys',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved;
    },
    async resolveId(source, importer) {
      if (!source.endsWith('.module.css') || !importer) return null;
      const resolved = await this.resolve(source, importer.replace(PREFIX, ''), { skipSelf: true });
      return resolved ? PREFIX + resolved.id + SUFFIX : null;
    },
    async load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const file = id.slice(PREFIX.length, -SUFFIX.length);
      const { modules = {} } = await preprocessCSS(readFileSync(file, 'utf8'), file, config);
      const map = Object.fromEntries(Object.keys(modules).map((k) => [k, k]));
      return `export default ${JSON.stringify(map)};`;
    },
  };
}
