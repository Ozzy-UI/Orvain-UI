// Public entry for the component below, whose `icon` prop accepts icon NAMES
// ("search"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import { BareInput as BareInputComponent } from './BareInput';

export const BareInputWithIconNames: typeof BareInputComponent = /* @__PURE__ */ withIconNames(BareInputComponent);
