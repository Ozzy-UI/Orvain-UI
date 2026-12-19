<script lang="ts">
import type { TaCommand, TaPerson } from '@orvain/utils';

/** What a template ref on the field exposes. */
export interface MentionFieldHandle {
  focus(end?: boolean): void;
  textarea: HTMLTextAreaElement | null;
  insertText(text: string): void;
}

export interface MentionFieldProps {
  modelValue: string;
  /** People tagged so far; the field drops a person when the text no longer names them. */
  mentions?: readonly TaPerson[];
  /** People the `@` menu offers. */
  people?: readonly TaPerson[];
  /** Commands the `/` menu offers. */
  commands?: readonly TaCommand[];
  label: string;
  placeholder: string;
  description?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** `aria-invalid`, and the id of the error message it is described by. */
  invalid?: boolean;
  errorId?: string;
  minLines?: number;
  maxLines?: number;
  /** Backspace at the very start; return true when handled (marks, then removes, the last chip). */
  backAtStart?: () => boolean;
  /** Any other key before the field handles it. */
  keyIntercept?: (e: KeyboardEvent) => void;
  /** The element the menu hangs in (`position: relative`). */
  anchor: HTMLElement | null;
  /** Announces to assistive tech. */
  announce?: (message: string) => void;
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import {
  enDataTextAreaBlocks,
  taCaretXY,
  taFilterCommands,
  taFilterPeople,
  taFindTrigger,
  taLiveMentions,
  taTokenBeforeCaret,
  taWrap,
  type TaGlyph,
  type TaTrigger,
} from '@orvain/utils';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useMessages } from '../../../../internal/useMessages';
import { useIsClient } from '../../../../internal/useIsClient';
import Text from '../../../Text/Text.vue';
import EmptyState from '../../state/EmptyState/EmptyState.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Face from './Face.vue';
import Gl from './Gl.vue';
import { keepInView, useGlide, usePresence } from './hooks';
import BareTextArea from '../../../BareTextArea/BareTextArea.vue';
import KbdShortcutGroup from '../../../KbdShortcutGroup/KbdShortcutGroup.vue';
import Menu from '../../../Menu/Menu.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/**
 * The growing field of the text-area blocks: a textarea over a backdrop that draws the mentions and
 * slash commands as tokens, a caret-anchored menu (APG combobox with `aria-activedescendant` on the
 * textarea), one Backspace to remove a whole token, and a height that follows the text up to
 * `maxLines`, then a thin scroll bar.
 */
const props = withDefaults(defineProps<MentionFieldProps>(), {
  mentions: () => [],
  people: undefined,
  commands: undefined,
  description: undefined,
  errorId: undefined,
  minLines: 1,
  maxLines: 6,
  backAtStart: undefined,
  keyIntercept: undefined,
  announce: undefined,
});
const emit = defineEmits<{
  'update:modelValue': [value: string];
  valueChange: [value: string];
  'update:mentions': [people: TaPerson[]];
  mentionsChange: [people: TaPerson[]];
  send: [];
  /** A person was picked from the menu; `rect` is where their face was, for the flight into the strip. */
  pick: [person: TaPerson, rect: DOMRect | null];
}>();

const t = useMessages(enDataTextAreaBlocks);
const taC = ref<InstanceType<typeof BareTextArea> | null>(null);
const ta = computed(() => (taC.value?.area as HTMLTextAreaElement | null | undefined) ?? null);
const mirror = ref<HTMLDivElement | null>(null);
const popC = ref<InstanceType<typeof Menu> | null>(null);
const popRef = computed(() => (popC.value?.el as HTMLDivElement | null | undefined) ?? null);
const listRef = ref<HTMLDivElement | null>(null);
const uid = useId();
const isClient = useIsClient();
const lbId = `${uid}-lb`;
const descId = `${uid}-d`;
const trig = ref<TaTrigger | null>(null);
const act = ref(0);
const kb = ref(false);
let dismissed = -1;

const combo = computed(() => !!props.people || !!props.commands);
const items = computed(() => {
  const tr = trig.value;
  if (!tr) return [] as (TaPerson | TaCommand)[];
  return tr.kind === '@' ? taFilterPeople(props.people ?? [], tr.query) : taFilterCommands(props.commands ?? [], tr.query);
});
const open = computed(() => !!trig.value && (items.value.length > 0 || (trig.value.kind === '@' && !/\s/.test(trig.value.query))));
const { mounted, leaving } = usePresence(() => open.value);
const active = computed(() => Math.min(act.value, Math.max(0, items.value.length - 1)));
const optId = (i: number) => `${uid}-o${i}`;
const glide = useGlide(listRef, () => (items.value.length ? `o${active.value}` : null), () => [mounted.value, items.value.length, trig.value?.query]);
// Tints the tagged people and the known commands (BareTextArea draws the tint).
const pattern = computed(() => {
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const words = [...props.mentions.map((p) => `@${esc(p.name)}`), ...(props.commands ?? []).map((c) => `/${esc(c.id)}`)];
  return words.length ? new RegExp(`(?:${words.join('|')})(?![\\w])`, 'g') : /(?!)/g;
});
const isPeople = computed(() => trig.value?.kind === '@');
const group = computed(() => (isPeople.value ? t('data.textAreaBlocks.people') : t('data.textAreaBlocks.commands')));


