// Public entry for the component below, whose `items[].icon` accepts icon NAMES
// ("calendar"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import { KeyValueList as KeyValueListComponent } from './KeyValueList';

export const KeyValueListWithIconNames: typeof KeyValueListComponent = /* @__PURE__ */ withIconNames(KeyValueListComponent);
