// Public entry: props take icon names (see docs/icons.md). Library code imports ./RadioCardChoiceBlock.vue.
import { withIconNames } from '@orvain/icons/resolve';
import RadioCardChoiceBlockComponent from './RadioCardChoiceBlock.vue';

const RadioCardChoiceBlockWithIconNames: typeof RadioCardChoiceBlockComponent = /* @__PURE__ */ withIconNames(RadioCardChoiceBlockComponent);
export default RadioCardChoiceBlockWithIconNames;
