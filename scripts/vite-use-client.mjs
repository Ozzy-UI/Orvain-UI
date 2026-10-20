// @ts-check
/**
 * `"use client"` for the @orvain/react ES build (React Server Components).
 *
 * A Next.js App Router page is a Server Component; importing a component that
 * calls hooks, creates context or wires event handlers from it fails unless the
 * component's module declares `"use client"`. Source files can't carry the
 * directive (Rollup drops module-level directives when it bundles), so this
 * plugin writes it into the emitted modules instead.
 *
 * Only modules that need the client get it: hooks (`useX(`, or imported from
 * React), `createContext`, or a JSX event handler (`onX:` in a props object).
 * The package entries and the other barrels stay unmarked, so a Server
 * Component can still import the plain exports (helpers, constants,
 * server-safe components) by value, and each marked module becomes its own
 * client boundary.
 *
 * Runs after every other plugin (`enforce: 'post'`, in `generateBundle`), so the
 * directive stays the first statement after the CSS imports are appended.
 * The CJS output is left alone: its chunks mix components with helpers, and
 * RSC bundlers resolve the `import` condition.
 *
 * @returns {import('vite').Plugin}
 */
export function useClientDirective() {
  return {
    name: 'orvain:use-client',
    apply: 'build',
    enforce: 'post',
    generateBundle(opts, bundle) {
      if (opts.format !== 'es') return;
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || !needsClient(chunk.code)) continue;
        chunk.code = `"use client";\n${chunk.code}`;
      }
    },
  };
}

// Hook calls (`useState(`, `React.useId(`, `usePresence(`), context creation,
// event-handler props in compiled JSX (`onClick: () => …`, `onKeyDown: handleKey`),
// and hooks imported from React (a module that only re-exports one, too).
const CLIENT_ONLY = /\buse[A-Z]\w*\s*\(|\bcreateContext\s*\(|[{,]\s*on[A-Z]\w*\s*:/;
const REACT_CLIENT_IMPORT = /import\s*\{[^}]*\b(use[A-Z]\w*|createContext)\b[^}]*\}\s*from\s*["']react["']/;

/** @param {string} code */
export function needsClient(code) {
  if (/^\s*["']use client["']/.test(code)) return false;
  return CLIENT_ONLY.test(code) || REACT_CLIENT_IMPORT.test(code);
}
