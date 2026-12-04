import { Fragment, Text, defineComponent, h, type VNode } from 'vue';
import NarrowDash from '../NarrowDash/NarrowDash.vue';

function split(text: string): (string | VNode)[] {
  if (!text.includes('\u2013')) return [text];
  return [h(NarrowDash, { text })];
}

function narrow(nodes: VNode[]): (string | VNode)[] {
  return nodes.flatMap((v) => {
    if (v.type === Text && typeof v.children === 'string') return split(v.children);
    if (v.type === Fragment && Array.isArray(v.children)) return narrow(v.children as VNode[]);
    return [v];
  });
}

/** Slot content with its en dashes drawn by NarrowDash: text nodes are split, other nodes pass through (NarrowDash's `text` takes a string). */
export const NarrowSlot = defineComponent({
  name: 'NarrowSlot',
  setup: (_props, { slots }) => () => narrow(slots.default?.() ?? []),
});
