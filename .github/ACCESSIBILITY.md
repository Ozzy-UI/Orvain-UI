# Accessibility

Orvain UI is built so that the products made with it can be used by everyone, with a mouse, a keyboard, a touch screen or assistive technology.

## Our commitment

- **Target:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.
- **Keyboard:** every interactive component can be reached and used with the keyboard, in a logical order.
- **Focus:** a visible focus ring on every interactive element (`:focus-visible`).
- **Semantics:** native elements first, with ARIA roles, names and states where native elements are not enough.
- **Colour:** text and icon colours in the tokens are chosen for contrast in both light and dark themes.
- **Motion:** animations are calm and are turned off when the system asks for reduced motion (`prefers-reduced-motion`).
- **High contrast:** key components keep their outlines in Windows high contrast mode (`forced-colors`).

## How it is tested

- Automated [axe](https://github.com/dequelabs/axe-core) checks run on every component story before a release.
- Unit tests cover roles, labels and keyboard behaviour.

## Supported environments

- **Browsers:** the latest two versions of Chrome, Edge, Firefox and Safari.
- **Frameworks:** React 18 and 19, Vue 3.5 and newer.

## Known limitations

- Accessibility also depends on how a component is used. For example, an icon-only button needs a label, and a chart needs a text summary nearby.
- Screen readers are not yet tested by hand on every release. If something reads badly, please tell us.

## Report a barrier

Open an issue with the **Accessibility barrier** template, or write to **hello@contactoussema.uk**. Say which component, which browser and assistive technology you used, what you expected and what happened. Accessibility reports are treated as bugs and fixed first.
