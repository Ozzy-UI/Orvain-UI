import { Comment, Fragment, Text, h, isVNode, type Component, type FunctionalComponent, type VNode } from 'vue';

/** What a label or value can be in Vue: text, a number, a VNode or a component. */
export type KeyValueContent = string | number | VNode | Component;

/** True when slot output holds nothing visible (no nodes, only comments, or empty text). */
export function isEmptyNodes(nodes: readonly VNode[] | undefined): boolean {
  if (!nodes) return true;
  return nodes.every((n) => {
    if (n.type === Comment) return true;
    if (n.type === Text) return typeof n.children === 'string' && n.children.trim() === '';
    if (n.type === Fragment) return isEmptyNodes(Array.isArray(n.children) ? (n.children as VNode[]) : undefined);
    return false;
  });
}

/** True for null, undefined and '' (the empty values of an entry). */
export function isEmptyValue(v: KeyValueContent | null | undefined): boolean {
  return v == null || v === '';
}

/** Renders a `KeyValueContent`: text as text, a VNode as itself, a component as `h(component)`. */
export const KeyValueRender: FunctionalComponent<{ content: KeyValueContent | null | undefined }> = (props) => {
  const c = props.content;
  if (c == null) return null;
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (isVNode(c)) return c;
  return h(c);
};
KeyValueRender.props = ['content'];
