// @ts-check
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where the shared CSS Modules live (`@orvain/styles/*` resolves here). */
const STYLES_SRC = fileURLToPath(new URL('../packages/styles/src/', import.meta.url));

/**
 * Per-component CSS for the @orvain/react and @orvain/vue library builds.
 *
 * Vite's library mode (with `build.cssCodeSplit: true` and `preserveModules`)
 * emits one CSS file per module that imports CSS, but it never imports that
 * file from the JS module: the consumer gets loose CSS files and no way to load
 * only the ones they use. This plugin closes the gap:
 *
 *  1. ES output: every JS module whose code pulls in CSS gets
 *     `import "./X.css";` appended, after all its other imports, so a
 *     consumer bundler includes a component's CSS exactly when it includes
 *     the component's JS, and after the CSS of the components it uses. CSS
 *     Modules' class maps don't import their CSS themselves; the modules
 *     that import a class map do (see below).
 *  2. ES output: it still writes the aggregated `style.css` (every component)
 *     in the ES evaluation order of the emitted modules, so
 *     `import '@orvain/react/style.css'` keeps working unchanged and cascades
 *     exactly like the per-component imports.
 *  3. CJS output: stays CSS-free (CJS consumers such as Node `require`, Jest
 *     and SSR cannot load `.css`); the CSS files emitted for it are dropped
 *     because the ES output already ships them.
 *
 * Emitted CSS files are renamed from `*.module.css` to `*.css` (see
 * `libFileNames`) so a consumer's bundler never re-processes them as CSS
 * Modules (that would re-hash the already-hashed class names).
 *
 * @param {{ bundleName?: string }} [options]
 * @returns {import('vite').Plugin[]}
 */
export function libCss({ bundleName = 'style.css' } = {}) {
  /** CSS file name → id of the module it was compiled from, per output. */
  /** @type {WeakMap<object, Map<string, string>>} */
  const sourceOfCss = new WeakMap();

  /** @type {import('vite').Plugin} */
  const pre = {
    name: 'orvain:lib-css-sources',
    apply: 'build',
    // Before Vite's css-post plugin folds "pure CSS" chunks (plain `.css`
    // imports, Vue `<style>` blocks) into their importers and deletes them:
    // remember which module each CSS file came from.
    enforce: 'pre',
    generateBundle(opts, bundle) {
      if (opts.format !== 'es') return;
      const map = new Map();
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || !chunk.facadeModuleId) continue;
        for (const css of chunk.viteMetadata?.importedCss ?? []) map.set(css, chunk.facadeModuleId);
      }
      sourceOfCss.set(bundle, map);
    },
  };

  /** @type {import('vite').Plugin} */
  const post = {
    name: 'orvain:lib-css',
    apply: 'build',
    // After Vite's css-post plugin, which has by then folded the pure CSS
    // chunks into their importers' `viteMetadata.importedCss`.
    enforce: 'post',
    generateBundle(opts, bundle) {
      if (opts.format !== 'es') {
        for (const [fileName, item] of Object.entries(bundle)) {
          if (item.type === 'asset' && fileName.endsWith('.css')) delete bundle[fileName];
        }
        return;
      }

      // A Vue SFC's plain `<style>` block is imported by the SFC's main module
      // (`X.vue`), a pure re-export facade that Rollup bypasses: it binds
      // importers straight to the script module and hoists the CSS import
      // into them (the package entries, sibling components). Those hosts are
      // side-effect free, so a consumer's bundler would drop the CSS together
      // with them. Re-home the CSS onto the SFC's script module, which is
      // present whenever the component is used.
      const sources = sourceOfCss.get(bundle) ?? new Map();
      const chunks = /** @type {import('rollup').OutputChunk[]} */ (
        Object.values(bundle).filter((c) => c.type === 'chunk')
      );
      for (const [css, id] of sources) {
        const match = /^(.*\.vue)\?vue&type=style&.*lang\.css$/.exec(id);
        if (!match || id.includes('.module.')) continue;
        const sfc = match[1];
        const owner =
          chunks.find((c) => c.facadeModuleId?.startsWith(`${sfc}?vue&type=script`)) ??
          chunks.find((c) => c.facadeModuleId === sfc);
        if (!owner) continue;
        for (const chunk of chunks) chunk.viteMetadata?.importedCss.delete(css);
        owner.viteMetadata?.importedCss.add(css);
      }

      // CSS imports to write into each module. A CSS Module's class map
      // (`X.module.css.js`, a Vue `<style module>` block) has no imports of its
      // own, so a CSS import inside it would run at the point where its
      // importer imports the class map: before the component's other imports
      // if the class map comes first (Rollup reorders the imports of
      // side-effect-free modules). The parent's overrides of a child
      // component's styles (MegaMenuPanel's CTA button size over FlatButton) then
      // load before the child's CSS and lose. So the class map's CSS moves to
      // every module that imports the class map, after all of that module's
      // imports: dependencies' CSS first, then the module's own.
      // (Only the JS is rewritten; `viteMetadata` and so `style.css` below
      // are unchanged.)
      /** @type {Map<string, string[]>} */
      const cssImports = new Map();
      /** @param {string} fileName @param {Iterable<string>} css */
      const addCss = (fileName, css) => {
        const list = cssImports.get(fileName) ?? [];
        for (const file of css) if (!list.includes(file)) list.push(file);
        cssImports.set(fileName, list);
      };
      const classMaps = new Set(
        chunks
          .filter((c) => c.viteMetadata?.importedCss.size && isClassMap(c.facadeModuleId))
          .map((c) => c.fileName),
      );
      for (const chunk of chunks) {
        if (classMaps.has(chunk.fileName)) continue;
        const own = [...(chunk.viteMetadata?.importedCss ?? [])];
        for (const imp of chunk.imports) {
          if (classMaps.has(imp)) addCss(chunk.fileName, /** @type {any} */ (bundle[imp]).viteMetadata.importedCss);
        }
        if (own.length) addCss(chunk.fileName, own);
      }
      const classMapSheets = new Set(
        [...classMaps].flatMap((f) => [.../** @type {any} */ (bundle[f]).viteMetadata.importedCss]),
      );
      addSharedSheetDeps(chunks, classMaps, classMapSheets, cssImports);

      for (const chunk of chunks) {
        const css = cssImports.get(chunk.fileName);
        if (!css?.length) continue;
        const from = chunk.fileName.split('/').slice(0, -1);
        const lines = css.map((file) => `import ${JSON.stringify(relative(from, file))};`);
        // Appended, not prepended: ES import declarations evaluate in source
        // order wherever they sit, so a module's own CSS loads after the CSS
        // of the children it imports (children first, parent overrides last).
        chunk.code = `${chunk.code.replace(/\s*$/, '')}\n${lines.join('\n')}\n`;
      }

      // Aggregated style.css in ES evaluation order of the emitted modules
      // (entries in order, imports depth-first, then the module's own CSS):
      // the same order a consumer's bundler produces from the per-component
      // imports above, so global and per-component loading cascade alike.
      /** @type {string[]} */
      const order = [];
      const seen = new Set();
      /** @param {string} fileName */
      const collect = (fileName) => {
        const chunk = bundle[fileName];
        if (!chunk || chunk.type !== 'chunk' || seen.has(fileName)) return;
        seen.add(fileName);
        chunk.imports.forEach(collect);
        for (const css of chunk.viteMetadata?.importedCss ?? []) {
          if (!order.includes(css)) order.push(css);
        }
      };
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk' && chunk.isEntry) collect(chunk.fileName);
      }
      const source = order
        .map((file) => {
          const asset = bundle[file];
          return asset && asset.type === 'asset' ? String(asset.source) : '';
        })
        .join('');
      if (source) this.emitFile({ type: 'asset', fileName: bundleName, source });
    },
  };

  return [pre, post];
}

