<script setup lang="ts">
import { computed, nextTick, onUpdated, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { iconCheck, iconClock, iconMoreHorizontal, type IconSource } from '@orvain/icons';
import Avatar from '../../../Avatar/Avatar.vue';
import type { PersonaId } from '../../../Avatar/personas';
import Badge from '../../../Badge/Badge.vue';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Fold from '../../../Fold/Fold.vue';
import IconBase from '../../../Icon/IconBase.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import Menu from '../../../Menu/Menu.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useControllableState } from '../../../../internal/useControllableState';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { usePresence } from '../../../../internal/usePresence';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TaskRow.module.css';

export interface TaskRowSubtask {
  label: string;
  done?: boolean;
}

export interface TaskRowMenuItem {
  id: string;
  label: string;
  icon?: IconSource;
  /** Draws the row in the error colour (delete). */
  destructive?: boolean;
  disabled?: boolean;
}

export interface TaskRowAssignee {
  name: string;
  src?: string;
  persona?: PersonaId;
  initials?: string;
  online?: boolean;
}

/**
 * TaskRow — one task: a real Checkbox, the title, meta Badges (due, due soon, a ring with
 * the subtask count), the assignee, row actions shown on hover or focus and a ⋯ menu
 * (Menu + DropdownMenuItem, placed with useFloating). Subtasks are real checkboxes.
 */
export interface TaskRowProps {
  /** The task's words. Without one the row shows only its description. */
  title?: string | undefined;
  /** A second, quieter line under the title (the `description` slot takes rich text). */
  description?: string | undefined;
  /** `false` drops the checkbox (a row that only reads). Default true. */
  checkbox?: boolean;
  /** Spoken name of the checkbox when there is no title text. */
  checkboxLabel?: string | undefined;
  /** Checked: the title is struck through and muted. */
  done?: boolean;
  /** Due label ("Today"): a soft Badge. */
  due?: string | undefined;
  /** Due soon: the Badge takes the warning tone. */
  dueSoon?: boolean;
  /** A second meta Badge with a clock ("30 min"). */
  meta?: string | undefined;
  /** What shows with a tick while done ("Done 10:30"). */
  doneNote?: string | undefined;
  subtasks?: TaskRowSubtask[];
  /** Controlled (v-model:subtasksOpen): the subtask list is open. */
  subtasksOpen?: boolean | undefined;
  defaultSubtasksOpen?: boolean;
  /** Spoken name of the subtask toggle. Default "{done} of {total} subtasks". */
  subtasksLabel?: string | undefined;
  assignee?: TaskRowAssignee | undefined;
  /** Rows of the ⋯ menu. Without them there is no menu button. */
  menuItems?: TaskRowMenuItem[];
  /** Name of the ⋯ button. Default "More actions for {title}". */
  menuLabel?: string | undefined;
  /** Controlled (v-model:menuOpen): the menu is open. */
  menuOpen?: boolean | undefined;
  defaultMenuOpen?: boolean;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
  as?: 'li' | 'div';
}

const props = withDefaults(defineProps<TaskRowProps>(), {
  title: undefined,
  description: undefined,
  checkbox: true,
  checkboxLabel: undefined,
  done: false,
  due: undefined,
  dueSoon: false,
  meta: undefined,
  doneNote: undefined,
  subtasks: () => [],
  subtasksOpen: undefined,
  defaultSubtasksOpen: false,
  subtasksLabel: undefined,
  assignee: undefined,
  menuItems: () => [],
  menuLabel: undefined,
  menuOpen: undefined,
  defaultMenuOpen: false,
  disabled: false,
  state: 'default',
  as: 'li',
});
const label = computed(() => props.checkboxLabel ?? props.title ?? '');
const emit = defineEmits<{
  'update:done': [done: boolean];
  doneChange: [done: boolean];
  'update:subtasksOpen': [open: boolean];
  subtasksOpenChange: [open: boolean];
  subtaskChange: [index: number, done: boolean];
  menuSelect: [id: string];
  'update:menuOpen': [open: boolean];
  menuOpenChange: [open: boolean];
}>();
defineSlots<{
  /** Rich words in place of `title`. */
  title?(): unknown;
  /** Extra IconButtons for the row actions (shown on hover and focus). */
  actions?(): unknown;
  /** Rich body text under the title (the `description` prop takes plain text). */
  description?(): unknown;
  /** Extra items at the end of the meta line (a Badge). */
  badges?(): unknown;
}>();

