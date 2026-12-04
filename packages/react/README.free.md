# @orvain/react

[Orvain UI](https://orvain.dev) is the React and Vue design system your AI coding tools can read, with a matching Figma library and a hosted MCP server.

[Website](https://orvain.dev) · [Docs](https://orvain.dev/docs) · [Components](https://orvain.dev/docs/components) · [MCP server](https://orvain.dev/docs/mcp) · [GitHub](https://github.com/Ozzy-UI/Orvain-UI)

The free components of Orvain UI for React: buttons, form fields, tables, tabs,
alerts, modals and more, with accessible keyboard behaviour and
light and dark themes.

> Commercial software. See [LICENSE](./LICENSE). The free components may be used
> as described there. The full Orvain Library is a separate product at
> [orvain.dev](https://orvain.dev).

## Install

```bash
npm install @orvain/react
```

Peer dependency: `react` and `react-dom`, `^18` or `^19`.

## Setup

Import the design tokens once, at your application entry point:

```tsx
import '@orvain/tokens/css';
```

Component styles load with the components, so there is nothing else to import.
If your toolchain cannot import CSS from `node_modules` (CommonJS, Jest), import
`@orvain/react/style.css` instead.

### Typeface

For the intended look, add Satoshi from Fontshare (free). Paste this once in your HTML `<head>`:

```html
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap" />
```

Satoshi is not included in the package: its licence does not allow handing the font file
to others, so each project loads it from Fontshare. Without it, everything works and
renders in your system font. More in the [`@orvain/tokens` README](https://www.npmjs.com/package/@orvain/tokens).

## Usage

```tsx
import { FlatButton, Input } from '@orvain/react';

export function Example() {
  return (
    <>
      <Input label="Email address" placeholder="you@example.com" />
      <FlatButton label="Save changes" />
    </>
  );
}
```

## What is included

| Group | Components |
|---|---|
| Actions | Button, Link, Ghost Button, Fancy Button |
| Displaying data | Avatar, Avatar Group, Badge, Tag, Content Label, Content Divider, KBD, Rating Bar |
| Feedback | Alert, Toast, Tooltip, Banner |
| Form | Checkbox, Radio, Switch, Input, Text Area, Slider, Range Slider, Date Picker, Color Picker, OTP Input, File Upload, File Type Icons, Hint |
| Layout | Breadcrumbs, Segmented Control, Horizontal and Vertical Tab Menus |
| Navigation | Step Indicator |
| Overlays | Popover |
| Blocks | Accordion Items, Phone Sign In, Contact Form, Workspace Settings, KPI Card Row, Area Trend, Tabbed Inbox, Event Rows, Task Board, Getting Started, Tour Spotlight, Command Menu, Dropzone, Upload Field, Radio Cards, Marketing Navbar, Compact Rows Table, Simple Alert, Gauge, Usage Target, Dropdown Field, Button Group, Chevron Ends Pagination, Status Modal |
| AI blocks | AI Thinking, Tool Calls, Context Window, Model Picker, Smart Recommendation, Answer Feedback |
| Lite blocks | Agent Plan Lite, Agent Monitor Lite, Flow Connector Lite, Interactive Map Lite |

The full Orvain Library has many more components and blocks. See [orvain.dev](https://orvain.dev).
