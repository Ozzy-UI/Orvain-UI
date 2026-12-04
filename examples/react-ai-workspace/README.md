# Orvain UI + React AI workspace

A calm "Northwind AI" support agent workspace built only from the free Orvain UI components and blocks for React, on Vite and TypeScript: KPI cards, an area trend, the model's context, a tool-call run, an agent plan, a model picker, a command menu (⌘K) and a light/dark switch. All figures are sample data of a fictional product.

[Orvain UI](https://orvain.dev) is a set of free components and blocks for React and Vue, in light and dark. Everything here comes from `@orvain/react`. The free blocks are listed at [orvain.dev/blocks](https://orvain.dev/blocks); the full library of 600+ blocks is at [orvain.dev/pricing](https://orvain.dev/pricing).

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/Ozzy-UI/Orvain-UI/tree/main/examples/react-ai-workspace)
[![Open in CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/s/github/Ozzy-UI/Orvain-UI/tree/main/examples/react-ai-workspace)

## Run locally

```bash
npm install && npm run dev
```

Then open http://localhost:5173.

## How it works

- `@orvain/tokens/css` is imported once in the entry file.
- Satoshi is loaded from Fontshare in `index.html`. Without it the page uses the system font.
- Themes are switched with a `data-theme` attribute (`light` or `dark`) on `<html>`; this screen starts dark.
- Each block is used as it ships, with its own surface. The page only lays them out in a grid.
- Press ⌘K (Ctrl K) or the Search button for the command menu; Esc or a click outside closes it.

## Docs

Every component, with live examples: [orvain.dev/docs/components](https://orvain.dev/docs/components). Setup and theming: [orvain.dev/docs](https://orvain.dev/docs).

Licensed under the [Orvain UI Free Components Licence](https://github.com/Ozzy-UI/Orvain-UI/blob/main/LICENSE).
