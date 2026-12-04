// @ts-check
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where the shared CSS Modules live (`@orvain/styles/*` resolves here). */
const STYLES_SRC = fileURLToPath(new URL('../packages/styles/src/', import.meta.url));

const REPO = fileURLToPath(new URL('../', import.meta.url));

/**
 * CSS Modules options for the @orvain/react and @orvain/vue library builds:
 * scoped names `_<file>_<local>` (`_k3x9q_root`) in place of Vite's
 * `_<local>_<hash>_<line>`. Class names are about a fifth of the compiled CSS
 * and repeat in every class map; a per-file hash shared by all of a sheet's
 * classes compresses far better than a per-class one, and the local name keeps
 * DevTools readable. The file part hashes the stylesheet's path in the repo,
 * so React, Vue and the free builds agree and names don't move between builds.
 * A collision fails the build rather than sharing a class.
 * Vitest keeps its own naming (`css.modules.classNameStrategy`).
 *
 * @returns {import('vite').CSSModulesOptions}
 */
export function cssModules() {
  /** @type {Map<string, string>} scoped name → `file:local` that owns it */
  const owners = new Map();
  return {
    generateScopedName(local, file) {
      const rel = path.relative(REPO, file.split('?')[0]).split(path.sep).join('/');
      const owner = `${rel}:${local}`;
      const hash = createHash('sha256').update(rel).digest().readUIntBE(0, 6).toString(36);
      const name = `_${hash.padStart(5, '0').slice(-5)}_${local}`;
      const prev = owners.get(name);
      if (prev && prev !== owner) {
        throw new Error(`CSS Modules name ${name} collides: ${prev} and ${owner}`);
      }
      owners.set(name, owner);
      return name;
    },
  };
}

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
 *     exactly like the per-component imports. With `blocks` (below) the
 *     blocks' own stylesheets go to a second file, `blocks.css`, imported
 *     after style.css.
 *  3. CJS output: stays CSS-free (CJS consumers such as Node `require`, Jest
 *     and SSR cannot load `.css`); the CSS files emitted for it are dropped
 *     because the ES output already ships them.
 *
 * Emitted CSS files are renamed from `*.module.css` to `*.css` (see
 * `libFileNames`) so a consumer's bundler never re-processes them as CSS
 * Modules (that would re-hash the already-hashed class names).
 *
 * With `blocks`, style.css holds only the CSS of `blocks.coreEntry` (the
 * components) and `blocks.fileName` the rest (the blocks' own stylesheets), so
 * an app that uses only the components does not ship the blocks' CSS.
 *
 * @param {{ bundleName?: string, blocks?: { coreEntry: string, fileName: string } }} [options]
 * @returns {import('vite').Plugin[]}
 */
export function libCss({ bundleName = 'style.css', blocks } = {}) {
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
          if (classMaps.has(imp))
            addCss(chunk.fileName, /** @type {any} */ (bundle[imp]).viteMetadata.importedCss);
        }
        if (own.length) addCss(chunk.fileName, own);
      }
      /** @type {Map<string, string[]>} class map → its sheet(s) */
      const sheetsOf = new Map(
        [...classMaps].map((f) => [
          f,
          [.../** @type {any} */ (bundle[f]).viteMetadata.importedCss],
        ]),
      );
      const before = orderSheets(chunks, sheetsOf, cssImports);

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
      /** @param {string[]} entries @returns {string[]} */
      const evaluationOrder = (entries) => {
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
            for (const p of before(css)) if (!order.includes(p)) order.push(p);
            if (!order.includes(css)) order.push(css);
          }
        };
        entries.forEach(collect);
        return order;
      };
      const entries = chunks.filter((c) => c.isEntry);
      const order = evaluationOrder(entries.map((c) => c.fileName));
      /** @param {string[]} files */
      const sourceOf = (files) =>
        files
          .map((file) => {
            const asset = bundle[file];
            return asset && asset.type === 'asset' ? String(asset.source) : '';
          })
          .join('');
      // With `blocks`, the CSS that the core entry needs stays in style.css and
      // the rest (the blocks' own stylesheets) goes to its own file, loaded after it.
      const core = blocks && entries.find((c) => c.name === blocks.coreEntry);
      const inCore = new Set(core ? evaluationOrder([core.fileName]) : order);
      const source = sourceOf(order.filter((f) => inCore.has(f)));
      if (source) this.emitFile({ type: 'asset', fileName: bundleName, source });
      if (blocks) {
        const rest = sourceOf(order.filter((f) => !inCore.has(f)));
        if (rest) this.emitFile({ type: 'asset', fileName: blocks.fileName, source: rest });
      }
    },
  };

  return [pre, post];
}