// Drop a person when the text no longer names them.
watch([() => props.modelValue, () => props.mentions], () => {
  const live = taLiveMentions(props.modelValue, props.mentions);
  if (live.length !== props.mentions.length) {
    emit('update:mentions', live);
    emit('mentionsChange', live);
  }
});

function check() {
  const el = ta.value;
  if (!el || document.activeElement !== el || el.selectionStart !== el.selectionEnd) {
    trig.value = null;
    return;
  }
  const tr = taFindTrigger(el.value, el.selectionStart, { people: !!props.people, commands: !!props.commands });
  if (!tr) {
    dismissed = -1;
    trig.value = null;
    return;
  }
  if (tr.start === dismissed) {
    trig.value = null;
    return;
  }
  if (tr.start !== trig.value?.start) {
    dismissed = -1;
    act.value = 0;
    kb.value = false;
  }
  trig.value = tr;
}

function insertText(text: string) {
  const el = ta.value;
  if (!el) return;
  el.focus();
  const ok = typeof document.execCommand === 'function' && (text ? document.execCommand('insertText', false, text) : document.execCommand('delete'));
  if (!ok) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end');
    emit('update:modelValue', el.value);
    emit('valueChange', el.value);
  }
}
defineExpose({
  textarea: ta,
  focus: (end = true) => {
    const el = ta.value;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (end) el.setSelectionRange(el.value.length, el.value.length);
  },
  insertText,
});

// The menu hangs from the caret (a virtual anchor); the shared floating helper places it.
const dock = computed(() => !!props.anchor && props.anchor.clientWidth < 440);
const { layout } = useFloating({
  open: () => mounted.value && !!trig.value,
  anchor: () => {
    const el = ta.value;
    const anchor = props.anchor;
    const tr = trig.value;
    if (!el || !anchor || !mirror.value || !tr) return null;
    const caret = taCaretXY(el, mirror.value, anchor, tr.start);
    const ar = anchor.getBoundingClientRect();
    const left = anchor.clientWidth < 440 ? ar.left : ar.left + caret.x;
    return { getBoundingClientRect: () => ({ left, top: ar.top + caret.y, width: 0, height: caret.h }), contextElement: anchor };
  },
  floating: () => popRef.value,
  options: () => ({ side: 'top', align: 'start', offset: 8, crossOffset: dock.value ? 0 : -16 }),
  updateOn: () => `${trig.value?.start ?? ''}|${props.modelValue}|${items.value.length}`,
});
watch([active, () => items.value.length], async () => {
  await nextTick();
  keepInView(listRef.value, listRef.value?.querySelector<HTMLElement>(`[data-k="o${active.value}"]`) ?? null);
});

function pick(i = active.value) {
  const x = items.value[i];
  const el = ta.value;
  const tr = trig.value;
  if (!x || !el || !tr) return;
  const person = tr.kind === '@' ? (x as TaPerson) : null;
  const r = person ? (listRef.value?.querySelector<HTMLElement>(`[data-k="o${i}"] [data-face]`)?.getBoundingClientRect() ?? null) : null;
  trig.value = null;
  el.focus();
  el.setSelectionRange(tr.start, tr.end);
  if (person) {
    insertText(`@${person.name} `);
    const next = [...props.mentions.filter((m) => m.id !== person.id), person];
    emit('update:mentions', next);
    emit('mentionsChange', next);
    emit('pick', person, r);
    props.announce?.(t('data.textAreaBlocks.mentioned', { name: person.name }));
  } else {
    insertText(`/${(x as TaCommand).id} `);
    props.announce?.(t('data.textAreaBlocks.commandAdded', { name: (x as TaCommand).name }));
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return;
  props.keyIntercept?.(e);
  if (e.defaultPrevented) return;
  if (open.value) {
    if (items.value.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      kb.value = true;
      act.value = taWrap(active.value, e.key === 'ArrowDown' ? 1 : -1, items.value.length);
      return;
    }
    if (items.value.length && (e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) {
      e.preventDefault();
      pick();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      dismissed = trig.value?.start ?? -1;
      trig.value = null;
      return;
    }
  }
  const el = e.currentTarget as HTMLTextAreaElement;
  if (e.key === 'Backspace' && el.selectionStart === el.selectionEnd) {
    const pos = el.selectionStart;
    if (pos === 0 && props.backAtStart?.()) {
      e.preventDefault();
      return;
    }
    const tok = taTokenBeforeCaret(el.value, pos, props.mentions, props.commands ?? []);
    if (tok) {
      e.preventDefault();
      el.setSelectionRange(tok.from, tok.to);
      insertText('');
      if (tok.person) props.announce?.(t('data.textAreaBlocks.mentionRemoved', { name: tok.label }));
      return;
    }
  }
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    emit('send');
    return;
  }
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    emit('send');
  }
}
function onInput(e: Event) {
  const v = (e.target as HTMLTextAreaElement).value;
  emit('update:modelValue', v);
  emit('valueChange', v);
  requestAnimationFrame(check);
}
function onKeyup(e: KeyboardEvent) {
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) check();
}
function onBlur() {
  setTimeout(() => {
    if (document.activeElement !== ta.value) trig.value = null;
  }, 0);
}
function onPopPointerdown(e: PointerEvent) {
  e.preventDefault();
  const o = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
  if (o) pick(Number(o.dataset.i));
}
</script>

