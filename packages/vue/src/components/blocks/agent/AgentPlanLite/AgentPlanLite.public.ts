// Public entry for the component below, whose `steps[].icon` accepts icon
// NAMES ("search"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import AgentPlanLiteComponent from './AgentPlanLite.vue';

const AgentPlanLiteWithIconNames: typeof AgentPlanLiteComponent =
  /* @__PURE__ */ withIconNames(AgentPlanLiteComponent);
export default AgentPlanLiteWithIconNames;
