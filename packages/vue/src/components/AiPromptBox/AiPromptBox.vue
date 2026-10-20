<script setup lang="ts">
import {
  computed,
  nextTick,
  ref,
  useId,
  watch,
  type Ref,
} from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import IconBase from '../Icon/IconBase.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import LinkButton from '../LinkButton/LinkButton.vue';
import { iconAddSquare, iconArrowUpRight, iconChevronDown, iconGlobe, iconMicrophone, iconPaperclip, iconStopCircle } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/AiPromptBox/AiPromptBox.module.css';

export interface AiPromptBoxProps {
  /** Figma "Shadow?" axis — outer container gains the Md - Strong drop stack. */
  shadow?: boolean;
  /** Disabled state. */
  disabled?: boolean;
  /** v-model value. Leave unbound for an uncontrolled field. */
  modelValue?: string;
  /** Initial text when uncontrolled (`v-model` unbound). */
  defaultValue?: string;
  /** Placeholder text. */
  placeholder?: string;
  /** Cap on auto-grow rows. */
  maxRows?: number;
  /** Generating/processing state — turns the send button into a dark stop square. */
  generating?: boolean;
  /** Show the disabled send button greyed out (light fill, muted arrow) while the
   *  field is empty, as on orvain.dev. Default false (Figma keeps it dark). */
  muteSendWhenEmpty?: boolean;
  /** Native textarea id. */
  id?: string;

  /** Title text in the hint top row (e.g. "Please connect your account").
   *  When omitted the entire hint row is suppressed. */
  hintTitle?: string;
  /** Label for the hint action button (e.g. "Connect account"). */
  hintActionLabel?: string;
  /** Optional href — renders the action as an anchor when set. */
  hintActionHref?: string;

  /** Show the plus (add) icon button. */
  showPlus?: boolean;
  /** Show the attachment icon button. */
  showAttachment?: boolean;
  /** Show the globe (search the web) icon button. */
  showGlobe?: boolean;
  /** Label for the left model selector (e.g. "Andreno"). Hides the button when omitted. */
  modelLabel?: string;

  /** Right tertiary model selector label (e.g. "SupaMode 2.1"). Hides when omitted. */
  rightLabel?: string;
  /** Show the mic icon-only button. */
  showMic?: boolean;

  /* ── ARIA labels ────────────────────────────────────────────── */

  plusLabel?: string;
  attachmentLabel?: string;
  globeLabel?: string;
  micLabel?: string;
  submitLabel?: string;
  stopLabel?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (10 instances).
   *  @example <AiPromptBox :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<AiPromptBoxProps>(), {
  shadow: false,
  disabled: false,
  modelValue: undefined,
  maxRows: 8,
  generating: false,
  muteSendWhenEmpty: false,
  showPlus: true,
  showAttachment: true,
  showGlobe: true,
  showMic: true,
  plusLabel: 'Add',
  attachmentLabel: 'Attach a file',
  globeLabel: 'Search the web',
  micLabel: 'Voice input',
  submitLabel: 'Send message',
  stopLabel: 'Stop generating',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'submit', value: string): void;
  (e: 'stop'): void;
  (e: 'hintActionClick', event: MouseEvent): void;
  (e: 'plusClick', event: MouseEvent): void;
  (e: 'attachmentClick', event: MouseEvent): void;
  (e: 'globeClick', event: MouseEvent): void;
  (e: 'modelClick', event: MouseEvent): void;
  (e: 'rightModelClick', event: MouseEvent): void;
  (e: 'micClick', event: MouseEvent): void;
}>();

