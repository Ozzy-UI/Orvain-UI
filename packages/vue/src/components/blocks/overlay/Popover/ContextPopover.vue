<script setup lang="ts">
import { computed, getCurrentInstance, ref, useAttrs, useId } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconTile from '../../../IconTile/IconTile.vue';
import DotPicker from '../../../DotPicker/DotPicker.vue';
import Image from '../../../Image/Image.vue';
import CheckboxWithLabel from '../../../CheckboxWithLabel/CheckboxWithLabel.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Link from '../../../Link/Link.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import { enCommon, enNavigationContextPopover } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import Popover from './Popover.vue';
import type { PopoverAlign, PopoverPlacement } from './popoverContext';
import type { OverlayOpenChangeDetails } from '@orvain/utils';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';

/** Figma "Popover Footer [1.0]" (5275:7328) 🧩 Type axis.
 *  `information` (step text + stretched Back / Next) is the footer Context
 *  Popover [1.0] ships with, and stays the default. */
export type ContextPopoverFooter =
  | 'information'
  | 'stepper'
  | 'basicStretch'
  | 'checkbox'
  | 'linkButton'
  | 'linkOnly';

export interface ContextPopoverProps {
  /** Controlled open state (`v-model:open`), forwarded to the inner `<Popover>`. */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  placement?: PopoverPlacement;
  align?: PopoverAlign;
  offset?: number;
  arrow?: boolean;
  collision?: boolean;
  /** What the panel keeps inside: the viewport (default), or also a phone-narrow block frame around the trigger. */
  boundary?: 'viewport' | 'container';
  focusOnOpen?: boolean;
  /** CSS selector inside the panel that takes focus on open instead of the panel. */
  initialFocus?: string;
  /** Value written to the trigger's `aria-haspopup`, forwarded to the inner
   *  `<Popover>`. Defaults to `dialog`. */
  haspopup?: 'dialog' | 'menu' | 'listbox';
  /** Panel role, forwarded to the inner `<Popover>`. Defaults to `dialog` when
   *  `haspopup` is `dialog`, otherwise none. */
  role?: string;
  /** Popover text — Figma `editDescription`. Names the dialog when there is
   *  no `title`. The `description` slot overrides it. */
  description?: string;
  /** Title above the description — Onboarding "Popover [1.0]" `editText`
   *  (H6, 16px Medium). Names the dialog; the description then describes it.
   *  The `title` slot overrides it. */
  title?: string;
  /** 48px key-icon tile above the text — Onboarding "Popover [1.0]" `icon`.
   *  A registry icon name (Figma default: `profile`); the `icon` slot
   *  takes a custom node. */
  icon?: IconSource;
  /** Website look: a 48px round picture (e.g. the user's avatar) in
   *  place of the key-icon tile. Wins over `icon`. */
  image?: string;
  /** Alt text for `image`. Defaults to "" (decorative). */
  imageAlt?: string;
  /** Show the 28 × 28 close button — Figma `dismissIcon`. Defaults to true. */
  dismissible?: boolean;
  /** Accessible name of the close button. Default `common.close` ("Close"). */
  closeLabel?: string;
  /** Show the footer — Figma `buttons`.
   *  Defaults to true when a `@back` or `@next` listener is set. */
  buttons?: boolean;
  /** Footer layout — Popover Footer [1.0] 🧩 Type. Defaults to `information`. */
  footer?: ContextPopoverFooter;
  /** Popover Footer [1.0] ✨ Fancy: skeuomorphic Back / Next. Defaults to false. */
  fancy?: boolean;
  /** Show Back — Popover Footer [1.0] `secondaryButton`. Defaults to true.
   *  (The `linkOnly` footer has no Back.) */
  showBack?: boolean;
  /** Step text shown by the `information` footer, e.g. "1 of 4". Rendered as authored. */
  step?: string;
  /** Number of dots in the `stepper` footer. Defaults to 4 (Figma). */
  stepCount?: number;
  /** Current dot in the `stepper` footer, 1-based. Defaults to 1. */
  currentStep?: number;
  /** `checkbox` footer label. Default `navigation.contextPopover.dontShowAgain` ("Don't show it again"). */
  checkboxLabel?: string;
  /** `checkbox` footer: controlled checked state (v-model:checked). */
  checked?: boolean;
  /** `checkbox` footer: uncontrolled initial state. */
  defaultChecked?: boolean;
  /** `linkButton` / `linkOnly` footer link text. */
  linkLabel?: string;
  /** Renders the footer link as an `<a href>`; otherwise it is a button. */
  linkHref?: string;
  /** Default `common.back` ("Back"). */
  backLabel?: string;
  /** Default `common.next` ("Next"). */
  nextLabel?: string;
  /** Disable Back (e.g. on the first step). */
  backDisabled?: boolean;
  /** Disable Next (e.g. on the last step). */
  nextDisabled?: boolean;
}

