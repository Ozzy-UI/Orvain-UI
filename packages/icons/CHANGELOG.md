# @orvain/icons

## 1.0.0

### Minor Changes

- 77c9d86: Base options for Tag, Progress Bar, Segmented Progress, Badge, Avatar, Avatar Group, Toast (new ToastChip), Voice Note, Sparkline, Tooltip, Slider, Flat Button, Link Button and AI Mark, plus filled check and X circle icons; blocks that waited for them now use the base parts. SkeuomorphicTag and the private AiVoiceNote are removed.
- f83ef06: Icons: blocks draw only icons from the set. The drawings the blocks kept in private tables and inline `<svg>`s are now registry icons (Orvain icon set names; `-rounded` where an older glyph had the name), with the same paths, so nothing moves. Names that drew the same icon are aliases of one canonical name (`iconAliases`, `iconAliasStrokes`). `size` takes the scale `xs`/`sm`/`md`/`lg`/`xl` (12/14/16/20/24) and `strokeWidth` the presets `regular` (1.5) and `medium` (1.6) (`iconSizes`, `iconStrokes`). Storybook: "All icons" shows each drawing once with its aliases and filters by set; the separate Editor Icons and All Variants pages are folded into it.
- 43e4cbf: Twelve new outline icons: `plug`, `utensils`, `chef-hat`, `bank`, `piggy-bank`, `heart-pulse`, `run`, `flask`, `test-tube`, `microscope`, `truck` and `plane` (`iconPlug`, `iconUtensils`, `iconChefHat`, …). They are drawn on the same 24-unit grid as the rest of the set and take their stroke width from the renderer.

### Patch Changes

- b9a282c: Smaller bundles, same rendering:

  - `style.css` is about 7% smaller (React 198 → 184 KB, Vue 196 → 182 KB gzip): compiled CSS Modules class names are shorter (`_k3x9q_root`). They were never public API.
  - `tokens.css` no longer ships the Color Picker, Dots, Input Type, Sliders, Spectrum and Type Icon component tokens that no component reads (1,755 → 1,578 variables). Every token stays in `tokens.full.css`.
  - Icon, logo, flag and illustration geometry is rounded to the precision of its viewBox: the full icon set is 21% smaller (99.6 → 78.6 KB gzip).
  - `GaugeTrack` costs about 20 KB gzip instead of 31 KB; `GaugeProgressBar` no longer ships two unused drawings.
  - `@orvain/tokens` `dist/index.js` drops its trailing comments (they remain as JSDoc in `index.d.ts`).

- fd11d06: One description on every npm page ("Orvain UI: the React and Vue design system your AI coding tools can read." plus what the package holds), keywords for AI and MCP search, and a links line under each README intro to the website, docs, components, MCP server and GitHub.
- 0079751: Switch blocks polish: every button and menu trigger is a DS pill button, strokes and greys drop to the lightest tokens, badges are soft and dotless (new CategoryTag), the unlink icon is redrawn, inner panels use concentric radii, Switch state fixes (disabled, read-only, inverse hover, settings thumb in RTL), and DataPrivacyBlock is removed (DataPrivacyReceiptBlock and DataPrivacyLevelsBlock stay).

## 0.1.4

### Patch Changes

- Package metadata: the homepage is https://orvain.dev, and the repository and issue links point at the public Orvain-UI repository (the old links returned 404). Each README opens with a one-line description of Orvain UI.

## 0.1.3

## 0.1.2

## 0.1.1

## 0.1.0
