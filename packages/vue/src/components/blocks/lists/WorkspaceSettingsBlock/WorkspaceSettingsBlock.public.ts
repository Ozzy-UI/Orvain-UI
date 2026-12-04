// Public entry for the component below, whose `icon` and groups[].items[].icon accept icon NAMES
// ("globe"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import WorkspaceSettingsBlockComponent from './WorkspaceSettingsBlock.vue';

const WorkspaceSettingsBlockWithIconNames: typeof WorkspaceSettingsBlockComponent = /* @__PURE__ */ withIconNames(WorkspaceSettingsBlockComponent);
export default WorkspaceSettingsBlockWithIconNames;
