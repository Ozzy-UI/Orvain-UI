# Orvain UI + React AI console starter

A monochrome "Northwind Copilot" console (a fictional AI support product) built with the free Orvain UI components for React, on Vite and TypeScript. Every visual on the page is an Orvain component: a sidebar with a ⌘K search Input (a top bar and tabs on phones), one rounded panel split by hairlines, a SegmentedControl range switch, KPI cells with ProgressTrack meters, a resolved-by-agent Table, a GaugeTrack satisfaction gauge, ProgressTrack breakdowns for the insight and the open queue, an escalation card with Badges, a queue Table that turns into cards on phones, an Ask Copilot drawer with a toast, a ⌘K command menu and a light/dark switch. The CSS only does layout and type sizes.

[Orvain UI](https://orvain.dev) is a set of free components and blocks for React and Vue, in light and dark. The components used here come from `@orvain/react`. The full library of 600+ blocks is at [orvain.dev/pricing](https://orvain.dev/pricing).

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/Ozzy-UI/Orvain-UI/tree/main/examples/react-ai-console)
[![Open in CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/s/github/Ozzy-UI/Orvain-UI/tree/main/examples/react-ai-console)

## Run locally

```bash
npm install && npm run dev
```

Then open http://localhost:5173.

## How it works

- `@orvain/tokens/css` is imported once in the entry file.
- Satoshi is loaded from Fontshare in `index.html`. Without it the page uses the system font.
- Themes are switched with a `data-theme` attribute (`light` or `dark`) on `<html>`.

## Docs

Every component, with live examples: [orvain.dev/docs/components](https://orvain.dev/docs/components). Setup and theming: [orvain.dev/docs](https://orvain.dev/docs).

Licensed under the [Orvain UI Free Components Licence](https://github.com/Ozzy-UI/Orvain-UI/blob/main/LICENSE).