/**
 * Orders the CSS imports so that every module's own stylesheet loads after the
 * CSS of everything it imports, whichever module happens to load a sheet first.
 *
 * A stylesheet shared by several modules (SwitchParts.module.css, used by
 * AccountRows, EmailRows, PendingSwitch, …) loads where the first of them is
 * evaluated. In a consumer that imports only EmailPreferencesBlock, PendingSwitch
 * may load SwitchParts.css before AccountRows has loaded the CSS of the parts it
 * imports (AppTile → CheckboxParts.css, LinkButton.css), and SwitchParts' overrides
 * of those parts could lose. So:
 *
 *  1. Every module M that uses sheets `own(M)` (through the class maps it
 *     imports) and imports a module T (not part of an import cycle with M)
 *     requires each CSS file in T's subtree to load before `own(M)`.
 *  2. Those requirements, taken transitively, give each CSS file the CSS that
 *     must load before it; a cycle is a real conflict and fails the build.
 *  3. Before each CSS file a module imports, it also imports (only the CSS, no
 *     JS) the files that must precede it and that its own imports do not load
 *     already, in one global order consistent with every requirement.
 *
 * Mutates `cssImports` (module file name → CSS files it imports, in order) and
 * returns, for a CSS file, the files that must load before it (for style.css).
 *
 * @param {import('rollup').OutputChunk[]} chunks
 * @param {Map<string, string[]>} sheetsOf class-map file name → its sheet(s)
 * @param {Map<string, string[]>} cssImports
 * @returns {(css: string) => string[]}
 */
function orderSheets(chunks, sheetsOf, cssImports) {
  const byName = new Map(chunks.map((c) => [c.fileName, c]));
  /** @param {string} f */
  const importsOf = (f) => (byName.get(f)?.imports ?? []).filter((i) => byName.has(i));
  /** @param {string} f */
  const own = (f) => importsOf(f).flatMap((i) => sheetsOf.get(i) ?? []);

  /** @type {Map<string, Set<string>>} module → modules reachable through its imports */
  const reachMemo = new Map();
  /** @param {string} f */
  const reach = (f) => {
    let set = reachMemo.get(f);
    if (set) return set;
    set = new Set();
    const stack = [f];
    while (stack.length) {
      const cur = /** @type {string} */ (stack.pop());
      for (const i of importsOf(cur)) {
        if (!set.has(i)) {
          set.add(i);
          stack.push(i);
        }
      }
    }
    reachMemo.set(f, set);
    return set;
  };
  /** @type {Map<string, Set<string>>} module → CSS its subtree imports */
  const baseMemo = new Map();
  /** @param {string} f */
  const base = (f) => {
    let set = baseMemo.get(f);
    if (set) return set;
    set = new Set();
    for (const m of [f, ...reach(f)]) for (const css of cssImports.get(m) ?? []) set.add(css);
    baseMemo.set(f, set);
    return set;
  };

  // 1. Requirements: css → CSS that must load before it. A module's subtree
  // also loads, through step 3, everything that must precede the CSS in it, so
  // the requirements are grown until they stop changing.
  /** @type {Map<string, Set<string>>} */
  const preds = new Map();
  /** @param {Iterable<string>} start @returns {Set<string>} start and everything that must precede it */
  const withPreds = (start) => {
    const out = new Set();
    const stack = [...start];
    while (stack.length) {
      const css = /** @type {string} */ (stack.pop());
      if (out.has(css)) continue;
      out.add(css);
      for (const p of preds.get(css) ?? []) stack.push(p);
    }
    return out;
  };
  for (let changed = true; changed;) {
    changed = false;
    for (const chunk of chunks) {
      const mine = own(chunk.fileName);
      if (!mine.length) continue;
      for (const t of importsOf(chunk.fileName)) {
        if (sheetsOf.has(t) || t === chunk.fileName || reach(t).has(chunk.fileName)) continue;
        for (const css of withPreds(base(t))) {
          if (mine.includes(css)) continue;
          for (const s of mine) {
            const set = preds.get(s) ?? new Set();
            if (!set.has(css)) {
              set.add(css);
              preds.set(s, set);
              changed = true;
            }
          }
        }
      }
    }
  }
  if (!preds.size) return () => [];

  // 2. One global order (depth-first topological sort), failing on a cycle.
  /** @type {Map<string, number>} */
  const rank = new Map();
  /** @type {Set<string>} */
  const onStack = new Set();
  /** @param {string} css @param {string[]} path */
  const visit = (css, path) => {
    if (rank.has(css)) return;
    if (onStack.has(css)) {
      const cyc = [...path.slice(path.indexOf(css)), css];
      throw new Error(`CSS order cycle: ${cyc.join(' → ')}`);
    }
    onStack.add(css);
    for (const p of [...(preds.get(css) ?? [])].sort()) visit(p, [...path, css]);
    onStack.delete(css);
    rank.set(css, rank.size);
  };
  for (const css of [...preds.keys()].sort()) visit(css, []);
  /** @type {Map<string, string[]>} css → every CSS that must precede it, in global order */
  const closure = new Map();
  /** @param {string} css @returns {string[]} */
  const before = (css) => {
    const memo = closure.get(css);
    if (memo) return memo;
    const out = new Set();
    for (const p of preds.get(css) ?? []) {
      for (const q of before(p)) out.add(q);
      out.add(p);
    }
    const list = [...out].sort(
      (a, b) => /** @type {number} */ (rank.get(a)) - /** @type {number} */ (rank.get(b)),
    );
    closure.set(css, list);
    return list;
  };

  // 3. Inject the missing predecessors in front of each CSS import.
  for (const [fileName, list] of [...cssImports]) {
    /** @type {Set<string>} CSS the module's imports load before its own */
    const loaded = new Set();
    for (const i of importsOf(fileName)) for (const css of base(i)) loaded.add(css);
    /** @type {string[]} */
    const next = [];
    for (const css of list) {
      for (const p of before(css)) if (!loaded.has(p) && !next.includes(p)) next.push(p);
      if (!next.includes(css)) next.push(css);
    }
    cssImports.set(fileName, next);
  }
  return before;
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
