<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  CM_APP_FRAME,
  enDataCommandMenus,
  registerCommandTarget,
  type CmBase,
  type CmKey,
  type CmState,
  type CmT,
} from '@orvain/utils';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import ResultNote from '../../dropdowns/DropdownParts/ResultNote.vue';
import { useDemoOpen, useNarrow, usePresence } from '../../dropdowns/DropdownParts';
import CmGl from './CmGl.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import CommandMenu from '../../../CommandMenu/CommandMenu.vue';
import CommandMenuSearch from '../../../CommandMenu/CommandMenuSearch.vue';
import CommandMenuFooter from '../../../CommandMenu/CommandMenuFooter.vue';
import { LiveRegion } from '../../../LiveRegion';
import Scrim from '../../../Scrim/Scrim.vue';

/**
 * The frame every command menu opens over, and the palette itself: an app with a search
 * button, a Scrim and a dialog with a real combobox field, the
 * rows (default slot), a footer of keycap hints and a note area. ⌘ K focuses the field of the
 * block nearest the middle of the screen; Tab stays inside; Escape closes to the button.
 * In a block narrower than 560px the dialog is a bottom sheet with a Cancel button.
 */
const props = withDefaults(
  defineProps<{
    ctrl: CmBase<never> | CmBase;
    s: CmState;
    label: string;
    placeholder: string;
    className?: string;
    height?: number;
    wide?: boolean;
    title?: string;
    subtitle?: string;
    buttonLabel?: string;
    listId: string;
    activeSuffix?: string;
    hints: readonly { keys: readonly string[]; label: string }[];
    bodyKey?: string;
    bodyDir?: number;
    defaultOpen?: boolean;
    globalShortcut?: boolean;
  }>(),
  {
    className: undefined,
    height: 520,
    wide: false,
    title: CM_APP_FRAME.title,
    subtitle: CM_APP_FRAME.subtitle,
    buttonLabel: undefined,
    activeSuffix: undefined,
    bodyKey: undefined,
    bodyDir: 0,
    defaultOpen: true,
    globalShortcut: true,
  },
);
const emit = defineEmits<{ narrow: [narrow: boolean]; capture: [e: KeyboardEvent] }>();
defineSlots<{ token?(): unknown; above?(): unknown; default(): unknown }>();

const t = useMessages(enDataCommandMenus);
// eslint-disable-next-line vue/no-mutating-props -- the model is an external store; the view hands it the translator
props.ctrl.t = ((key, values) => t(`data.commandMenus.${key}` as never, values)) as CmT;

const rootEl = ref<HTMLElement | null>(null);
const appEl = ref<HTMLElement | null>(null);
const btnEl = ref<{ $el: HTMLElement } | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);
const bindInput = (c: unknown) => {
  inputEl.value = (c as { input: HTMLInputElement | null } | null)?.input ?? null;
};
const palEl = ref<HTMLElement | null>(null);
const bindPal = (c: unknown) => {
  palEl.value = (c as { el: HTMLElement | null } | null)?.el ?? null;
};
const footHints = computed(() => props.hints.map((h) => ({ keys: [...h.keys], label: h.label })));
const narrow = useNarrow(rootEl, 560);
const { mounted, leaving } = usePresence(() => props.s.open, 200);
const touch = useDemoOpen(
  props.defaultOpen,
  narrow,
  () => props.ctrl.open(),
  () => props.ctrl.close(false),
);
watch(narrow, (n) => emit('narrow', n), { immediate: true });

const focusInput = () => inputEl.value?.focus({ preventScroll: true });
watch(
  [() => props.s.open, narrow, mounted],
  ([o]) => {
    if (o) nextTick(focusInput);
  },
  { flush: 'post' },
);
watch(
  () => props.s.focusTick,
  () => nextTick(focusInput),
);
watch(
  () => props.s.restore,
  () => nextTick(() => btnEl.value?.$el.focus({ preventScroll: true })),
);

