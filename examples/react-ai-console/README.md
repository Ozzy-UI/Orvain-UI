# Orvain UI + React AI console starter

A monochrome "Northwind Copilot" console (a fictional AI support product) built with the free Orvain UI components for React, on Vite and TypeScript: a sidebar with a ⌘K search field (a top bar and tabs on phones) and one rounded panel split by hairlines, with a range dropdown, KPI cells with barcode charts, a resolved-conversations line chart with a target and a hover tooltip, a tick-ring satisfaction gauge, a live-agents tick meter, an insight, an open-queue split, an escalation card, a dense queue list that stacks on phones, an Ask Copilot drawer with a toast, a ⌘K command menu and a light/dark switch. It uses components only.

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
