<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, useId, watch, type Ref } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import IconBase from '../Icon/IconBase.vue';
import { iconClose, iconCursor, iconLink, iconPaperclip, iconPlus, type IconDefinition } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import Avatar from '../Avatar/Avatar.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';
import type { IconSource } from '@orvain/icons';
import FieldEdgeButton from '../../internal/FieldEdgeButton.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import SkeuomorphicButton from '../SkeuomorphicButton/SkeuomorphicButton.vue';
import styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';

/** A user tagged via "@" — rendered as an avatar+name chip above the field. */
export interface MessageComposerTaggedUser {
  id?: string | number;
  name: string;
  avatarSrc?: string;
  initials?: string;
  match?: string;
  /** Overrides for this chip's 24px `<Avatar>` (e.g. a persona with its
   *  presence dot); wins over the shared `avatarProps`. */
  avatarProps?: Partial<AvatarProps>;
}

export type MessageComposerType =
  | 'actionFieldMain'
  | 'inFieldActionMain'
  | 'allInField'
  | 'actionFieldWithMain';

export interface MessageComposerProps {
  /** Figma "Type" axis — controls which buttons live where. */
  type?: MessageComposerType;
  /** Figma "Shadow?" axis — outer buttons become Skeuomorphic + field gains an md drop shadow. */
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
  /** Native textarea id. */
  id?: string;
  /** Aria label for the leading action button (icon-only — REQUIRED). */
  actionLabel?: string;
  /** Aria label for the send button (REQUIRED for types 1 & 2). */
  submitLabel?: string;
  /** Aria label for the in-field secondary button (types 3 & 4). */
  secondaryLabel?: string;
  /** Aria label for the in-field link button (types 3 & 4). */
  linkLabel?: string;
  /** Override the leading action icon. */
  actionIcon?: IconSource;
  /** Override the in-field secondary icon (types 3 & 4 — default 'plus'). */
  secondaryIcon?: IconSource;
  /** Built-in "Tagging Others" — render an avatar+name chip per user above the field. */
  taggedUsers?: MessageComposerTaggedUser[];
  /** Names to tint in brand blue when written as `@Name` in the text
   *  (orvain.dev "Tagging composer", design-approved). Drawn by a mirror
   *  layer behind the transparent-text textarea; unset = plain textarea. */
  mentions?: string[];
  /** Overrides forwarded to every `<Icon>` rendered by this component (6 instances).
   *  @example <MessageComposer :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <MessageComposer :avatar-props="{ variant: 'image' }" /> */
  avatarProps?: Partial<AvatarProps>;
}

const props = withDefaults(defineProps<MessageComposerProps>(), {
  type: 'actionFieldMain',
  shadow: false,
  disabled: false,
  modelValue: undefined,
  placeholder: 'Type your message...',
  maxRows: 5,
  actionLabel: 'Add attachment',
  submitLabel: 'Send message',
  secondaryLabel: 'Add',
  linkLabel: 'Add link',
  secondaryIcon: () => iconPlus,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'submit', value: string): void;
  (e: 'actionClick', event: MouseEvent): void;
  (e: 'secondaryActionClick', event: MouseEvent): void;
  (e: 'linkClick', event: MouseEvent): void;
  (e: 'removeTaggedUser', user: MessageComposerTaggedUser): void;
}>();

