// Public entry for the component below, whose events' lead.icon accepts icon NAMES
// ("pin"). See docs/icons.md and MessageComposer.public.ts.
import { withIconNames } from '@orvain/icons/resolve';
import EventRowsBlockComponent from './EventRowsBlock.vue';

const EventRowsBlockWithIconNames: typeof EventRowsBlockComponent = /* @__PURE__ */ withIconNames(EventRowsBlockComponent);
export default EventRowsBlockWithIconNames;
