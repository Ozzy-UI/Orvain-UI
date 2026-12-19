import { defineComponent, type PropType, type VNode, type VNodeChild } from 'vue';

/** Renders a vnode (or a function returning one) handed over as data. Internal to the kanban parts. */
export const KanbanRender = defineComponent({
  name: 'KanbanRender',
  props: { node: { type: [Object, Function, String, Number, Array] as PropType<VNodeChild | (() => VNodeChild)>, default: null } },
  setup(props) {
    return () => {
      const n = props.node;
      return (typeof n === 'function' ? (n as () => VNodeChild)() : n) as VNode;
    };
  },
});
