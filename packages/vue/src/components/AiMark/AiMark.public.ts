// Public entry for the component below, whose `icon` prop accepts icon names
// (strings). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import AiMarkComponent from './AiMark.vue';

const AiMarkWithIconNames: typeof AiMarkComponent = /* @__PURE__ */ withIconNames(AiMarkComponent);
export default AiMarkWithIconNames;
