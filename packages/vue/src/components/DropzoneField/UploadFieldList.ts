import { Comment, Fragment, defineComponent, h, type VNode } from 'vue';
import styles from '@orvain/styles/components/DropzoneField/DropzoneField.module.css';

/** Flatten fragments (v-for / v-if) and drop comments so every row is one entry. */
function flatten(nodes: VNode[]): VNode[] {
  return nodes.flatMap((n) => {
    if (n.type === Comment) return [];
    if (n.type === Fragment && Array.isArray(n.children)) return flatten(n.children as VNode[]);
    return [n];
  });
}

/**
 * Figma field list box: 1px #F2F2F2, radius 12, padding 9, rows divided by
 * hairlines. Basic `<UploadedFile>` rows go in the default slot.
 */
export default defineComponent({
  name: 'UploadFieldList',
  setup(_props, { slots }) {
    return () => {
      const rows = flatten(slots.default?.() ?? []);
      const children: VNode[] = [];
      rows.forEach((row, i) => {
        if (i > 0) children.push(h('hr', { 'aria-hidden': 'true' }));
        children.push(row);
      });
      return h('div', { class: styles.list }, children);
    };
  },
});
