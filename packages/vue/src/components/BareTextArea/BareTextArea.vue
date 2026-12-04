<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { inpLimitTier } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import styles from '@orvain/styles/components/BareTextArea/BareTextArea.module.css';

/**
 * BareTextArea — the multi-line text box that lives inside something else: a composer
 * card, a note under a rating, a reply tray. It has no border, background or ring of its own,
 * so the host draws the box and its focus ring (it can use `:focus-within`). It grows with its
 * text between `minRows` and `maxRows`, then scrolls, and can show a character counter.
 * Give it an accessible name with `aria-label` or `aria-labelledby`. Other attributes
 * (`placeholder`, `name`, `maxlength`, events) land on the `<textarea>`.
 */
export interface BareTextAreaProps {
  /** The text (use with `v-model`). */
  modelValue?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Lines the box holds while empty. Default 2. */
  minRows?: number;
  /** Lines it grows to before it scrolls. Default 6. */
  maxRows?: number;
  /** Soft limit of the counter (it never blocks typing; past it the counter turns red and the
   *  field is `aria-invalid`). Use the native `maxlength` for a hard cap, which also sets it. */
  limit?: number;
  /** The native hard cap; also the limit of the counter. */
  maxLength?: number;
  /** Shows the "n / limit" counter under the text. Needs `limit` or `maxLength`. */
  counter?: boolean;
  /** Share of the limit at which the counter appears (0 to 1). Default 0: always shown. */
  counterFrom?: number;
  /** Takes the colour of the host instead of the primary text colour. The placeholder is a softer step of it; a host can set `--bta-placeholder` for another. */
  inheritColor?: boolean;
  /** Takes the font, size and spacing of the host (set `--bta-lh` on the host to match its line height). */
  inheritFont?: boolean;
  /** Tints every `@Name` in the text (the textarea blocks' mention tint). A mirrored backdrop
   *  draws the text behind a transparent-text textarea, so the caret and selection stay native;
   *  the backdrop is hidden from screen readers. Default `false`. */
  highlightMentions?: boolean;
  /** What counts as a mention when `highlightMentions` is on. Default: `@` and a name, at the
   *  start of the text or after a space (`@Ada`, `@ada_l`). The `g` flag is added when missing. */
  mentionPattern?: RegExp;
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

/** `@` and a name, at the start or after whitespace (so `a@b.com` is not a mention). */
const DEFAULT_MENTION_PATTERN = /(?<=^|\s)@[\p{L}\p{N}_-]+/gu;

/** Splits the text into plain runs and mention runs (empty matches are skipped). */
function splitMentions(text: string, pattern: RegExp = DEFAULT_MENTION_PATTERN): { text: string; mention: boolean }[] {
  const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
  const out: { text: string; mention: boolean }[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (!m[0]) continue;
    if (at > last) out.push({ text: text.slice(last, at), mention: false });
    out.push({ text: m[0], mention: true });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), mention: false });
  return out;
}

const props = withDefaults(defineProps<BareTextAreaProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  minRows: 2,
  maxRows: 6,
  limit: undefined,
  maxLength: undefined,
  counter: false,
  counterFrom: 0,
  inheritColor: false,
  inheritFont: false,
  highlightMentions: false,
  mentionPattern: undefined,
  disabled: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  /** The new text, on every edit. */
  valueChange: [value: string];
}>();

const attrs = useAttrs();
const counterId = useId();
const area = ref<HTMLTextAreaElement | null>(null);
const [value, setValue] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (v) => {
    emit('update:modelValue', v);
    emit('valueChange', v);
  },
  name: 'BareTextArea modelValue',
});

const cap = computed(() => props.limit ?? props.maxLength);
const count = computed(() => [...value.value].length);
const tier = computed(() => (cap.value ? inpLimitTier(count.value, cap.value) : 'ok'));
const showCounter = computed(() => props.counter && cap.value != null);

const rootClass = computed(() => clsx(styles.root, props.inheritColor && styles.inheritColor, props.inheritFont && styles.inheritFont, attrs.class as string | undefined));
const rootStyle = computed(() => [{ '--bta-min': props.minRows, '--bta-max': props.maxRows }, attrs.style as never]);
const areaAttrs = computed(() => {
  const { class: _class, style: _style, onInput: _input, onScroll: _scroll, 'aria-describedby': _described, ...rest } = attrs;
  return rest;
});
const parts = computed(() => (props.highlightMentions ? splitMentions(value.value, props.mentionPattern) : []));
const backdrop = ref<HTMLDivElement | null>(null);
function onScroll(event: Event) {
  if (backdrop.value) backdrop.value.scrollTop = (event.target as HTMLTextAreaElement).scrollTop;
  (attrs.onScroll as ((e: Event) => void) | undefined)?.(event);
}
const describedBy = computed(() => [attrs['aria-describedby'], showCounter.value ? counterId : null].filter(Boolean).join(' ') || undefined);
const ariaInvalid = computed(() => (tier.value === 'over' ? 'true' : (attrs['aria-invalid'] as 'true' | 'false' | undefined)));

function grow() {
  const el = area.value;
  if (!el) return;
  el.style.height = 'auto';
  const max = parseFloat(getComputedStyle(el).maxHeight);
  const full = el.scrollHeight;
  const over = Number.isFinite(max) && full > max;
  el.style.height = `${over ? max : full}px`;
  el.style.overflowY = over ? 'auto' : 'hidden';
}
onMounted(grow);
watch([value, () => props.minRows, () => props.maxRows], () => nextTick(grow));

function onInput(event: Event) {
  setValue((event.target as HTMLTextAreaElement).value);
  (attrs.onInput as ((e: Event) => void) | undefined)?.(event);
}

defineExpose({ focus: () => area.value?.focus(), area });
</script>

<template>
  <div :class="rootClass" :style="rootStyle">
    <div v-if="highlightMentions" :class="styles.mirror">
      <!-- The visible text: the same words as the textarea, mentions tinted. -->
      <div ref="backdrop" :class="styles.backdrop" aria-hidden="true"><template v-for="(part, i) in parts" :key="i"><mark v-if="part.mention" :class="styles.mention">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template>{{ '\u200b' }}</div>
      <!-- The accessible name comes from the caller's aria-label / aria-labelledby (passed through areaAttrs). -->
      <!-- eslint-disable-next-line vuejs-accessibility/form-control-has-label -->
      <textarea
        v-bind="areaAttrs"
        ref="area"
        :rows="minRows"
        :maxlength="maxLength"
        :class="styles.area"
        :value="value"
        :disabled="disabled"
        :aria-invalid="ariaInvalid"
        :aria-describedby="describedBy"
        @input="onInput"
        @scroll="onScroll"
      ></textarea>
    </div>
    <!-- The accessible name comes from the caller's aria-label / aria-labelledby (passed through areaAttrs). -->
    <!-- eslint-disable-next-line vuejs-accessibility/form-control-has-label -->
    <textarea
      v-else
      v-bind="areaAttrs"
      ref="area"
      :rows="minRows"
      :maxlength="maxLength"
      :class="styles.area"
      :value="value"
      :disabled="disabled"
      :aria-invalid="ariaInvalid"
      :aria-describedby="describedBy"
      @input="onInput"
      @scroll="onScroll"
    ></textarea>
    <FieldHintText
      v-if="showCounter"
      :class="styles.counter"
      :announce="false"
      :count="count"
      :count-max="cap ?? undefined"
      :count-from="counterFrom"
      :count-id="counterId"
      :data-tier="tier"
    />
  </div>
</template>