const slots = defineSlots<{
  /** Overrides `hintTitle`; shows the hint row on its own. */
  hintTitle?: () => unknown;
  /** Overrides `hintActionLabel`. */
  hintActionLabel?: () => unknown;
  /** Overrides `modelLabel`; shows the left model selector on its own. */
  modelLabel?: () => unknown;
  /** Overrides `rightLabel`; shows the right model selector on its own. */
  rightLabel?: () => unknown;
  /** Leading icon in the hint top row (integration logo, etc.). */
  hintIcon?: () => unknown;
  /** Small leading icon for the left model selector (e.g. the Andreno mark). */
  modelIcon?: () => unknown;
  /** Upload preview strip rendered above the textarea. */
  uploads?: () => unknown;
}>();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ta3`);

const [currentText, setText] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'AiPromptBox modelValue',
});
const hasValue = computed(() => currentText.value.length > 0);

const filled = (text: string | undefined) => text != null && text !== '';
const showHint = computed(() => filled(props.hintTitle) || !!slots.hintTitle);
const showHintAction = computed(() => filled(props.hintActionLabel) || !!slots.hintActionLabel);
const showModel = computed(() => filled(props.modelLabel) || !!slots.modelLabel);
const showRightModel = computed(() => filled(props.rightLabel) || !!slots.rightLabel);
const showFooterLeft = computed(
  () => props.showPlus || props.showAttachment || props.showGlobe || showModel.value,
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    props.muteSendWhenEmpty && styles.muteSend,
  ),
);

const dataState = computed(() => {
  if (props.disabled) return 'disabled';
  if (props.generating) return 'generating';
  if (slots.uploads) return hasValue.value ? 'upload-typing' : 'upload-empty';
  return hasValue.value ? 'typing' : 'default';
});

const textareaRef: Ref<HTMLTextAreaElement | null> = ref(null);

function autosize() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = 'auto';
  const cs = window.getComputedStyle(el);
  const lineHeight = parseFloat(cs.lineHeight) || 22;
  const maxH = lineHeight * props.maxRows;
  el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
}

watch(currentText, () => {
  nextTick(autosize);
}, { immediate: true });

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement;
  setText(target.value);
}

function onKeydown(event: KeyboardEvent) {
  if (
    event.key === 'Enter' &&
    !event.shiftKey &&
    hasValue.value &&
    !props.disabled &&
    !props.generating
  ) {
    event.preventDefault();
    emit('submit', currentText.value);
  }
}

function onSubmitClick() {
  if (props.disabled) return;
  if (props.generating) {
    emit('stop');
    return;
  }
  if (!hasValue.value) return;
  emit('submit', currentText.value);
}

/**
 * Figma ships two distinct focus visuals for the textarea itself —
 * "Active" (node 4874:13384: subtle border, no ring — visually identical
 * to Default aside from the native blinking caret) and "In TextArea
 * Focus" (node 4874:13380: strong border + ring) — that a plain
 * `:focus-visible`/`:has(.textarea:focus)` can't distinguish, since
 * browsers treat text fields as focus-visible on click as well as
 * keyboard. Per product decision (see TextArea V1): Active = focused
 * via pointer AND still empty; Focused = has content, or focus arrived
 * via keyboard.
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

function onFieldPointerDown() {
  pointerDownRef.value = true;
}
function onFocus() {
  isFocused.value = true;
  focusedViaPointer.value = pointerDownRef.value;
  pointerDownRef.value = false;
}
function onBlur() {
  isFocused.value = false;
  focusedViaPointer.value = false;
}

const isActiveState = computed(
  () => isFocused.value && focusedViaPointer.value && !hasValue.value,
);
const isFocusedState = computed(() => isFocused.value && !isActiveState.value);

const interactionState = computed(() =>
  isActiveState.value ? 'active' : isFocusedState.value ? 'focused' : undefined,
);

const fieldClass = computed(() =>
  clsx(styles.field, isFocusedState.value && styles.focusedRing),
);

function onHintActionClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('hintActionClick', event);
}
</script>

<template>
  <div
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-shadow="shadow || undefined"
    :data-disabled="disabled || undefined"
    :data-generating="generating || undefined"
    :data-state="dataState"
    :data-interaction="interactionState"
  >
    <div v-if="showHint" :class="styles.hint">
      <span v-if="$slots.hintIcon" :class="styles.hintIcon" aria-hidden="true">
        <slot name="hintIcon" />
      </span>
      <p :class="styles.hintTitle"><slot name="hintTitle">{{ hintTitle }}</slot></p>
      <template v-if="showHintAction">
        <LinkButton
          :class="styles.hintAction"
          intent="brand"
          default-underline
          :left-icon="false"
          :href="hintActionHref || undefined"
          :disabled="disabled"
          @click="onHintActionClick"
        >
          <slot name="hintActionLabel">{{ hintActionLabel }}</slot>
          <template #swapRightIcon>
            <span :class="styles.hintActionIcon">
              <IconBase :icon="iconArrowUpRight" :size="20" v-bind="iconProps ?? {}" />
            </span>
          </template>
        </LinkButton>
      </template>
    </div>

    <div :class="fieldClass">
      <div :class="styles.body">
        <div v-if="$slots.uploads" :class="styles.uploads">
          <slot name="uploads" />
        </div>
        <textarea
          :id="inputId"
          ref="textareaRef"
          :class="styles.textarea"
          :placeholder="placeholder"
          :value="currentText"
          :disabled="disabled"
          :rows="1"
          @input="onInput"
          @keydown="onKeydown"
          @pointerdown="onFieldPointerDown"
          @focus="onFocus"
          @blur="onBlur"
        />
      </div>

      <hr :class="styles.separator" aria-hidden="true" />

      <div :class="styles.footer">
        <div v-if="showFooterLeft" :class="styles.footerLeft">
          <FlatButton
            v-if="showPlus"
            :class="styles.iconBtn"
            variant="secondary"
            intent="neutral"
            size="md"
            icon-only
            :disabled="disabled"
            :aria-label="plusLabel"
            @click="emit('plusClick', $event)"
          >
            <template #swapSoloIcon>
              <IconBase :icon="iconAddSquare" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
          <FlatButton
            v-if="showAttachment"
            :class="styles.iconBtn"
            variant="secondary"
            intent="neutral"
            size="md"
            icon-only
            :disabled="disabled"
            :aria-label="attachmentLabel"
            @click="emit('attachmentClick', $event)"
          >
            <template #swapSoloIcon>
              <IconBase :icon="iconPaperclip" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
          <FlatButton
            v-if="showGlobe"
            :class="styles.iconBtn"
            variant="secondary"
            intent="neutral"
            size="md"
            icon-only
            :disabled="disabled"
            :aria-label="globeLabel"
            @click="emit('globeClick', $event)"
          >
            <template #swapSoloIcon>
              <IconBase :icon="iconGlobe" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
          <FlatButton
            v-if="showModel"
            :class="styles.modelBtn"
            variant="secondary"
            intent="neutral"
            size="md"
            :left-icon="false"
            :disabled="disabled"
            @click="emit('modelClick', $event)"
          >
            <template v-if="$slots.modelIcon" #swapLeftIcon>
              <span :class="styles.modelIcon"><slot name="modelIcon" /></span>
            </template>
            <slot name="modelLabel">{{ modelLabel }}</slot>
            <template #swapRightIcon>
              <IconBase :icon="iconChevronDown" :size="20" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
        </div>

        <div :class="styles.footerRight">
          <FlatButton
            v-if="showRightModel"
            :class="styles.rightModelBtn"
            variant="tertiary"
            intent="neutral"
            size="md"
            :left-icon="false"
            :disabled="disabled"
            @click="emit('rightModelClick', $event)"
          >
            <slot name="rightLabel">{{ rightLabel }}</slot>
            <template #swapRightIcon>
              <IconBase :icon="iconChevronDown" :size="20" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
          <FlatButton
            v-if="showMic"
            :class="styles.micBtn"
            variant="tertiary"
            intent="neutral"
            size="xs"
            icon-only
            :disabled="disabled"
            :aria-label="micLabel"
            @click="emit('micClick', $event)"
          >
            <template #swapSoloIcon>
              <IconBase :icon="iconMicrophone" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
          <FlatButton
            :class="styles.sendBtn"
            intent="neutral"
            size="md"
            icon-only
            :disabled="disabled || (!generating && !hasValue)"
            :aria-label="generating ? stopLabel : submitLabel"
            :aria-busy="generating || undefined"
            @click="onSubmitClick"
          >
            <template #swapSoloIcon>
              <IconBase :icon="generating ? iconStopCircle : iconArrowUpRight" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </FlatButton>
        </div>
      </div>
    </div>
  </div>
</template>
