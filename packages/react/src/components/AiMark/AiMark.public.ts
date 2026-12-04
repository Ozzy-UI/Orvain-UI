// Public entry for the component below, whose `icon` prop accepts icon NAMES
// ("sparkle"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import { AiMark as AiMarkComponent } from './AiMark';

export const AiMarkWithIconNames: typeof AiMarkComponent = /* @__PURE__ */ withIconNames(AiMarkComponent);
