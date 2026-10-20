import { Comment, Fragment, Text, type VNode } from 'vue';

function rendersSomething(nodes: unknown): boolean {
  if (!Array.isArray(nodes)) return nodes != null && nodes !== false && nodes !== '';
  return (nodes as VNode[]).some((n) => {
    if (n == null || typeof n !== 'object') return n != null && n !== false && n !== '';
    if (n.type === Comment) return false;
    if (n.type === Text) return typeof n.children === 'string' && n.children.trim() !== '';
    if (n.type === Fragment) return rendersSomething(n.children);
    return true;
  });
}

/**
 * Whether a (scoped) slot renders anything for these slot props — not just a
 * `v-if` placeholder comment or blank text. For per-item slots that stand in
 * for an optional React node field (`items[].icon`), so the wrapper around the
 * slot is left out for the items it has nothing for, as React leaves it out
 * when the field is unset (React's `item.x ? <div>{item.x}</div> : null`).
 * Call it from the template (render time).
 */
export function slotHasContent<P>(slot: ((props: P) => unknown) | undefined, props: P): boolean {
  return !!slot && rendersSomething(slot(props));
}
