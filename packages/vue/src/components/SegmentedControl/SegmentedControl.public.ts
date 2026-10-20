// Public entry for the components below, whose props accept icon NAMES
// ("chevron-down"). `withIconNames` installs the name → icon lookup from
// `@orvain/icons/resolve` (which includes the icon registry) when the component
// is used, so names render synchronously, as they always have. The call is
// marked pure, so this file adds no module side effect and the CSS order of the
// package is unchanged. Library components import the component modules
// directly and pass icon definitions, so they never pull the registry.
// See docs/icons.md: every public component whose props take icon names
// is exported from the package entries through a file like this one.
import { withIconNames } from '@orvain/icons/resolve';
import GroupedToggleButtonComponent from './SegmentedControl.vue';

const SegmentedControlWithIconNames: typeof GroupedToggleButtonComponent = /* @__PURE__ */ withIconNames(GroupedToggleButtonComponent);
export default SegmentedControlWithIconNames;