let unregister: (() => void) | undefined;
let ro: ResizeObserver | undefined;
function fit() {
  const app = appEl.value;
  const pal = palEl.value;
  if (!app) return;
  if (!pal || narrow.value) {
    app.style.minHeight = '';
    return;
  }
  app.style.minHeight = `${Math.max(props.height, pal.offsetTop + pal.offsetHeight + 20)}px`;
}
onMounted(() => {
  if (props.globalShortcut && rootEl.value)
    unregister = registerCommandTarget(rootEl.value, () => props.ctrl.focusField());
  if (typeof ResizeObserver !== 'undefined') ro = new ResizeObserver(fit);
});
watch(
  [palEl, narrow, mounted],
  () => {
    ro?.disconnect();
    if (palEl.value && !narrow.value) ro?.observe(palEl.value);
    fit();
  },
  { flush: 'post' },
);
onBeforeUnmount(() => {
  unregister?.();
  ro?.disconnect();
});

const keyOf = (e: KeyboardEvent): CmKey => {
  const el = e.currentTarget as HTMLInputElement;
  return {
    key: e.key,
    shiftKey: e.shiftKey,
    metaKey: e.metaKey,
    ctrlKey: e.ctrlKey,
    altKey: e.altKey,
    atEnd: el.selectionStart === el.value.length,
    empty: !el.value,
  };
};
function onFieldKey(e: KeyboardEvent) {
  if (e.key === 'Escape') return;
  const r = props.ctrl.key(keyOf(e));
  if (r !== 'none') e.preventDefault();
  if (r === 'stop') e.stopPropagation();
}
const focusables = (box: HTMLElement) =>
  Array.from(
    box.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled]), [tabindex="0"]'),
  ).filter((el) => el.offsetParent !== null && !el.closest('[inert],[aria-hidden="true"]'));
function onDialogKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    props.ctrl.key({ key: 'Escape' });
    return;
  }
  if (e.key !== 'Tab' || !palEl.value) return;
  const f = focusables(palEl.value);
  const [a, z] = [f[0], f[f.length - 1]];
  if (!a || !z) return;
  if (e.shiftKey && document.activeElement === a) {
    e.preventDefault();
    z.focus();
  } else if (!e.shiftKey && document.activeElement === z) {
    e.preventDefault();
    a.focus();
  }
}
function onRootKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    props.ctrl.focusField();
  }
}
const active = computed(() => (props.activeSuffix ? `${props.listId}-${props.activeSuffix}` : undefined));
const palClass = computed(() => [
  styles.pal,
  props.wide ? styles.palWide : undefined,
  narrow.value ? styles.sheet : undefined,
  leaving.value ? styles.palOut : undefined,
]);
defineExpose({ root: rootEl });
</script>

