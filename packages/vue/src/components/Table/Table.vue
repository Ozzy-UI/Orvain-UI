<script lang="ts">
/**
 * The layout is slot-driven; native HTML attributes fall through via Vue's
 * `$attrs` (parity with `@orvain/react`'s `TableProps`).
 */
export type TableMobileLayout = 'scroll' | 'cards';

export interface TableProps {
  /** Phone layout (viewport ≤ 767px, `breakpoint.mobile.max`). `'scroll'`
   *  (default) keeps the grid and scrolls it sideways; `'cards'` stacks every
   *  body row into a bordered card, hides the header band visually (it stays
   *  in the accessibility tree) and shows each cell's `columnLabel` before its
   *  value (orvain.dev tables, design-approved). Desktop is unchanged. */
  mobileLayout?: TableMobileLayout;
}
</script>

<script setup lang="ts">
import {
  Comment,
  Fragment,
  computed,
  provide,
  useAttrs,
  type FunctionalComponent,
  type VNode,
} from 'vue';
import { clsx } from 'clsx';
import TableRow from './TableRow.vue';
import { TABLE_KEY } from './tableContext';
import styles from '@orvain/styles/components/Table/Table.module.css';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TableProps>(), { mobileLayout: 'scroll' });

const slots = defineSlots<{
  /** Optional toolbar rendered above the grid (e.g. `<TableToolbar />`). */
  toolbar?: () => unknown;
  /** Header band + body rows — compose `TableRow` + Table*Cell components.
   *  `TableRow header` rows are placed in `<thead>`, all others in `<tbody>`. */
  default?: () => VNode[];
}>();

provide(TABLE_KEY, true);

/** `aria-label` / `aria-labelledby` / `aria-describedby` name the `<table>`
 *  itself; every other attribute lands on the outer wrapper. */
const TABLE_ATTRS = ['aria-label', 'aria-labelledby', 'aria-describedby'];
const attrs = useAttrs();
const rootAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => !TABLE_ATTRS.includes(k))),
);
const tableAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => TABLE_ATTRS.includes(k))),
);
/** The scroll region takes the table's name (or "Table") so it is announced. */
const regionLabelledBy = computed(() => tableAttrs.value['aria-labelledby'] as string | undefined);
const regionLabel = computed(() =>
  regionLabelledBy.value ? undefined : ((tableAttrs.value['aria-label'] as string | undefined) ?? 'Table'),
);

/** Flattens fragments (`v-for`, `<template>`) so every row is split; drops comments. */
function flattenRows(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) => {
    if (node.type === Comment) return [];
    if (node.type === Fragment && Array.isArray(node.children)) {
      return flattenRows(node.children as VNode[]);
    }
    return [node];
  });
}

/** `<TableRow header>` compiles to `header: ''`, so only `false`/absent mean body. */
const isHeaderRow = (node: VNode) =>
  node.type === TableRow && node.props?.header !== undefined && node.props.header !== false;

/** Called once per render so the sections always reflect the current slot. */
function sections() {
  const rows = flattenRows(slots.default?.() ?? []);
  return [
    { tag: 'thead', cls: styles.head, rows: rows.filter(isHeaderRow) },
    { tag: 'tbody', cls: styles.body, rows: rows.filter((row) => !isHeaderRow(row)) },
  ].filter((section) => section.rows.length > 0);
}

/** Renders a pre-built vnode list in place. */
const VNodes: FunctionalComponent<{ nodes: VNode[] }> = (props) => props.nodes;
VNodes.props = ['nodes'];
</script>

<!--
  Table — Figma "Table" (node 8483:25068). Layout container that stacks an
  optional toolbar over a real <table>: header-band rows go in <thead>, body
  rows in <tbody>, so screen-reader table navigation works. The cells are the
  TableHeaderCell / TableCell primitives; Table only orchestrates geometry
  and semantics.
-->
<template>
  <div
    :class="clsx(styles.root, props.mobileLayout === 'cards' && styles.cards)"
    :data-mobile-layout="props.mobileLayout"
    v-bind="rootAttrs"
  >
    <slot name="toolbar" />
    <!-- Explicit roles: the table parts are re-displayed as flex boxes, which
         makes some engines (Safari) drop their implicit semantics. The
         `.scroll` wrapper is the horizontal scroll container on
         narrow viewports — `.root` no longer forces its own min-width.
         It is a named, focusable region so keyboard users can
         scroll it (WCAG 2.1.1); it borrows the table's name. -->
    <div
      :class="styles.scroll"
      role="region"
      tabindex="0"
      :aria-label="regionLabel"
      :aria-labelledby="regionLabelledBy"
    >
      <table role="table" :class="styles.grid" v-bind="tableAttrs">
        <component
          :is="section.tag"
          v-for="section in sections()"
          :key="section.tag"
          role="rowgroup"
          :class="clsx(styles.section, section.cls)"
        >
          <VNodes :nodes="section.rows" />
        </component>
      </table>
    </div>
  </div>
</template>