const t = useMessages(enCommon, enNavigationContextPopover);

const props = withDefaults(defineProps<ContextPopoverProps>(), {
  open: undefined,
  defaultOpen: false,
  placement: 'bottom',
  align: 'start',
  offset: 8,
  arrow: true,
  collision: true,
  focusOnOpen: true,
  imageAlt: '',
  dismissible: true,
  closeLabel: undefined,
  buttons: undefined,
  footer: 'information',
  fancy: false,
  showBack: true,
  stepCount: 4,
  currentStep: 1,
  checkboxLabel: undefined,
  checked: undefined,
  defaultChecked: false,
  backLabel: undefined,
  nextLabel: undefined,
});

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean, details: OverlayOpenChangeDetails): void;
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'linkClick', event: MouseEvent): void;
  /** Back was pressed. A `@back` listener also turns the footer on by default. */
  (e: 'back'): void;
  /** Next was pressed. A `@next` listener also turns the footer on by default. */
  (e: 'next'): void;
}>();

const slots = defineSlots<{
  /** The trigger element. */
  trigger?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `step` in the `information` / `stepper` footer. */
  step?(): unknown;
  /** Replaces `linkLabel` in the `linkButton` / `linkOnly` footer. */
  linkLabel?(): unknown;
  /** Replaces `backLabel`. */
  backLabel?(): unknown;
  /** Replaces `nextLabel`. */
  nextLabel?(): unknown;
  /** Replaces `checkboxLabel` in the `checkbox` footer; still names the checkbox. */
  checkboxLabel?(): unknown;
  /** Custom node in the key-icon tile (replaces `icon`). */
  icon?(): unknown;
}>();

defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const restAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'class')));

const uid = useId().replace(/:/g, '');
const textId = `ods-cp-text-${uid}`;
const titleId = `ods-cp-title-${uid}`;
// Declared emits leave $attrs, so read the raw vnode props for the listeners
// (a plain getter, read at render time: the vnode isn't reactive).
const instance = getCurrentInstance();
const showFooter = () =>
  props.buttons ?? Boolean(instance?.vnode.props?.onBack || instance?.vnode.props?.onNext);
const labelled = computed(() => Boolean(attrs['aria-label'] || attrs['aria-labelledby']));
const hasTitle = computed(() => Boolean(props.title) || Boolean(slots.title));
const hasIcon = computed(() => Boolean(props.icon) || Boolean(props.image) || Boolean(slots.icon));
const rich = computed(() => hasTitle.value || hasIcon.value);
const showBackBtn = computed(() => props.showBack && props.footer !== 'linkOnly');

const FOOTER_CLASS: Record<ContextPopoverFooter, string | undefined> = {
  information: styles.footerInformation,
  stepper: undefined,
  basicStretch: styles.footerBasicStretch,
  checkbox: undefined,
  linkButton: undefined,
  linkOnly: styles.footerLinkOnly,
};

const dotTotal = computed(() => Math.max(1, Math.floor(props.stepCount)));
const dotCurrent = computed(() => Math.min(Math.max(props.currentStep, 1), dotTotal.value));
// Only pass `checked` when controlled, so CheckboxWithLabel stays uncontrolled otherwise.
const checkboxBind = computed(() =>
  props.checked !== undefined ? { checked: props.checked } : { defaultChecked: props.defaultChecked },
);
const isLink = computed(() => props.footer === 'linkButton' || props.footer === 'linkOnly');

const popoverRef = ref<InstanceType<typeof Popover> | null>(null);
</script>

<!--
  ContextPopover — Figma "Context Popover [1.0]": a 320px card with text, a
  close button and an optional footer (Popover Footer [1.0] types), opened
  from a trigger. With `title` / `icon` it is the Onboarding Tour page's
  "Popover [1.0]" (key-icon tile, title, description). Built on Popover
  (non-modal dialog: focus moves in on open, Escape / Close return it to the
  trigger, click outside and Tab-ing away close it, flips and shifts at the
  viewport edges). Use the plain Popover for custom content.
