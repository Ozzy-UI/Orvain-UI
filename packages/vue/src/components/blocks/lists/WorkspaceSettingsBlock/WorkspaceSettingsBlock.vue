<script lang="ts">
import type { IconSource } from '@orvain/icons';
import type { SettingsGroupData } from '../ListParts/types';

export interface WorkspaceSettingsBlockProps {
  /** Heading of the card ("Workspace settings"). */
  title: string;
  /** The line under the heading. */
  description?: string;
  /** The header's icon square. Default: the settings hexagon. */
  icon?: IconSource;
  groups: SettingsGroupData[];
}
</script>

<script setup lang="ts">
import { ref, useId } from 'vue';
import { clsx } from 'clsx';
import { iconSettings } from '@orvain/icons';
import { enDataLists, motionMs } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import Text from '../../../Text/Text.vue';
import Switch from '../../../Switch/Switch.vue';
import { useMessages } from '../../../../internal/useMessages';
import CardHeader from '../ListParts/CardHeader.vue';
import ListTile from '../ListParts/ListTile.vue';
import ListToast from '../ListParts/ListToast.vue';
import { rowArrows, useSlidingHighlight } from '../ListParts/useSlidingHighlight';
import type { SettingsRowData } from '../ListParts/types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/WorkspaceSettingsBlock/WorkspaceSettingsBlock.module.css';
import { LiveRegion } from '../../../LiveRegion';
import Fold from '../../../Fold/Fold.vue';
import Divider from '../../../Divider/Divider.vue';

/** How long a Fold takes to settle: the highlight follows the row once it has. */

/**
 * Settings list: grouped rows (icon square, title, one line, the current value
 * on the trailing edge) under an ink-square header, with one highlight that
 * slides to the row under the pointer or focus. A link row opens its page and
 * is marked as the current one with a soft fill. A switch row is the
 * switch as a whole (one tab stop, Space toggles) and its line says what is
 * on. A danger row opens an inline confirmation under its row; nothing is
 * removed on the first click and Undo follows. Up, Down, Home and End move
 * between the rows.
 */
const props = withDefaults(defineProps<WorkspaceSettingsBlockProps>(), { description: undefined, icon: () => iconSettings });
const emit = defineEmits<{
  /** A link row was opened. The block marks it as the current page. */
  open: [id: string];
  /** A switch row was toggled. */
  switchChange: [id: string, checked: boolean];
  /** A danger row was confirmed. */
  delete: [id: string];
  /** Undo after a confirmed danger row. */
  undoDelete: [id: string];
}>();

const t = useMessages(enDataLists);
const uid = useId();
const all = props.groups.flatMap((g) => g.items);
const current = ref<string | null>(null);
const on = ref<Record<string, boolean>>(Object.fromEntries(all.filter((r) => r.kind === 'switch').map((r) => [r.id, !!r.defaultChecked])));
const openDanger = ref<string | null>(null);
const gone = ref<ReadonlySet<string>>(new Set());
const toast = ref<{ id: string; message: string } | null>(null);
const announcement = ref('');
const hl = useSlidingHighlight();
const boxEl = ref<HTMLElement | null>(null);
const setBox = (el: unknown) => {
  boxEl.value = el instanceof HTMLElement ? el : null;
  hl.setBox(el);
};
const rowEls = new Map<string, HTMLElement | null>();
const setRow = (id: string) => (el: unknown) => {
  // a ListRow hands over its component: the row is its root element
  const node = el && typeof el === 'object' && '$el' in el ? (el as { $el: unknown }).$el : el;
  rowEls.set(id, node instanceof HTMLElement ? node : null);
};

const kindOf = (r: SettingsRowData) => r.kind ?? 'link';
const switchLine = (r: SettingsRowData) => (on.value[r.id] ? (r.descriptionOn ?? r.description) : (r.descriptionOff ?? r.description));
const toggle = (r: SettingsRowData) => {
  const next = !on.value[r.id];
  on.value = { ...on.value, [r.id]: next };
  announcement.value = t(next ? 'data.lists.switchOn' : 'data.lists.switchOff', { name: r.title });
  emit('switchChange', r.id, next);
};
const closeDanger = (id: string) => {
  openDanger.value = null;
  window.setTimeout(hl.refresh, motionMs(undefined, 'slow'));
  rowEls.get(id)?.focus();
};
const clickDanger = (r: SettingsRowData) => {
  const open = openDanger.value === r.id;
  if (gone.value.has(r.id)) {
    announcement.value = r.doneDescription ?? '';
    return;
  }
  openDanger.value = open ? null : r.id;
  if (!open) announcement.value = t('data.lists.confirmDeletion');
  window.setTimeout(hl.refresh, motionMs(undefined, 'slow'));
};
const confirmDelete = (r: SettingsRowData) => {
  openDanger.value = null;
  gone.value = new Set(gone.value).add(r.id);
  toast.value = { id: r.id, message: r.doneMessage ?? r.title };
  rowEls.get(r.id)?.focus();
  window.setTimeout(hl.refresh, motionMs(undefined, 'slow'));
  emit('delete', r.id);
};
const undoDelete = () => {
  const id = toast.value?.id;
  if (!id) return;
  const n = new Set(gone.value);
  n.delete(id);
  gone.value = n;
  toast.value = null;
  announcement.value = t('data.lists.restored');
  emit('undoDelete', id);
};
const openLink = (r: SettingsRowData) => {
  current.value = r.id;
  announcement.value = t('data.lists.opened', { name: r.title });
  emit('open', r.id);
};
const onKeydown = (e: KeyboardEvent) => {
  const n = rowArrows(boxEl.value, e.key, document.activeElement);
  if (n) {
    e.preventDefault();
    n.focus();
  }
};
</script>