/**
 * A stylesheet shared by several modules (MegaMenuPanel.module.css, used by
 * MegaMenuPanel, MegaMenuLinkColumn, MegaMenuCtaLink, …) loads where the first of them
 * is evaluated: in a consumer that imports MegaMenuPanel, MegaMenuCtaLink (via
 * MegaMenuFooterBar) loads MegaMenuPanel.css before MegaMenuLinkColumn has loaded
 * MegaMenuLink.css, so MegaMenuPanel's overrides of the card could lose. Before
 * such a sheet, each module that uses it therefore also imports the CSS (only
 * the CSS, no JS) of the components that the sheet's other users import, in
 * their evaluation order. CSS of a module that itself depends on the sheet's
 * users (a parent, which must load after the sheet) is left out.
 *
 * Mutates `cssImports` (module file name → CSS files it imports, in order).
 *
 * @param {import('rollup').OutputChunk[]} chunks
 * @param {Set<string>} classMaps file names of class-map chunks (no CSS of their own)
 * @param {Set<string>} sheets CSS Module sheets (plain CSS imports, which are
 *   not a component's stylesheet, are left alone)
 * @param {Map<string, string[]>} cssImports
 */
function addSharedSheetDeps(chunks, classMaps, sheets, cssImports) {
  const byName = new Map(chunks.map((c) => [c.fileName, c]));
  /** @type {Map<string, string[]>} CSS loaded by evaluating a module, in order */
  const evalMemo = new Map();
  /** @param {string} fileName @param {Set<string>} stack @returns {string[]} */
  const evalCss = (fileName, stack = new Set()) => {
    const memo = evalMemo.get(fileName);
    if (memo) return memo;
    const chunk = byName.get(fileName);
    if (!chunk || stack.has(fileName) || classMaps.has(fileName)) return [];
    stack.add(fileName);
    const out = new Set();
    for (const imp of chunk.imports) for (const css of evalCss(imp, stack)) out.add(css);
    for (const css of cssImports.get(fileName) ?? []) out.add(css);
    stack.delete(fileName);
    const list = [...out];
    evalMemo.set(fileName, list);
    return list;
  };
  /** CSS loaded by a module's imports, before its own. @param {string} fileName */
  const depCss = (fileName) => {
    const out = new Set();
    for (const imp of byName.get(fileName)?.imports ?? []) for (const css of evalCss(imp)) out.add(css);
    return out;
  };

  /** @type {Map<string, string[]>} sheet → modules importing it */
  const users = new Map();
  for (const [fileName, list] of cssImports) {
    for (const css of list) users.set(css, [...(users.get(css) ?? []), fileName]);
  }
  /** @type {Map<string, Set<string>>} */
  const deps = new Map([...cssImports.keys()].map((f) => [f, depCss(f)]));

  /** @type {Map<string, string[]>} sheet → CSS to load before it */
  const before = new Map();
  for (const [sheet, list] of users) {
    if (list.length < 2 || !sheets.has(sheet)) continue;
    /** @type {Set<string>} */
    const pre = new Set();
    for (const user of list) for (const css of deps.get(user) ?? []) pre.add(css);
    pre.delete(sheet);
    // Leave out parents of the sheet: CSS whose own users depend on the sheet.
    for (const css of [...pre]) {
      if ((users.get(css) ?? []).some((u) => deps.get(u)?.has(sheet))) pre.delete(css);
    }
    if (pre.size) before.set(sheet, [...pre]);
  }
  if (!before.size) return;

  for (const [fileName, list] of cssImports) {
    const own = deps.get(fileName) ?? new Set();
    /** @type {string[]} */
    const next = [];
    for (const css of list) {
      for (const dep of before.get(css) ?? []) {
        if (!own.has(dep) && !next.includes(dep) && !list.includes(dep)) next.push(dep);
      }
      if (!next.includes(css)) next.push(css);
    }
    cssImports.set(fileName, next);
  }
}