<template>
  <!-- eslint-disable vuejs-accessibility/no-static-element-interactions -- the root catches ⌘ K and the dialog handles Tab and Escape for everything inside it (WAI-ARIA APG dialog) -->
  <div
    ref="rootEl"
    :class="[dd.root, styles.root, className]"
    :style="{ '--cm-ah': `${height}px`, '--dd-stage': `${height}px` }"
    @pointerdown.capture="touch"
    @keydown.capture="
      touch();
      emit('capture', $event);
    "
    @keydown="onRootKey"
  >
    <div :class="styles.host">
      <div ref="appEl" :class="styles.app">
        <div :class="styles.tb">
          <span :class="styles.ttl"
            >{{ title }}<small>{{ subtitle }}</small></span
          >
          <FlatButton ref="btnEl"
            pill
            variant="secondary"
            intent="neutral"
            size="xsm"
            :left-icon="false"
            :right-icon="false"
            :class="styles.kbtn"
            aria-haspopup="dialog"
            :aria-expanded="s.open"
            aria-keyshortcuts="Meta+K Control+K"
            @click="
              ctrl.open();
              inputEl?.focus();
            "
          >
            <template #swapLeftIcon><CmGl name="search" /></template>
            <span :class="styles.kl">{{ buttonLabel ?? t('data.commandMenus.searchOrJump') }}</span>
            <span :class="styles.kh" aria-hidden="true">⌘K</span>
          </FlatButton>
        </div>
        <div :class="styles.ghostc" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <template v-if="mounted && !narrow">
          <Scrim
            :class="styles.veil"
            :closing="leaving"
            @pointerdown.prevent="ctrl.close(true)"
          />
          <CommandMenu
            :ref="bindPal"
            role="dialog"
            aria-modal="true"
            :aria-label="label"
            :wide="wide"
            :class="palClass"
            @keydown="onDialogKey"
          >
            <template v-if="mounted">
              <CommandMenuSearch
                :ref="bindInput"
                :list-id="listId"
                :active-id="active"
                :aria-label="placeholder"
                :placeholder="placeholder"
                :model-value="s.q"
                @input="ctrl.setQuery(($event.target as HTMLInputElement).value)"
                @keydown="onFieldKey"
              >
                <template #icon><CmGl name="search" /></template>
                <template #before><slot name="token" /></template>
                <template #after>
                  <FlatButton pill variant="tertiary" intent="neutral" size="xs" :left-icon="false" :right-icon="false" :class="styles.cx" @click="ctrl.close(true)">
                    {{ t('data.commandMenus.cancel') }}
                  </FlatButton>
                </template>
              </CommandMenuSearch>
              <slot name="above" />
              <div :class="styles.body">
                <div :key="bodyKey" :class="[styles.page, bodyDir !== 0 ? styles.pageIn : undefined]" :data-dir="bodyDir">
                  <slot />
                </div>
              </div>
              <div :class="styles.msgf" role="status">
                <template v-if="s.note">
                  <span :key="s.note.id" :class="styles.msg">
                    <span :class="styles.msgTick" aria-hidden="true"><CmGl name="tick" /></span>
                    <b>{{ s.note.text }}</b>
                  </span>
                  <template v-if="s.note.undo">
                    <span :class="styles.sp" />
                    <FlatButton
                      variant="soft"
                      size="xsm"
                      pill
                      :left-icon="false"
                      :right-icon="false"
                      @click="ctrl.undoNote()"
                    >
                      {{ t('data.commandMenus.undo') }}
                    </FlatButton>
                  </template>
                </template>
              </div>
              <CommandMenuFooter
                :class="styles.kf"
                :hints="footHints"
                :end-hints="[{ keys: ['esc'], label: t('data.commandMenus.close') }]"
              />
            </template>
          </CommandMenu>
        </template>
      </div>
      <template v-if="mounted && narrow">
        <Scrim :class="styles.sheetScrim" :closing="leaving" @pointerdown.prevent="ctrl.close(true)" />
        <CommandMenu
          :ref="bindPal"
          role="dialog"
          aria-modal="true"
          :aria-label="label"
          :wide="wide"
          :class="palClass"
          @keydown="onDialogKey"
        >
          <span :class="styles.grab" aria-hidden="true" />
          <CommandMenuSearch
            :ref="bindInput"
            :list-id="listId"
            :active-id="active"
            :aria-label="placeholder"
            :placeholder="placeholder"
            :model-value="s.q"
            @input="ctrl.setQuery(($event.target as HTMLInputElement).value)"
            @keydown="onFieldKey"
          >
            <template #icon><CmGl name="search" /></template>
            <template #before><slot name="token" /></template>
            <template #after>
              <FlatButton pill variant="tertiary" intent="neutral" size="xs" :left-icon="false" :right-icon="false" :class="styles.cx" @click="ctrl.close(true)">
                {{ t('data.commandMenus.cancel') }}
              </FlatButton>
            </template>
          </CommandMenuSearch>
          <slot name="above" />
          <div :class="styles.body">
            <div :key="bodyKey" :class="[styles.page, bodyDir !== 0 ? styles.pageIn : undefined]" :data-dir="bodyDir">
              <slot />
            </div>
          </div>
          <div :class="styles.msgf" role="status">
            <template v-if="s.note">
              <span :key="s.note.id" :class="styles.msg">
                <span :class="styles.msgTick" aria-hidden="true"><CmGl name="tick" /></span>
                <b>{{ s.note.text }}</b>
              </span>
              <template v-if="s.note.undo">
                <span :class="styles.sp" />
                <FlatButton variant="soft" size="xsm" pill :left-icon="false" :right-icon="false" @click="ctrl.undoNote()">
                  {{ t('data.commandMenus.undo') }}
                </FlatButton>
              </template>
            </template>
          </div>
        </CommandMenu>
      </template>
      <div :class="styles.ran">
        <ResultNote :toast="s.toast" :undo-label="t('data.commandMenus.undo')" @undo="ctrl.undo()" />
      </div>
    </div>
    <LiveRegion :key="s.announceN" role="status" :message="s.announce" />
  </div>
</template>