<template>
  <section :class="parts.root">
    <div :class="parts.card">
      <CardHeader :title="props.title" :description="props.description">
        <template #leading><ListTile :icon="props.icon" tone="ink" /></template>
      </CardHeader>
      <Divider tone="subtle" :decorative="false" />
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- arrow keys bubble up from the focusable rows inside -->
      <div
        :ref="setBox"
        :class="parts.slide"
        @pointerover="hl.onPointerover"
        @pointerleave="hl.onPointerleave"
        @focusin="hl.onFocusin"
        @focusout="hl.onFocusout"
        @keydown="onKeydown"
      >
        <span :ref="hl.setHl" :class="parts.hl" aria-hidden="true" />
        <div v-for="(g, gi) in props.groups" :key="g.label">
          <div :class="parts.groupLabel">
            <Text :id="`${uid}-g${gi}`" as="span" :size="14" weight="medium" tone="muted">{{ g.label }}</Text>
          </div>
          <div :class="parts.group" role="group" :aria-labelledby="`${uid}-g${gi}`">
            <template v-for="r in g.items" :key="r.id">
              <!-- switch row: the whole row is the switch -->
              <ListRow
                v-if="kindOf(r) === 'switch'"
                :ref="setRow(r.id)"
                role="switch"
                :selected="!!on[r.id]"
                :class="parts.lrow"
                data-lrow=""
                data-nav=""
                :aria-labelledby="`${uid}-${r.id}-t`"
                :aria-describedby="`${uid}-${r.id}-d`"
                @click="toggle(r)"
              >
                <template #leading><ListTile :icon="r.icon" :tone="r.tone ?? 'grey'" /></template>
                <template #title><span :id="`${uid}-${r.id}-t`">{{ r.title }}</span></template>
                <template #description><span :id="`${uid}-${r.id}-d`">{{ switchLine(r) }}</span></template>
                <!-- the switch is the row's picture of its state: decorative, so the row is the one control -->
                <template #trailing><span inert><Switch size="sm" :checked="!!on[r.id]" tabindex="-1" aria-hidden="true" :class="parts.toggle" /></span></template>
              </ListRow>

              <!-- danger row: an inline confirmation under the row -->
              <div v-else-if="kindOf(r) === 'danger'">
                <ListRow
                  :ref="setRow(r.id)"
                  :class="parts.lrow"
                  tone="danger"
                  :title="r.title"
                  :description="gone.has(r.id) ? (r.doneDescription ?? r.description) : r.description"
                  data-lrow=""
                  data-nav=""
                  data-danger=""
                  :aria-expanded="openDanger === r.id"
                  :aria-controls="`${uid}-${r.id}-c`"
                  @click="clickDanger(r)"
                >
                  <template #leading><ListTile :icon="r.icon" :tone="r.tone ?? 'grey'" /></template>
                </ListRow>
                <Fold :id="`${uid}-${r.id}-c`" :open="openDanger === r.id" fade>
                  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Escape bubbles up from the confirmation's own buttons -->
                  <div :class="styles.confirm" role="group" :aria-label="t('data.lists.confirmDeletion')" @keydown.esc.stop="closeDanger(r.id)">
                    <Text v-if="r.confirmText" as="p" :size="14" tone="secondary">{{ r.confirmText }}</Text>
                    <div :class="styles.actions">
                      <FlatButton variant="secondary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="closeDanger(r.id)">{{ t('data.lists.cancel') }}</FlatButton>
                      <FlatButton variant="primary" intent="error" size="xs" pill :left-icon="false" :right-icon="false" @click="confirmDelete(r)">{{ r.confirmLabel ?? r.title }}</FlatButton>
                    </div>
                  </div>
                </Fold>
              </div>

              <!-- link row: opens its page -->
              <ListRow
                v-else
                :ref="setRow(r.id)"
                :class="clsx(parts.lrow, current === r.id && parts.rowCurrent)"
                :title="r.title"
                :description="r.description"
                chevron
                data-lrow=""
                data-nav=""
                :aria-current="current === r.id ? 'true' : undefined"
                @click="openLink(r)"
              >
                <template #leading><ListTile :icon="r.icon" :tone="r.tone ?? 'grey'" /></template>
                <template v-if="r.value" #meta><Text as="span" size="inherit" tone="inherit" weight="inherit" truncate full-text-on-hover :class="parts.rowValue">{{ r.value }}</Text></template>
              </ListRow>
            </template>
          </div>
        </div>
      </div>
      <ListToast v-if="toast" undoable :message="toast.message" @undo="undoDelete" @done="toast = null" />
      <LiveRegion role="status" :message="announcement" />
    </div>
  </section>
</template>