defineSlots<{
  /** Tag/avatar chip strip rendered above the field — drives the "Tagging Others" state. */
  tagsAbove?: () => unknown;
}>();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ta2`);

const [currentText, setText] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'MessageComposer modelValue',
});
const hasValue = computed(() => currentText.value.length > 0);

// Chips only get a × when someone listens for the removal (React's per-user `onRemove`).
const instance = getCurrentInstance();
const removable = computed(() => !!instance?.vnode.props?.onRemoveTaggedUser);

const hasTags = computed(() =>
  (props.taggedUsers?.length ?? 0) > 0,
);

function splitMatch(user: MessageComposerTaggedUser): { head: string; tail: string } {
  if (user.match && user.name.toLowerCase().startsWith(user.match.toLowerCase())) {
    return { head: user.name.slice(0, user.match.length), tail: user.name.slice(user.match.length) };
  }
  return { head: user.name, tail: '' };
}

/** Every Figma type draws the same vertical paper clip ("Icons/attachment" → `paperclip`). */
const defaultActionIcon: Record<MessageComposerType, IconDefinition> = {
  actionFieldMain:     iconPaperclip,
  inFieldActionMain:   iconPaperclip,
  allInField:          iconPaperclip,
  actionFieldWithMain: iconPaperclip,
};

/** Figma icon box per leading-button placement (outer 48 → 20; type 2
 *  in-field 40 → 16 flat / 20 shadow; type 3 in-field 32 → 24). */
const leadingIconSize = computed(() => {
  if (props.type === 'allInField') return 24;
  if (props.type === 'inFieldActionMain') return props.shadow ? 20 : 16;
  return 20;
});

const hasOuterSend: Record<MessageComposerType, boolean> = {
  actionFieldMain:     true,
  inFieldActionMain:   true,
  allInField:          false,
  actionFieldWithMain: false,
};

const actionInField: Record<MessageComposerType, boolean> = {
  actionFieldMain:     false,
  inFieldActionMain:   true,
  allInField:          true,
  actionFieldWithMain: false,
};

const hasInFieldRightCluster: Record<MessageComposerType, boolean> = {
  actionFieldMain:     false,
  inFieldActionMain:   false,
  allInField:          true,
  actionFieldWithMain: true,
};

const typeClass: Record<MessageComposerType, string | undefined> = {
  actionFieldMain:     undefined,
  inFieldActionMain:   styles.typeInFieldActionMain,
  allInField:          styles.typeAllInField,
  actionFieldWithMain: styles.typeActionFieldWithMain,
};

const resolvedActionIcon = computed<IconSource>(
  () => props.actionIcon ?? defaultActionIcon[props.type],
);

const resolvedSecondaryIcon = computed<IconSource>(
  () => props.secondaryIcon ?? 'plus',
);

const isActionInField = computed(() => actionInField[props.type]);
const isInFieldRightCluster = computed(() => hasInFieldRightCluster[props.type]);
const isOuterSend = computed(() => hasOuterSend[props.type]);

const rootClass = computed(() =>
  clsx(
    styles.root,
    typeClass[props.type],
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    hasValue.value && styles.hasValue,
  ),
);

const dataState = computed(() =>
  props.disabled
    ? 'disabled'
    : hasValue.value
      ? 'typing'
      : 'default',
);

const textareaRef: Ref<HTMLTextAreaElement | null> = ref(null);

/**
 * Figma ships two distinct focus visuals — "Active"/"Typing" (white
 * surface, default border, no ring) and "Focused" (strong border + ring)
 * — that a plain `:focus-visible` can't distinguish, since browsers treat
 * text fields as focus-visible on click as well as keyboard. Same model
 * as TextArea V1: Active = focused via pointer (empty or typing);
 * Focused = focus arrived via keyboard (ring kept while typing).
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

function onFieldPointerDown() {
  pointerDownRef.value = true;
}
/** The field box is taller than the 20px text line: a click on its padding
 *  should still focus the textarea (as a pointer focus), like Input. */
function onBoxPointerDown(e: PointerEvent) {
  const target = e.target as HTMLElement;
  if (props.disabled || target === textareaRef.value || target.closest('button, a')) return;
  e.preventDefault();
  pointerDownRef.value = true;
  textareaRef.value?.focus();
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

const isActiveState = computed(() => isFocused.value && focusedViaPointer.value);
const isFocusedState = computed(() => isFocused.value && !isActiveState.value);

const interactionState = computed(() =>
  isActiveState.value ? 'active' : isFocusedState.value ? 'focused' : undefined,
);

const fieldClass = computed(() =>
  clsx(styles.field, isActiveState.value && styles.active, isFocusedState.value && styles.focusedRing),
);

function autosize() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = 'auto';
  const cs = window.getComputedStyle(el);
  const lineHeight = parseFloat(cs.lineHeight) || 20;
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

/* ── @mention tint (`mentions`) ── */
const hasMentions = computed(() => (props.mentions?.length ?? 0) > 0);
const mirrorRef = ref<HTMLSpanElement | null>(null);
/** Splits the text into plain runs and `@Name` mention runs. */
const mentionParts = computed(() => {
  const text = currentText.value;
  const escaped = (props.mentions ?? [])
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return [{ text, mention: false }];
  const re = new RegExp(`@(?:${escaped.join('|')})`, 'g');
  const out: { text: string; mention: boolean }[] = [];
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), mention: false });
    out.push({ text: m[0], mention: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), mention: false });
  return out;
});
function onTextareaScroll(event: Event) {
  if (mirrorRef.value) mirrorRef.value.scrollTop = (event.target as HTMLTextAreaElement).scrollTop;
}
/** Renders its default slot only (no wrapper) when there are no mentions. */
const MentionPassThrough = (_: unknown, { slots }: { slots: { default?: () => unknown } }) => slots.default?.();

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey && hasValue.value && !props.disabled) {
    event.preventDefault();
    emit('submit', currentText.value);
  }
}

function onSubmitClick() {
  if (!hasValue.value || props.disabled) return;
  emit('submit', currentText.value);
}

function onActionClick(event: MouseEvent) {
  emit('actionClick', event);
}

function onSecondaryClick(event: MouseEvent) {
  emit('secondaryActionClick', event);
}

function onLinkClick(event: MouseEvent) {
  emit('linkClick', event);
}
</script>

<template>
  <div
    :class="rootClass"
    :data-type="type"
    :data-shadow="shadow || undefined"
    :data-disabled="disabled || undefined"
    :data-state="dataState"
    :data-interaction="interactionState"
  >
    <div :class="styles.row">
      <SkeuomorphicButton
        v-if="!isActionInField"
        variant="secondary"
        intent="neutral"
        size="md"
        pill
        only-icon
        :disabled="disabled"
        :aria-label="actionLabel"
        @click="onActionClick"
      >
        <template #swapLeftIcon>
          <IconBase :icon="resolvedActionIcon" :size="leadingIconSize" aria-hidden="true" v-bind="iconProps ?? {}" />
        </template>
      </SkeuomorphicButton>

      <div :class="styles.fieldColumn">
        <div v-if="$slots.tagsAbove" :class="styles.tagsStrip">
          <slot name="tagsAbove" />
        </div>
        <div v-else-if="hasTags" :class="styles.tagsStrip">
          <span
            v-for="user in taggedUsers"
            :key="user.id ?? user.name"
            :class="styles.tagChip"
          >
            <Avatar
              :size="24"
              :variant="user.avatarSrc ? 'image' : 'text'"
              v-bind="{ ...({
                ...(user.avatarSrc !== undefined && { src: user.avatarSrc }),
                ...(user.initials !== undefined && { initials: user.initials }),
              }), ...(avatarProps ?? {}), ...(user.avatarProps ?? {}) }"
              :name="user.name"
              alt=""
            />
            <span :class="styles.tagChipName">
              <template v-if="splitMatch(user).head && splitMatch(user).tail">
                <span :class="styles.tagChipMatch">{{ splitMatch(user).head }}</span><span :class="styles.tagChipRest">{{ splitMatch(user).tail }}</span>
              </template>
              <template v-else>{{ user.name }}</template>
            </span>
            <FlatButton
              v-if="removable"
              :class="styles.tagChipDismiss"
              variant="tertiary"
              intent="neutral"
              size="2xs"
              pill
              icon-only
              :aria-label="`Remove ${user.name}`"
              @click="emit('removeTaggedUser', user)"
            >
              <template #swapSoloIcon>
                <IconBase :icon="iconClose" :size="12" aria-hidden="true" />
              </template>
            </FlatButton>
          </span>
        </div>

        <div :class="fieldClass" @pointerdown="onBoxPointerDown">
          <!-- Type 3: a ghost icon button in the field's content. -->
          <FieldEdgeButton
            v-if="type === 'allInField'"
            variant="inline"
            :class="styles.leadEdgeBtn"
            :disabled="disabled"
            :aria-label="actionLabel"
            @click="onActionClick"
          >
            <IconBase :icon="resolvedActionIcon" :size="leadingIconSize" aria-hidden="true" v-bind="iconProps ?? {}" />
          </FieldEdgeButton>
          <SkeuomorphicButton
            v-else-if="isActionInField"
            :class="
              clsx(
                styles.innerBtn,
                shadow && type === 'inFieldActionMain' && styles.innerBtnSkeuo,
              )
            "
            variant="secondary"
            intent="neutral"
            size="sm"
            pill
            only-icon
            :disabled="disabled"
            :aria-label="actionLabel"
            @click="onActionClick"
          >
            <template #swapLeftIcon>
              <IconBase :icon="resolvedActionIcon" :size="leadingIconSize" aria-hidden="true" v-bind="iconProps ?? {}" />
            </template>
          </SkeuomorphicButton>

          <component :is="hasMentions ? 'span' : MentionPassThrough" :class="hasMentions ? styles.mentionWrap : undefined">
            <span v-if="hasMentions" ref="mirrorRef" :class="[styles.textarea, styles.mentionMirror]" aria-hidden="true"
              ><template v-for="(part, i) in mentionParts" :key="i"
                ><span v-if="part.mention" :class="styles.mention">{{ part.text }}</span
                ><template v-else>{{ part.text }}</template></template
              >{{ '\u200b' }}</span
            >
            <textarea
              :id="inputId"
              ref="textareaRef"
              :class="[styles.textarea, hasMentions && styles.mentionInput]"
              :placeholder="placeholder"
              :value="currentText"
              :disabled="disabled"
              :rows="1"
              @input="onInput"
              @keydown="onKeydown"
              @pointerdown="onFieldPointerDown"
              @focus="onFocus"
              @blur="onBlur"
              @scroll="onTextareaScroll"
            />
          </component>

          <span v-if="isInFieldRightCluster" :class="styles.innerBtnGroup">
            <FieldEdgeButton
              variant="inline"
              :class="styles.clusterBtn"
              :disabled="disabled"
              :aria-label="linkLabel"
              @click="onLinkClick"
            >
              <IconBase :icon="iconLink" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </FieldEdgeButton>
            <!-- Send: the brand primary button, skeuomorphic with `shadow`. -->
            <template v-if="hasValue">
              <SkeuomorphicButton
                v-if="shadow"
                :class="styles.innerSendBtn"
                variant="primary"
                intent="brand"
                size="sm"
                pill
                only-icon
                :disabled="disabled"
                :aria-label="submitLabel"
                @click="onSubmitClick"
              >
                <template #swapLeftIcon>
                  <IconBase :icon="iconCursor" :size="shadow ? 20 : 16" aria-hidden="true" v-bind="iconProps ?? {}" />
                </template>
              </SkeuomorphicButton>
              <FlatButton
                v-else
                :class="styles.innerSendBtn"
                intent="brand"
                size="sm"
                pill
                icon-only
                :disabled="disabled"
                :aria-label="submitLabel"
                @click="onSubmitClick"
              >
                <template #swapSoloIcon>
                  <IconBase :icon="iconCursor" :size="shadow ? 20 : 16" aria-hidden="true" v-bind="iconProps ?? {}" />
                </template>
              </FlatButton>
            </template>
            <FieldEdgeButton
              v-else
              variant="inline"
              :class="styles.clusterBtn"
              :disabled="disabled"
              :aria-label="secondaryLabel"
              @click="onSecondaryClick"
            >
              <IconBase :icon="resolvedSecondaryIcon" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
            </FieldEdgeButton>
          </span>
        </div>
      </div>

      <!-- Send: the brand primary button, skeuomorphic with `shadow`. -->
      <template v-if="isOuterSend">
        <SkeuomorphicButton
          v-if="shadow"
          :class="styles.sendBtn"
          variant="primary"
          intent="brand"
          size="md"
          pill
          only-icon
          :disabled="disabled || !hasValue"
          :aria-label="submitLabel"
          @click="onSubmitClick"
        >
          <template #swapLeftIcon>
            <IconBase :icon="iconCursor" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
          </template>
        </SkeuomorphicButton>
        <FlatButton
          v-else
          :class="styles.sendBtn"
          intent="brand"
          size="md"
          pill
          icon-only
          :disabled="disabled || !hasValue"
          :aria-label="submitLabel"
          @click="onSubmitClick"
        >
          <template #swapSoloIcon>
            <IconBase :icon="iconCursor" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" />
          </template>
        </FlatButton>
      </template>
    </div>
  </div>
</template>