const uid = useId();
const subsId = `${uid}-subs`;
const menuId = `${uid}-menu`;
const subDone = computed(() => props.subtasks.filter((s) => s.done).length);

const [open, setOpen] = useControllableState({
  value: () => props.subtasksOpen,
  defaultValue: props.defaultSubtasksOpen,
  onChange: (next) => {
    emit('update:subtasksOpen', next);
    emit('subtasksOpenChange', next);
  },
  name: 'TaskRow subtasksOpen',
});
const [menuOpenValue, setMenuOpen] = useControllableState({
  value: () => props.menuOpen,
  defaultValue: props.defaultMenuOpen,
  onChange: (next) => {
    emit('update:menuOpen', next);
    emit('menuOpenChange', next);
  },
  name: 'TaskRow menuOpen',
});

const triggerRef = ref<{ $el?: unknown } | null>(null);
const menuRef = ref<{ $el?: unknown } | null>(null);
const isOpen = computed(() => menuOpenValue.value && !props.disabled && props.menuItems.length > 0);
const menuEl = () => (menuRef.value?.$el instanceof HTMLElement ? menuRef.value.$el : null);
const triggerEl = () => (triggerRef.value?.$el instanceof HTMLElement ? triggerRef.value.$el : null);
const { present } = usePresence(() => isOpen.value, menuRef as never);
useFloating({
  open: () => present.value,
  anchor: () => triggerRef.value,
  floating: () => menuRef.value,
  options: () => ({ offset: 4, side: 'bottom', align: 'end' }),
});

useDismiss({
  open: isOpen,
  ignore: [menuRef, triggerRef],
  onDismiss: (reason) => {
    const hadFocus = menuEl()?.contains(document.activeElement) ?? false;
    setMenuOpen(false);
    if (reason === 'escape' && hadFocus) triggerEl()?.focus();
  },
});

// Roving tabindex and the first focus, once the menu is in the DOM.
let pendingFocus: 'first' | 'last' | null = null;
function syncMenuFocus() {
  const el = menuEl();
  if (!isOpen.value || !el) return;
  setMenuRovingItem(el);
  if (pendingFocus) {
    focusMenuItem(el, pendingFocus);
    pendingFocus = null;
  }
}
onUpdated(syncMenuFocus);
function openWith(which: 'first' | 'last') {
  pendingFocus = which;
  setMenuOpen(true);
  void nextTick(syncMenuFocus);
}
function onTriggerKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    openWith('first');
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    openWith('last');
  }
}
function onMenuKeyDown(e: KeyboardEvent) {
  const el = menuEl();
  if (!el) return;
  if (handleMenuKeydown(e, el)) return;
  if (e.key === 'Tab') setMenuOpen(false);
}
function select(item: TaskRowMenuItem) {
  setMenuOpen(false);
  triggerEl()?.focus();
  emit('menuSelect', item.id);
}
function tick(next: boolean) {
  emit('update:done', next);
  emit('doneChange', next);
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.done && styles.done,
    props.disabled && styles.disabled,
    props.state === 'hover' && styles.forceHover,
    props.state === 'focus' && styles.forceFocus,
    isOpen.value && styles.menuOpen,
  ),
);
const menuClass = clsx(floatingClass, styles.menu);
</script>

