<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  watch,
} from 'vue';
import { clsx } from 'clsx';
import { moveIndex } from '@orvain/utils';
import { useControllableState } from '../../../../internal/useControllableState';
import {
  commandMenuKey,
  getTabStops,
  getVisibleOptions,
  nextId,
} from './commandMenuContext';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuBlockVariant = 'default' | 'results' | 'categorised';

export interface CommandMenuBlockProps {
  variant?: CommandMenuBlockVariant;
  /** Accessible name of the dialog. */
  label?: string;
  /** Accessible name of the listbox. */
  listLabel?: string;
  /** Controlled open state (v-model:open). Omit (with `defaultOpen`) for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Controlled search text (v-model:query). */
  query?: string;
  defaultQuery?: string;
  /** Built-in filtering: options whose title / description / keywords do not
   *  contain the query hide themselves. Set false to filter yourself. */
  filter?: boolean;
  /** Close after an option runs (click or Enter). */
  closeOnSelect?: boolean;
  /** Move focus into the search when the menu opens (and on mount when open).
   *  Focus returns to the previously focused element on close. */
  autoFocus?: boolean;
  /** Ctrl/⌘ + this key toggles the menu from anywhere, e.g. "k". */
  hotkey?: string;
}

const props = withDefaults(defineProps<CommandMenuBlockProps>(), {
  variant: 'default',
  label: 'Command menu',
  listLabel: 'Commands',
  open: undefined,
  defaultOpen: true,
  query: undefined,
  defaultQuery: '',
  filter: true,
  closeOnSelect: true,
  autoFocus: true,
  hotkey: undefined,
});

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
  (e: 'update:query', query: string): void;
  (e: 'queryChange', query: string): void;
}>();

defineSlots<{
  header?(): unknown;
  default?(): unknown;
  footer?(): unknown;
  /** Replaces the list when the query matches nothing (React `emptyState`, node or `(query) => node`). Default: "No results for …". */
  emptyState?(props: { query: string }): unknown;
}>();

const variantClassMap: Record<CommandMenuBlockVariant, string> = {
  default: styles.variantDefault!,
  results: styles.variantResults!,
  categorised: styles.variantCategorised!,
};

const isResults = computed(() => props.variant === 'results' || props.variant === 'categorised');
const rootRef = ref<HTMLDivElement | null>(null);
const listRef = ref<HTMLDivElement | null>(null);
const listIdBase = nextId('cm-list');
const panelId = nextId('cm-panel');
// Selected tab id, reported by the tab bar so the content area can be its tabpanel.
const tabsActiveId = ref<string | null>(null);

const [isOpen, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (next) => {
    emit('update:open', next);
    emit('openChange', next);
  },
  name: 'CommandMenuBlock open',
});
const [query, setQuery] = useControllableState({
  value: () => props.query,
  defaultValue: props.defaultQuery,
  onChange: (next) => { emit('update:query', next); emit('queryChange', next); },
  name: 'CommandMenuBlock query',
});

// ── Active option + visible count, read from the DOM after each render ──
const activeId = ref<string | null>(null);
const count = ref(0);
let lastQuery: string | null = null;

function syncOptions() {
  if (!isResults.value) return;
  const options = getVisibleOptions(listRef.value);
  count.value = options.length;
  const queryChanged = lastQuery !== query.value;
  lastQuery = query.value;
  if (queryChanged || !options.some((o) => o.id === activeId.value)) {
    activeId.value = options[0]?.id ?? null;
  }
}

watch(query, () => nextTick(syncOptions), { flush: 'post' });
onUpdated(syncOptions);

function moveActive(to: 'next' | 'prev' | 'first' | 'last') {
  const options = getVisibleOptions(listRef.value);
  if (options.length === 0) return;
  const current = options.findIndex((o) => o.id === activeId.value);
  const el = options[moveIndex(to, current, options.length, () => false, true)]!;
  activeId.value = el.id;
  el.scrollIntoView?.({ block: 'nearest' });
}

function runActive() {
  const el = activeId.value ? document.getElementById(activeId.value) : null;
  if (!el || el.hidden) return false;
  el.click();
  return true;
}

function onItemSelect() {
  if (props.closeOnSelect) setOpen(false);
}