/**
 * Whether a module is a CSS Module's class map: `X.module.css`, or a Vue
 * `<style module>` block.
 *
 * @param {string | null | undefined} id
 */
function isClassMap(id) {
  if (!id) return false;
  // `X.module.css`, or the virtual id of a `<style module>` block, which ends
  // in `lang.module.css` (`X.vue?vue&type=style&index=0&lang.module.css`).
  return /\.module\.css$/.test(id);
}

/**
 * Output names for the stylesheets of @orvain/styles, which live outside the
 * package's `src/` (Rollup would emit them under `dist/styles/src/…`): each
 * one is placed where it would sit if it lived next to its component,
 * `components/FlatButton/FlatButton.module.css` → `dist/components/FlatButton/`.
 *
 * @param {string} root the package directory (the Vite root)
 */
export function libFileNames(root) {
  /** @param {string} file absolute, or relative to `root` */
  const sharedPath = (file) => {
    const rel = path.relative(STYLES_SRC, path.resolve(root, file));
    return rel.startsWith('..') || path.isAbsolute(rel) ? null : rel.split(path.sep).join('/');
  };
  return {
    /**
     * `entryFileNames` for the ES output (`preserveModules`): a shared
     * stylesheet's class map becomes `components/X/X.module.css.js`.
     *
     * @param {import('rollup').PreRenderedChunk} chunk
     */
    entryFileNames(chunk) {
      const shared = chunk.facadeModuleId && sharedPath(chunk.facadeModuleId);
      return shared ? `${shared}.js` : '[name].js';
    },
    /**
     * `assetFileNames` for both outputs: keep each CSS file next to its module
     * (`components/FlatButton/FlatButton.css`) and drop the `.module` infix.
     *
     * @param {import('rollup').PreRenderedAsset} info
     */
    assetFileNames(info) {
      const original = info.originalFileNames?.[0];
      const shared = original && sharedPath(original);
      const name = shared ?? info.names?.[0] ?? 'asset';
      if (name.endsWith('.css')) return name.replace(/\.module\.css$/, '.css');
      return '[name]-[hash][extname]';
    },
  };
}

/**
 * @param {string[]} fromDir path segments of the importing chunk's directory
 * @param {string} to bundle-relative file name
 */
function relative(fromDir, to) {
  const target = to.split('/');
  let i = 0;
  while (i < fromDir.length && i < target.length - 1 && fromDir[i] === target[i]) i++;
  const up = fromDir.length - i;
  const rest = target.slice(i).join('/');
  return up ? `${'../'.repeat(up)}${rest}` : `./${rest}`;
}
