// Public entry: props take icon names (see docs/icons.md). Library code imports ./RadioCardChoiceBlock.
import { withIconNames } from '@orvain/icons/resolve';
import { RadioCardChoiceBlock as RadioCardChoiceBlockComponent } from './RadioCardChoiceBlock';

export const RadioCardChoiceBlockWithIconNames: typeof RadioCardChoiceBlockComponent = /* @__PURE__ */ withIconNames(RadioCardChoiceBlockComponent);