provide(commandMenuKey, {
  query,
  setQuery,
  filter: computed(() => props.filter),
  listId: computed(() => (isResults.value ? listIdBase : undefined)),
  activeId: computed(() => (isResults.value ? activeId.value : null)),
  setActiveId: (id) => {
    activeId.value = id;
  },
  count,
  moveActive,
  runActive,
  onItemSelect,
  panelId,
  setTabsActiveId: (id) => {
    tabsActiveId.value = id;
  },
});

// ── Focus on open, restore on close ──
let returnFocus: HTMLElement | null = null;
function focusInside() {
  returnFocus = document.activeElement as HTMLElement | null;
  const root = rootRef.value;
  const target = root?.querySelector<HTMLElement>('input') ?? getTabStops(root)[0] ?? root;
  target?.focus({ preventScroll: true });
}

watch(isOpen, (open, was) => {
  if (open && !was) {
    nextTick(focusInside);
  } else if (!open && was) {
    if (query.value) setQuery('');       // reset the search each time it closes
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
});

// ── Ctrl/⌘ + hotkey toggles ──
function onDocKeydown(e: KeyboardEvent) {
  if (!props.hotkey) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === props.hotkey.toLowerCase()) {
    e.preventDefault();
    setOpen(!isOpen.value);
  }
}

onMounted(() => {
  syncOptions();
  if (isOpen.value && props.autoFocus) focusInside();
  document.addEventListener('keydown', onDocKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onDocKeydown);
});

// ── Dialog keys: Escape clears then closes; Tab is trapped ──
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    if (query.value) setQuery('');
    else setOpen(false);
    return;
  }
  if (e.key === 'Tab') {
    const stops = getTabStops(rootRef.value);
    if (stops.length === 0) {
      e.preventDefault();
      return;
    }
    const first = stops[0]!;
    const last = stops[stops.length - 1]!;
    const current = document.activeElement as HTMLElement | null;
    const inside = !!current && stops.includes(current);
    if (e.shiftKey && (current === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  }
}

const rootClass = computed(() => clsx(styles.root, variantClassMap[props.variant]));

const headerClass = computed(() =>
  clsx(
    styles.headerSection,
    props.variant === 'results' && styles.headerSectionPadded,
    props.variant === 'categorised' && styles.headerSectionPaddedV,
  ),
);

const contentClass = computed(() =>
  clsx(
    styles.contentArea,
    isResults.value ? styles.contentAreaResults : styles.contentAreaEmpty,
  ),
);

const listAttrs = computed(() =>
  isResults.value
    ? { id: listIdBase, role: 'listbox', 'aria-label': props.listLabel }
    : tabsActiveId.value
      ? { id: panelId, role: 'tabpanel', 'aria-labelledby': tabsActiveId.value }
      : {},
);

const searching = computed(() => query.value.trim() !== '');
const noResults = computed(() => isResults.value && searching.value && count.value === 0);
const status = computed(() => {
  if (!isResults.value || !searching.value) return '';
  if (count.value === 0) return 'No results';
  return `${count.value} ${count.value === 1 ? 'result' : 'results'}`;
});
</script>

<template>
  <div
    ref="rootRef"
    :class="rootClass"
    role="dialog"
    aria-modal="true"
    :aria-label="label"
    :hidden="!isOpen"
  >
    <!-- Catches the keys bubbling up from the controls inside (Escape, Tab);
         layout-neutral (display: contents). -->
    <div :class="styles.keyScope" role="presentation" @keydown="onKeydown">
      <div v-if="$slots.header" :class="headerClass">
        <slot name="header" />
      </div>
      <div ref="listRef" :class="contentClass" v-bind="listAttrs" :hidden="noResults">
        <slot />
      </div>
      <div
        v-if="noResults"
        :class="clsx(styles.contentArea, styles.contentAreaEmpty, styles.noResults)"
      >
        <slot name="emptyState" :query="query">
          <p :class="styles.noResultsText">No results for “{{ query.trim() }}”</p>
        </slot>
      </div>
      <div role="status" :class="styles.srOnly">{{ status }}</div>
      <slot name="footer" />
    </div>
  </div>
</template>
