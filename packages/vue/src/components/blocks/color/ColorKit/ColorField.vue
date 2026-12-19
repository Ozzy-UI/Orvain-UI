<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from 'vue';
import {
  COLOR_FORMATS,
  COLOR_FORMAT_HINT,
  type ColorFormat,
  enDataColor,
  hsvaText,
  parseColor,
  stepPercent,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot } from './colorRoot';
import BareInput from '../../../BareInput/BareInput.vue';
import ColorValueInput from '../../../ColorValueInput/ColorValueInput.vue';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import ColorSwatch from '../../../ColorSwatch/ColorSwatch.vue';
import { NONE_FILL, checkerFill } from './swatchTypes';
const BAD_MS = 450;

/** The value field of a colour model: Color Value Input in its field look, with live validation (red after a pause, Esc restores) and the opacity field. */
const props = withDefaults(
  defineProps<{
    model: ColorModel;
    /** Shows the Hex / RGB / HSL menu. */
    formats?: boolean;
    /** Shows the opacity field. */
    alpha?: boolean;
    /** A swatch of the colour at the start. */
    lead?: boolean;
    small?: boolean;
    label?: string;
    placeholder?: string;
    /** Replaces the hint line under the field (contrast against white, for example). */
    message?: string;
    /** Draws the field empty (the "no colour" state). */
    empty?: boolean;
  }>(),
  { formats: true, alpha: false, lead: false, small: false, label: undefined, placeholder: undefined, message: undefined, empty: false },
);
const t = useMessages(enDataColor);
const { say } = useColorRoot();
const msgId = useId();
const fmt = ref<ColorFormat>('Hex');
const text = ref(hsvaText(props.model.c, 'Hex'));
const pct = ref(String(Math.round(props.model.c.a * 100)));
const bad = ref(false);
const input = ref<{ focus: () => void } | null>(null);
let errTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(errTimer));
const val = () => hsvaText(props.model.c, fmt.value);

// Echo the model into the text unless the change came from typing in this field.
watch(
  () => [props.model.c, fmt.value] as const,
  () => {
    if (props.model.src !== 'field') {
      text.value = val();
      bad.value = false;
    }
    if (props.model.src !== 'pct') pct.value = String(Math.round(props.model.c.a * 100));
  },
);
const clearErr = () => {
  clearTimeout(errTimer);
  bad.value = false;
};
const hint = () => (bad.value ? COLOR_FORMAT_HINT[fmt.value] : props.message ?? '');
defineExpose({ focus: () => input.value?.focus() });

// The field's root hears the events of everything in the box.
const inPct = (e: Event) => !!(e.target as HTMLElement).closest(`.${styles.pct}`);
// Only the value input counts (the format menu is a button, the opacity field has its own handlers).
const isValue = (e: Event) => (e.target as HTMLElement).tagName === 'INPUT' && !inPct(e);
const onInput = (e: Event) => {
  const v = (e.target as HTMLInputElement).value;
  text.value = v;
  const r = parseColor(v);
  if (r) {
    clearErr();
    props.model.setRgb(r.rgb, r.a, 'field', r.h);
  } else {
    clearTimeout(errTimer);
    if (v.trim()) errTimer = setTimeout(() => (bad.value = true), BAD_MS);
  }
};
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (parseColor(text.value)) {
      text.value = val();
      props.model.commit('field');
      say(t('data.color.colourSet', { hex: props.model.hex }));
    } else bad.value = true;
  } else if (e.key === 'Escape' && (bad.value || text.value !== val())) {
    e.preventDefault();
    e.stopPropagation();
    text.value = val();
    clearErr();
    say(t('data.color.kept', { value: val() }));
  }
};
const onBlur = () => {
  if (parseColor(text.value)) {
    if (text.value !== val()) text.value = val();
    props.model.commit('field');
  } else if (text.value.trim()) bad.value = true;
};
const onPct = (e: Event) => {
  const v = (e.target as HTMLInputElement).value.replace(/\D/g, '');
  pct.value = v;
  const n = parseInt(v, 10);
  if (!Number.isNaN(n)) props.model.set({ a: Math.min(1, n / 100) }, 'pct');
};
const onPctKey = (e: KeyboardEvent) => {
  const n = stepPercent(e.key, e.shiftKey, props.model.c.a * 100);
  if (n != null) {
    e.preventDefault();
    props.model.set({ a: n / 100 });
  } else if (e.key === 'Enter') props.model.commit('pct');
};
defineSlots<{ leadButton?: () => unknown; trailing?: () => unknown }>();
</script>

<template>
  <div :class="styles.fld">
    <ColorValueInput
      ref="input"
      pill
      :size="small ? 36 : 40"
      :invalid="bad"
      :formats="COLOR_FORMATS"
      :show-format="formats"
      :type="fmt"
      :type-label="t('data.color.format')"
      :format-button-label="`${t('data.color.format')}: ${fmt}`"
      spellcheck="false"
      autocomplete="off"
      :aria-label="label ?? t('data.color.value')"
      :aria-describedby="hint() ? msgId : undefined"
      :placeholder="placeholder"
      :model-value="empty ? '' : text"
      @type-change="(f: string) => { fmt = f as ColorFormat; clearErr(); }"
      @input="(e: Event) => isValue(e) && onInput(e)"
      @keydown="(e: KeyboardEvent) => isValue(e) && onKeydown(e)"
      @focusout="(e: FocusEvent) => isValue(e) && onBlur()"
    >
      <template v-if="lead || $slots.leadButton" #leading>
        <ColorSwatch v-if="lead" :interactive="false" :class="styles.lead" :fill="empty ? NONE_FILL : checkerFill(model.css())" />
        <slot name="leadButton" />
      </template>
      <template v-if="alpha || $slots.trailing" #trailing>
        <!-- its own text field: keep the field's press-to-focus off it -->
        <span v-if="alpha" :class="styles.pct" @pointerdown.stop>
          <BareInput :size="32" fit-content text-align="end" suffix="%" :min-chars="2" type="text" inputmode="numeric" maxlength="3" :aria-label="t('data.color.opacityPercent')" :model-value="empty ? '' : pct" @input="onPct" @keydown="onPctKey" @blur="pct = String(Math.round(model.c.a * 100))" />
        </span>
        <slot name="trailing" />
      </template>
    </ColorValueInput>
    <p v-if="hint()" :id="msgId" :class="[styles.fMsg, bad && styles.fMsgErr]" role="status">{{ hint() }}</p>
  </div>
</template>