<template>
  <div :class="styles.taw">
    <BareTextArea
      ref="taC"
      :min-rows="minLines"
      :max-rows="maxLines"
      inherit-font
      inherit-color
      :highlight-mentions="!!(people || commands)"
      :mention-pattern="pattern"
      :spellcheck="people || commands ? false : undefined"
      :model-value="modelValue"
      :placeholder="placeholder"
      :aria-label="label"
      :aria-describedby="errorId ? `${descId} ${errorId}` : descId"
      :disabled="disabled"
      :readonly="readOnly"
      :aria-invalid="invalid || undefined"
      :aria-haspopup="combo ? 'listbox' : undefined"
      :aria-autocomplete="combo ? 'list' : undefined"
      :aria-controls="combo ? lbId : undefined"
      :aria-activedescendant="open && items.length ? optId(active) : undefined"
      @input="onInput"
      @keydown="onKeydown"
      @keyup="onKeyup"
      @click="check"
      @blur="onBlur"
    />
    <div ref="mirror" :class="styles.mirror" aria-hidden="true" />
    <VisuallyHidden :id="descId">{{ description ?? t('data.textAreaBlocks.enterSends') }}</VisuallyHidden>
    <Teleport v-if="isClient && anchor && mounted && trig" :to="anchor">
      <Menu
        ref="popC"
        flush
        role="presentation"
        :class="clsx(floatingClass, styles.caretPop)"
        :data-closing="leaving ? '' : undefined"
        :style="{ ...(dock && anchor ? { width: `${anchor.clientWidth}px` } : null), transformOrigin: layout?.side === 'bottom' ? '10% 0' : '10% 100%' }"
        @pointerdown="onPopPointerdown"
      >
        <Text as="p" variant="caption" :size="12" tone="mutedOnFill" :class="styles.overline">{{ group }}</Text>
        <div :id="lbId" ref="listRef" :class="styles.lst" role="listbox" :aria-label="group">
          <span :class="clsx(styles.glide, glide.on && styles.glideOn, glide.still && styles.glideStill)" :style="{ width: `${glide.w}px`, height: `${glide.h}px`, transform: `translate(${glide.x}px, ${glide.y}px)` }" aria-hidden="true" />
          <DropdownMenuItem
            v-for="(x, i) in items"
            :id="optId(i)"
            :key="x.id"
            :data-k="`o${i}`"
            :data-i="i"
            role="option"
            :tabindex="-1"
            bare
            roomy
            :row-size="44"
            :aria-selected="i === active"
            :state="kb && i === active ? 'focused' : 'default'"
            :show-sub-label="false"
            :show-checkbox="false"
            :label="x.name"
            :highlight="trig.query"
            :second-line="isPeople ? (x as TaPerson).role : (x as TaCommand).hint"
            @pointermove="
              () => {
                if (i !== act) {
                  kb = false;
                  act = i;
                }
              }
            "
          >
            <template #leading>
              <span v-if="isPeople" data-face=""><Face :person="x as TaPerson" :size="28" /></span>
              <IconTile v-else appearance="soft" intent="neutral" :size="28" aria-hidden="true"><Gl :n="(x as TaCommand).glyph as TaGlyph" :size="16" /></IconTile>
            </template>
            <template #trailing>{{ isPeople ? ((x as TaPerson).online ? t('data.textAreaBlocks.online') : '') : `/${(x as TaCommand).id}` }}</template>
          </DropdownMenuItem>
        </div>
        <div v-if="!items.length" :class="styles.none" role="presentation">
          <EmptyState compact illustration="search-filled-floor" :title="t(isPeople ? 'data.textAreaBlocks.noOne' : 'data.textAreaBlocks.noCommand', { query: trig.query })" />
        </div>
        <KbdShortcutGroup
          size="2xs"
          :class="styles.popFoot"
          :items="[
            { keys: ['↑', '↓'], label: t('data.textAreaBlocks.move') },
            { keys: ['↵'], label: t('data.textAreaBlocks.pick') },
            { keys: ['esc'], label: t('data.textAreaBlocks.dismiss') },
          ]"
        />
      </Menu>
    </Teleport>
  </div>
</template>