-->
<template>
  <Popover
    ref="popoverRef"
    :open="open"
    :default-open="defaultOpen"
    :placement="placement"
    :align="align"
    :offset="offset"
    :arrow="arrow"
    :collision="collision"
    :boundary="boundary"
    :focus-on-open="focusOnOpen"
    :initial-focus="initialFocus"
    :haspopup="haspopup"
    :role="role"
    :aria-labelledby="labelled ? undefined : hasTitle ? titleId : textId"
    :aria-describedby="hasTitle ? textId : undefined"
    v-bind="restAttrs"
    :class="clsx(styles.panel, showFooter() && styles.withFooter, rich && styles.rich, (attrs.class as string) || undefined)"
    @update:open="(open: boolean) => emit('update:open', open)"
    @open-change="(open: boolean, details: OverlayOpenChangeDetails) => emit('openChange', open, details)"
  >
    <template #trigger><slot name="trigger" /></template>
    <div :class="styles.content">
      <template v-if="rich">
        <!-- Figma Key Icons [1.0] Stroke × Large (48px circle, 24px glyph at 1.5px), via IconTile. -->
        <span v-if="image" :class="styles.keyImage"><Image :src="image" :alt="imageAlt" loading="eager" /></span>
        <IconTile v-else-if="$slots.icon" appearance="outline" size="lg" :class="styles.keyIcon"><slot name="icon" /></IconTile>
        <IconTile v-else-if="icon" :icon="icon" appearance="outline" size="lg" :class="styles.keyIcon" />
        <div :class="clsx(styles.textBlock, !hasIcon && dismissible && styles.besideClose)">
          <Text v-if="hasTitle" :id="titleId" :size="16" weight="medium" tone="primary" :leading="1.3" tracking="inherit" :ligatures="false" :class="styles.title"><slot name="title">{{ title }}</slot></Text>
          <p :id="textId" :class="clsx(styles.text, hasTitle && styles.textBody)"><slot name="description">{{ description }}</slot></p>
        </div>
      </template>
      <p v-else :id="textId" :class="styles.text"><slot name="description">{{ description }}</slot></p>
      <CloseButton
        v-if="dismissible"
        :class="styles.close"
        data-action="close"
        :label="closeLabel"
        @click="popoverRef?.close(true)"
      />
    </div>
    <div v-if="showFooter()" :class="clsx(styles.footer, FOOTER_CLASS[footer])" :data-footer="footer">
      <span v-if="footer === 'information'" :class="styles.count"><slot name="step">{{ step }}</slot></span>
      <!-- Website look: 6px dots, the current one a 20px brand pill,
           optional "2 of 4" text after them; one name for AT. -->
      <span v-else-if="footer === 'stepper'" :class="styles.stepper" role="group" :aria-label="t('common.stepOf', { current: dotCurrent, total: dotTotal })">
        <DotPicker read-only shape="pill" :labels="Array.from({ length: dotTotal }, () => '')" :value="dotCurrent - 1" aria-hidden="true" />
        <span v-if="step || $slots.step" :class="styles.stepText" aria-hidden="true"><slot name="step">{{ step }}</slot></span>
      </span>
      <CheckboxWithLabel
        v-else-if="footer === 'checkbox'"
        :class="styles.checkbox"
        :label="checkboxLabel ?? t('navigation.contextPopover.dontShowAgain')"
        v-bind="checkboxBind"
        @update:checked="(v: boolean) => { emit('update:checked', v); emit('checkedChange', v); }"
      >
        <template v-if="$slots.checkboxLabel" #label><slot name="checkboxLabel" /></template>
      </CheckboxWithLabel>
      <Link
        v-else-if="isLink"
        variant="standalone"
        :class="styles.link"
        :href="linkHref ?? undefined"
        :underline="footer === 'linkButton' ? 'always' : 'hover'"
        leading-icon="none"
        trailing-icon="none"
        data-action="link"
        @click="(e: MouseEvent) => emit('linkClick', e)"
      ><slot name="linkLabel">{{ linkLabel }}</slot></Link>
      <div :class="styles.actions">
        <FlatButton
          v-if="showBackBtn"
          :depth="fancy ? 'raised' : 'flat'"
          :class="styles.btn"
          variant="secondary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          data-action="back"
          :disabled="backDisabled"
          @click="emit('back')"
        ><slot name="backLabel">{{ backLabel ?? t('common.back') }}</slot></FlatButton>
        <FlatButton
          v-if="footer === 'linkOnly'"
          :class="[styles.btn, styles.tertiaryLink]"
          variant="tertiary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          data-action="next"
          :disabled="nextDisabled"
          @click="emit('next')"
        ><slot name="nextLabel">{{ nextLabel ?? t('common.next') }}</slot></FlatButton>
        <FlatButton
          v-else
          :depth="fancy ? 'raised' : 'flat'"
          :class="styles.btn"
          variant="primary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          data-action="next"
          :disabled="nextDisabled"
          @click="emit('next')"
        ><slot name="nextLabel">{{ nextLabel ?? t('common.next') }}</slot></FlatButton>
      </div>
    </div>
  </Popover>
</template>
