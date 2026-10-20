// The one part of `vite/client` the library uses. The full reference is left
// out on purpose: its `*.module.css` wildcard types every stylesheet as an
// open string map, which would hide unknown class names. CSS Modules are
// typed per file by @orvain/styles (scripts/gen-types.mjs).
interface ImportMetaEnv {
  readonly DEV: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
