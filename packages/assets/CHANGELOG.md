# @orvain/assets

## 1.0.0

### Minor Changes

- dfe65b7: Foundations, logos and tokens: new `shadow.lift` (plus `lift-soft` and `lift-raised`), the blocks' own card lift, now used by the blocks that wrote it by hand; named radii `border-radius.lg-plus` (14) and `xl-plus` (20) and the pill token in place of literal 14/20/999 radii (same pixels). New logos `orvain`, `okta` and `hubspot`. `Logo` tiles go up to `xl` 40, `2xl` 44 and `3xl` 48px, and `mono` draws any logo in one colour. The sign-in blocks' Orvain tile uses the logo set. New logos `claude`, `google-gemini`, `vercel`, `proton-calendar` and `visa-wordmark`. `tileSize="fill"` lets a Logo tile take its parent's size and corners. Every block that drew its own brand logo (card networks, payment methods, connected apps, AI model tiles, share channels, sign-in providers, table company marks, the sidebar Figma mark) now uses the logo set on the Logo tile, at the same tile size; table rows and contact directory `logo` also accept a logo name.
- a23c063: Isometric illustrations for processing, session expired, something went wrong, success and under maintenance, in the same six variants as the rest of the set (`<set>-<filled|outlined|brand>-<floor|grid>`). They replace the flat `-a/-b/-c` artwork; the old names are aliases to the filled, outlined and brand floor versions. ErrorState, MaintenanceState and SuccessState default to the new artwork.
- 91cc4a4: The Tone tile is now the one file icon. `FileTypeIcon` draws it for every type (new: `radius`, any extension string for `type`), and ListParts `FileIcon`, upload rows and text-area attachments all render through it.

  Breaking: `FileTypeIcon` loses `appearance` (the sheet and glass tile looks) and the `FileTypeIconAppearance` type; `@orvain/assets` drops the orphan `file-types` set (`fileTypeFig`, `FileTypeName`); `@orvain/utils` drops `textAreas/fileArt` (a copy of `lists/fileIcon`, use `fileIconMarkup`).

### Patch Changes

- b9a282c: Smaller bundles, same rendering:

  - `style.css` is about 7% smaller (React 198 → 184 KB, Vue 196 → 182 KB gzip): compiled CSS Modules class names are shorter (`_k3x9q_root`). They were never public API.
  - `tokens.css` no longer ships the Color Picker, Dots, Input Type, Sliders, Spectrum and Type Icon component tokens that no component reads (1,755 → 1,578 variables). Every token stays in `tokens.full.css`.
  - Icon, logo, flag and illustration geometry is rounded to the precision of its viewBox: the full icon set is 21% smaller (99.6 → 78.6 KB gzip).
  - `GaugeTrack` costs about 20 KB gzip instead of 31 KB; `GaugeProgressBar` no longer ships two unused drawings.
  - `@orvain/tokens` `dist/index.js` drops its trailing comments (they remain as JSDoc in `index.d.ts`).

- fd11d06: One description on every npm page ("Orvain UI: the React and Vue design system your AI coding tools can read." plus what the package holds), keywords for AI and MCP search, and a links line under each README intro to the website, docs, components, MCP server and GitHub.

## 0.1.4

### Patch Changes

- Package metadata: the homepage is https://orvain.dev, and the repository and issue links point at the public Orvain-UI repository (the old links returned 404). Each README opens with a one-line description of Orvain UI.

## 0.1.3

## 0.1.2

## 0.1.1

## 0.1.0
