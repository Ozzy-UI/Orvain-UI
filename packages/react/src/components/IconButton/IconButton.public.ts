// Public entry for the component below, whose `icon` prop accepts icon NAMES
// ("close"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import { IconButton as IconButtonComponent } from './IconButton';

export const IconButtonWithIconNames: typeof IconButtonComponent = /* @__PURE__ */ withIconNames(IconButtonComponent);
