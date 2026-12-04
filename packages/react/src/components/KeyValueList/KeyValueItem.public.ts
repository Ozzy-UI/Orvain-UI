// Public entry for the component below, whose `icon` prop accepts icon NAMES
// ("calendar"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import { KeyValueItem as KeyValueItemComponent } from './KeyValueItem';

export const KeyValueItemWithIconNames: typeof KeyValueItemComponent = /* @__PURE__ */ withIconNames(KeyValueItemComponent);
