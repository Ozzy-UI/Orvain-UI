<script setup lang="ts">
import { Comment, computed, getCurrentInstance, type VNode } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconInbox } from '@orvain/icons';
import { useDismissWithExit } from '../../../../internal/useDismissWithExit';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import LinkButton from '../../../LinkButton/LinkButton.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import styles from '@orvain/styles/components/blocks/overlay/PremiumBanner/PremiumBanner.module.css';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';

export type PremiumBannerIntent = 'info' | 'success' | 'warning' | 'error' | 'update';
export type PremiumBannerAppearance = 'tint' | 'solid' | 'neutral';
export type PremiumBannerComposition = 'content' | 'label';
export type PremiumBannerShape = 'rounded' | 'pill';

export interface PremiumBannerAction {
  label: string;
  onClick: () => void;
}

export interface PremiumBannerProps {
  intent?: PremiumBannerIntent;
  /** Figma "🎨 Appearance" axis. Defaults to `tint`. */
  appearance?: PremiumBannerAppearance;
  /** Figma "🧩 Composition" axis. Defaults to `content`. */
  composition?: PremiumBannerComposition;
  /** Figma "📐 Shape" axis — rounded (default) or pill. */
  shape?: PremiumBannerShape;
  /** Header line. */
  title?: string;
  /** Primary link action, rendered in the actions row (`composition="content"`)
   *  or as the Label button (`composition="label"`). */
  primaryAction?: PremiumBannerAction;
  /** Secondary link action, rendered next to `primaryAction`. `composition="content"` only. */
  secondaryAction?: PremiumBannerAction;
  /** Marks the alert as a live region (`status`/`alert`). Static inline alerts
   *  should leave this unset — they should not interrupt assistive tech. */
  live?: boolean;
}

const props = withDefaults(defineProps<PremiumBannerProps>(), {
  intent: 'info',
  appearance: 'tint',
  composition: 'content',
});

const slots = defineSlots<{
  /** Body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Optional action slot (right side) — mirrors the React `action` prop.
   *  Ignored for `composition="label"`. */
  action?(): unknown;
  /** Leading icon override (defaults to Figma's composition glyph: inbox for Label, XLS document for Content Heavy). */
  icon?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
}>();

/** `dismiss`: the × was pressed (after the exit animation). A `@dismiss`
 *  listener is what renders the × in the top-right. */
const emit = defineEmits<{ (e: 'dismiss'): void }>();
// Declared emits leave $attrs, so read the raw vnode props for the listener
// (a plain getter, read at render time: the vnode isn't reactive).
const instance = getCurrentInstance();
const dismissible = () => Boolean(instance?.vnode.props?.onDismiss);

const isLabel = computed(() => props.composition === 'label');
const { el: rootEl, dismiss } = useDismissWithExit(() => () => emit('dismiss'));
/** True when the default slot renders real content. A slot whose content is
 *  all `v-if`-ed away still exists but yields only comment vnodes — rendering
 *  `.text` then would add the 8px body gap and lift the Label title 4px. */
const hasBody = () =>
  (slots.default?.() as VNode[] | undefined)?.some((n) => n.type !== Comment) ?? false;
const role = computed(() => {
  if (!props.live) return undefined;
  return props.intent === 'error' || props.intent === 'warning' ? 'alert' : 'status';
});
</script>

<template>
  <div
    ref="rootEl"
    :role="role"
    :data-appearance="appearance"
    :data-composition="composition"
    :data-shape="shape"
    :class="clsx(styles.root, styles[`intent-${intent}` as keyof typeof styles])"
  >
    <span :class="styles.icon">
      <slot name="icon">
        <!-- Figma 4878:20555: one glyph per composition, never per intent.
             Label: Icons/inbox 24px stroke 1.5 in the intent colour (all appearances).
             Content Heavy: the bare 38px XLS file glyph (website). -->
        <IconBase v-if="isLabel" :icon="iconInbox" :size="24" />
        <FileTypeIcon v-else :class="styles.illustration" type="XLS" :size="38" />
      </slot>
    </span>
    <div :class="styles.body">
      <div v-if="title || $slots.title" :class="styles.title"><slot name="title">{{ title }}</slot></div>
      <div v-if="hasBody()" :class="styles.text"><slot /></div>
      <div v-if="!isLabel && (primaryAction || secondaryAction)" :class="styles.actions">
        <LinkButton
          v-if="primaryAction"
          :class="styles.link"
          default-underline
          :left-icon="false"
          :right-icon="false"
          :label="primaryAction.label"
          @click="primaryAction.onClick"
        />
        <LinkButton
          v-if="secondaryAction"
          :class="clsx(styles.link, styles.secondary)"
          :left-icon="false"
          :right-icon="false"
          :label="secondaryAction.label"
          @click="secondaryAction.onClick"
        />
      </div>
    </div>
    <div v-if="!isLabel && $slots.action" :class="styles.action"><slot name="action" /></div>
    <FlatButton
      v-if="isLabel && primaryAction"
      :class="styles.button"
      variant="secondary"
      intent="neutral"
      size="xs"
      :pill="shape === 'pill'"
      :left-icon="false"
      :right-icon="false"
      :label="primaryAction.label"
      @click="primaryAction.onClick"
    />
    <CloseButton v-if="dismissible()" :class="styles.dismiss" label="Dismiss" @click="dismiss" />
  </div>
</template>
