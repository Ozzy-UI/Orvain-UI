// Public entry for the component below, whose `steps[].icon` accepts icon
// NAMES ("search"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import AiThinkingComponent from './AiThinking.vue';

const AiThinkingWithIconNames: typeof AiThinkingComponent = /* @__PURE__ */ withIconNames(AiThinkingComponent);
export default AiThinkingWithIconNames;
