import { defineComponent, h } from 'vue';

/** A div around its content when `on`, else the content alone (no wrapper element). Internal to the accordion item blocks. */
export default defineComponent({
  name: 'AccordionItemsWrap',
  props: { on: { type: Boolean, default: false }, cls: { type: String, default: undefined } },
  setup(props, { slots }) {
    return () => (props.on ? h('div', { class: props.cls }, slots.default?.()) : slots.default?.());
  },
});
