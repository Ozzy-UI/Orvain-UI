<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-dark.png">
  <img src=".github/assets/cover-light.png" alt="Orvain UI free components and blocks" width="100%">
</picture>

# Orvain UI

### Free components and blocks for React and Vue.
Built for products with AI in them, and for the everyday screens every app needs. Light and dark themes, keyboard friendly, made to look finished from the first render.

[![Licence](https://img.shields.io/badge/licence-Orvain%20UI%20Free-black)](./LICENSE)
[![npm react](https://img.shields.io/npm/v/@orvain/react?label=%40orvain%2Freact&color=black)](https://www.npmjs.com/package/@orvain/react)
[![npm vue](https://img.shields.io/npm/v/@orvain/vue?label=%40orvain%2Fvue&color=black)](https://www.npmjs.com/package/@orvain/vue)
[![Free blocks](https://img.shields.io/badge/free%20blocks-20-black)](https://orvain.dev/blocks)
[![Themes](https://img.shields.io/badge/themes-light%20%2B%20dark-black)](https://orvain.dev)

[Website](https://orvain.dev) · [Components](https://orvain.dev/docs/components) · [Blocks](https://orvain.dev/blocks) · [Docs](https://orvain.dev/docs) · [Install](#install) · [Full library](https://orvain.dev/pricing)

</div>

## Contents

- [Why Orvain](#why-orvain)
- [Free blocks](#free-blocks)
- [Install](#install)
- [Components](#components)
- [Typeface](#typeface)
- [Repository layout](#repository-layout)
- [The full library](#the-full-library)
- [Licence](#licence)

## Why Orvain

- **Made for AI products.** Blocks for what AI features actually show: tool calls, plans, a context window, model choice, feedback on an answer.
- **The everyday screens too.** Sign in, settings, KPI cards, a task board, notifications and more, ready to drop in.
- **One look, light and dark.** Every component and block ships both themes, set by design tokens you can override.
- **React and Vue.** The same components in `@orvain/react` and `@orvain/vue`.
- **Accessible by default.** Real buttons, labels and keyboard behaviour.
- **Free for real work.** Use it in personal and commercial projects, client work included. See the [licence](./LICENSE).

## Free blocks

20 blocks, each shown here in your current theme. Click one to see it live, with its code, on orvain.dev.

### AI and agents

<table>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ai-thinking-dark.webp"><img src=".github/assets/previews/ai-thinking-light.webp" alt="AI thinking" width="100%"></picture></a><br><b>AI thinking</b><br>Quiet inline loader with a soft shimmer on the active words.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/tool-call-dark.webp"><img src=".github/assets/previews/tool-call-light.webp" alt="Tool call card" width="100%"></picture></a><br><b>Tool call card</b><br>One call to an app: what was asked, what came back, retries.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/context-window-dark.webp"><img src=".github/assets/previews/context-window-light.webp" alt="Context window" width="100%"></picture></a><br><b>Context window</b><br>What fills the model's context, by part, with a live meter.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/model-picker-dark.webp"><img src=".github/assets/previews/model-picker-light.webp" alt="Model picker" width="100%"></picture></a><br><b>Model picker</b><br>Choose a model with speed, cost and strengths side by side.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/smart-recommendation-dark.webp"><img src=".github/assets/previews/smart-recommendation-light.webp" alt="Smart recommendation" width="100%"></picture></a><br><b>Smart recommendation</b><br>One suggestion with its reason and a single action.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/answer-feedback-dark.webp"><img src=".github/assets/previews/answer-feedback-light.webp" alt="Answer feedback" width="100%"></picture></a><br><b>Answer feedback</b><br>Rate an answer and pick what went wrong.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/agent-plan-dark.webp"><img src=".github/assets/previews/agent-plan-light.webp" alt="Agent plan" width="100%"></picture></a><br><b>Agent plan</b><br>A checklist that fills in as the agent works, the current step open.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/agent-monitor-dark.webp"><img src=".github/assets/previews/agent-monitor-light.webp" alt="Agent monitor" width="100%"></picture></a><br><b>Agent monitor</b><br>Live time, spend and steps, with the last three steps.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/flow-connector-dark.webp"><img src=".github/assets/previews/flow-connector-light.webp" alt="Flow connector" width="100%"></picture></a><br><b>Flow connector</b><br>Three cards with an animated connector running between them.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/map-dots-dark.webp"><img src=".github/assets/previews/map-dots-light.webp" alt="Interactive map" width="100%"></picture></a><br><b>Interactive map</b><br>A dotted world map with glowing markers and one callout.</td></tr>
</table>

### Everyday screens

<table>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-sign-in-dark.webp"><img src=".github/assets/previews/ed-sign-in-light.webp" alt="Sign in" width="100%"></picture></a><br><b>Sign in</b><br>Password, passkey, Google or Apple, plus forgot password and create account.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-contact-form-dark.webp"><img src=".github/assets/previews/ed-contact-form-light.webp" alt="Contact form" width="100%"></picture></a><br><b>Contact form</b><br>Name, email and message with an attachment, beside a note on reply time.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-settings-dark.webp"><img src=".github/assets/previews/ed-settings-light.webp" alt="Settings list" width="100%"></picture></a><br><b>Settings list</b><br>Grouped rows with icons, values, a switch and a danger row.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-kpi-dark.webp"><img src=".github/assets/previews/ed-kpi-light.webp" alt="KPI cards" width="100%"></picture></a><br><b>KPI cards</b><br>Four stat cards with trend, change badge and a small chart.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-area-dark.webp"><img src=".github/assets/previews/ed-area-light.webp" alt="Trend chart" width="100%"></picture></a><br><b>Trend chart</b><br>One figure with its change and an area chart, with a forecast tail.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-notifications-dark.webp"><img src=".github/assets/previews/ed-notifications-light.webp" alt="Notifications" width="100%"></picture></a><br><b>Notifications</b><br>A list with tabs, unread dots, reactions and a follow back.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-activity-dark.webp"><img src=".github/assets/previews/ed-activity-light.webp" alt="Activity log" width="100%"></picture></a><br><b>Activity log</b><br>Who did what and when, grouped by day.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-kanban-dark.webp"><img src=".github/assets/previews/ed-kanban-light.webp" alt="Task board" width="100%"></picture></a><br><b>Task board</b><br>Columns with filters, task cards, owners, due dates and progress.</td></tr>
<tr><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-checklist-dark.webp"><img src=".github/assets/previews/ed-checklist-light.webp" alt="Getting started" width="100%"></picture></a><br><b>Getting started</b><br>A first-run checklist with a progress ring and steps that open.</td><td width="50%" valign="top"><a href="https://orvain.dev/blocks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/previews/ed-tour-dark.webp"><img src=".github/assets/previews/ed-tour-light.webp" alt="Spotlight tour" width="100%"></picture></a><br><b>Spotlight tour</b><br>A spotlight card pointing at a feature, with steps and next.</td></tr>
</table>

The map, flow connector, agent plan and agent monitor are the free versions of larger blocks in the full library, and are shown in their dark theme.

## Install

```bash
npm install @orvain/react   # or @orvain/vue
```

Import the design tokens once, where your app starts:

```tsx
import '@orvain/tokens/css';
```

Then use a component:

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

Needs React 18 or 19, or Vue 3. Full setup steps are in the [React](./packages/react/README.free.md) and [Vue](./packages/vue/README.free.md) readmes.

## Components

| Group | Components |
|---|---|
| Actions | Button, Link Button, Ghost Button, Fancy Button, Button Group |
| Displaying data | Avatar, Avatar Group, Badge, Tag, Fancy Tag, Table, Content Label, Content Divider, KBD, Progress Track, Gauge Track, Rating Bar |
| Feedback | Alert, Toast, Tooltip, Banner |
| Form | Checkbox, Radio, Switch, Input, Text Area, Dropdown, Slider, Range Slider, Date Picker, Color Picker, OTP Input, File Upload, File Type Icons, Hint |
| Layout | Accordion, Breadcrumbs, Segmented Control, Horizontal and Vertical Tab Menus |
| Navigation | Navbar, Pagination, Step Indicator |
| Overlays | Command Menu, Confirm Modal, Popover |

Browse them all with live examples at [orvain.dev/docs/components](https://orvain.dev/docs/components).

## Typeface

The components are designed for Satoshi. It is not included, because its licence does not allow redistribution. Load it free from Fontshare, see the [`@orvain/tokens` readme](./packages/tokens/README.md). Without it everything renders in the system font.

## Repository layout

```
packages/
  react/    @orvain/react    free components for React
  vue/      @orvain/vue      free components for Vue
  tokens/   @orvain/tokens   colours, type, spacing, radius, shadow
  icons/    @orvain/icons    icon set
  assets/   @orvain/assets   logos, flags, file icons, illustrations
  utils/    @orvain/utils    shared helpers
  styles/   shared style sources
scripts/    build and release checks
tests/      component test cases
.github/    images used by this readme
```

This repository is a read-only mirror, generated from the full Orvain UI repository at every release. Pull requests and direct commits here are not merged, because the next sync would overwrite them. Questions and bug reports are welcome as issues, see [CONTRIBUTING](./CONTRIBUTING.md).

## The full library

The paid library has 600+ blocks, a matching Figma library, a CLI and an MCP server for AI tools. See [orvain.dev](https://orvain.dev).

## Licence

Orvain UI Free Components Licence, see [LICENSE](./LICENSE).