<template>
  <component :is="props.as" :class="rootClass" :role="props.as === 'div' ? 'listitem' : undefined">
    <span v-if="props.checkbox" :class="styles.check">
      <Checkbox brand :checked="props.done" :disabled="props.disabled" :aria-label="label" @checked-change="tick" />
    </span>
    <span v-else aria-hidden="true" />
    <div :class="styles.main">
      <p v-if="props.title || $slots.title" :class="styles.title"><slot name="title">{{ props.title }}</slot></p>
      <div v-if="props.description != null || $slots.description" :class="styles.desc"><slot name="description">{{ props.description }}</slot></div>
      <div v-if="props.due || props.meta || $slots.badges || props.subtasks.length > 0 || (props.done && props.doneNote)" :class="styles.meta">
        <Badge v-if="props.due" appearance="soft" :intent="props.dueSoon ? 'warning' : 'neutral'" size="2xs" pill>{{ props.due }}</Badge>
        <Badge v-if="props.meta" appearance="soft" intent="neutral" size="2xs" pill>
          <template #leadingIcon><IconBase :icon="iconClock" :size="12" aria-hidden="true" /></template>
          {{ props.meta }}
        </Badge>
        <slot name="badges" />
        <FlatButton
          v-if="props.subtasks.length > 0"
          variant="soft"
          :intent="subDone === props.subtasks.length ? 'success' : 'neutral'"
          size="2xs"
          pill
          :left-icon="false"
          :right-icon="false"
          :aria-expanded="open"
          :aria-controls="subsId"
          :aria-label="props.subtasksLabel ?? `${subDone} of ${props.subtasks.length} subtasks`"
          :disabled="props.disabled"
          @click="setOpen(!open)"
        >
          <template #swapLeftIcon>
            <ProgressRing :value="(subDone / props.subtasks.length) * 100" :size="12" :stroke-width="2" intent="ink" />
          </template>
          {{ `${subDone} / ${props.subtasks.length}` }}
        </FlatButton>
        <span v-if="props.done && props.doneNote" :class="styles.doneNote">
          <IconBase :icon="iconCheck" :size="14" aria-hidden="true" />
          {{ props.doneNote }}
        </span>
      </div>
      <Fold v-if="props.subtasks.length > 0" :id="subsId" :open="open" :class="styles.subs">
        <ul :class="styles.subList">
          <li v-for="(s, i) in props.subtasks" :key="i" :class="clsx(styles.sub, s.done && styles.subDone)">
            <Checkbox
              brand
              :checked="!!s.done"
              :disabled="props.disabled"
              :label="s.label"
              @checked-change="(next: boolean) => emit('subtaskChange', i, next)"
            />
          </li>
        </ul>
      </Fold>
    </div>
    <div :class="styles.end">
      <span v-if="props.assignee" :title="props.assignee.name">
        <Avatar
          :size="24"
          :variant="props.assignee.persona ? 'memoji' : props.assignee.src ? 'image' : 'text'"
          :persona="props.assignee.persona"
          :src="props.assignee.src"
          :name="props.assignee.name"
          :initials="props.assignee.initials"
          :presence="!!props.assignee.online ? 'online' : undefined"
          alt=""
          aria-hidden="true"
        />
        <VisuallyHidden>{{ `Assigned to ${props.assignee.name}` }}</VisuallyHidden>
      </span>
      <span v-if="$slots.actions || props.menuItems.length > 0" :class="styles.actions">
        <slot name="actions" />
        <IconButton
          v-if="props.menuItems.length > 0"
          ref="triggerRef"
          shape="round"
          look="tertiary"
          :size="28"
          :icon="iconMoreHorizontal"
          :disabled="props.disabled"
          aria-haspopup="menu"
          :aria-expanded="isOpen"
          :aria-controls="isOpen ? menuId : undefined"
          :aria-label="props.menuLabel ?? `More actions for ${label || 'task'}`"
          @click="isOpen ? setMenuOpen(false) : openWith('first')"
          @keydown="onTriggerKeyDown"
        />
      </span>
    </div>
    <Menu
      v-if="present"
      :id="menuId"
      ref="menuRef"
      :class="menuClass"
      :aria-label="props.menuLabel ?? `Actions for ${label || 'task'}`"
      tabindex="-1"
      @keydown="onMenuKeyDown"
    >
      <DropdownMenuItem
        v-for="item in props.menuItems"
        :key="item.id"
        :label="item.label"
        :show-sub-label="false"
        :show-checkbox="false"
        :application="item.destructive ? 'error' : 'secondary'"
        :disabled="!!item.disabled"
        tabindex="-1"
        @click="select(item)"
      >
        <template v-if="item.icon" #leading><IconBase :icon="item.icon" :size="16" /></template>
      </DropdownMenuItem>
    </Menu>
  </component>
</template>
