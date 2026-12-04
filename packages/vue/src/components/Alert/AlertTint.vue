<script setup lang="ts">
import { Comment, computed, getCurrentInstance, type ComponentPublicInstance, type VNode } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInbox } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import AlertBar from './AlertBar.vue';
import type { BannerIntent } from './AlertBar.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import Link from '../Link/Link.vue';
import CloseButton from '../../internal/CloseButton.vue';
import { useMessages } from '../../internal/useMessages';
import { enCommon } from '@orvain/utils';
import FileTypeIcon from '../FileTypeIcon/FileTypeIcon.vue';
import styles from '@orvain/styles/components/Alert/AlertTint.module.css';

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
const t = useMessages(enCommon);
const { el: rootEl, dismiss } = useDismissWithExit(() => () => emit('dismiss'));
/** True when the default slot renders real content. A slot whose content is
 *  all `v-if`-ed away still exists but yields only comment vnodes — rendering
 *  `.text` then would add the 8px body gap and lift the Label title 4px. */
const hasBody = () =>
  (slots.default?.() as VNode[] | undefined)?.some((n) => n.type !== Comment) ?? false;
// Static unless `live`: an empty role tells Banner to set none.
const role = computed(() => {
  if (!props.live) return '';
  return props.intent === 'error' || props.intent === 'warning' ? 'alert' : 'status';
});

/* The Banner intent behind each alert intent (its default live role and
   palette); the alert's own stylesheet paints the surface. */
const BANNER_INTENT: Record<PremiumBannerIntent, BannerIntent> = {
  info: 'information',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'feature',
};

function setRoot(c: Element | ComponentPublicInstance | null) {
  rootEl.value = c ? ((c as ComponentPublicInstance).$el as HTMLElement) : null;
}
const hasTrailing = () =>
  (!isLabel.value && !!slots.action) || (isLabel.value && !!props.primaryAction) || dismissible();
</script>

<!-- Built on Banner (card shape): Banner gives the surface, the live role and
     the action row; the icon tile, title, body and link actions are the
     alert's own, laid out in Banner's title slot. -->
<template>
  <AlertBar
    :ref="setRoot"
    shape="card"
    :intent="BANNER_INTENT[intent]"
    :role="role"
    intent-label=""
    :left-icon="false"
    :description="false"
    :link-button="false"
    :dismiss-icon="false"
    :data-appearance="appearance"
    :data-composition="composition"
    :data-shape="shape"
    :class="clsx(styles.root, styles[`intent-${intent}` as keyof typeof styles])"
  >
    <template #title>
      <span :class="styles.row">
        <span :class="styles.icon">
          <slot name="icon">
            <!-- Figma 4878:20555: one glyph per composition, never per intent.
                 Label: Icons/inbox 24px stroke 1.5 in the intent colour (all appearances).
                 Content Heavy: the bare 38px XLS file glyph (website). -->
            <IconBase v-if="isLabel" :icon="iconInbox" :size="24" />
            <FileTypeIcon v-else :class="styles.illustration" type="XLS" :size="38" />
          </slot>
        </span>
        <span :class="styles.body">
          <span v-if="title || $slots.title" :class="styles.title"><slot name="title">{{ title }}</slot></span>
          <span v-if="hasBody()" :class="styles.text"><slot /></span>
          <span v-if="!isLabel && (primaryAction || secondaryAction)" :class="styles.actions">
            <Link
              v-if="primaryAction"
              variant="standalone"
              :class="styles.link"
              underline="always"
              leading-icon="none"
              trailing-icon="none"
              @click="primaryAction.onClick"
            >{{ primaryAction.label }}</Link>
            <Link
              v-if="secondaryAction"
              variant="standalone"
              :class="clsx(styles.link, styles.secondary)"
              leading-icon="none"
              trailing-icon="none"
              @click="secondaryAction.onClick"
            >{{ secondaryAction.label }}</Link>
          </span>
        </span>
      </span>
    </template>
    <template v-if="hasTrailing()" #action>
      <span v-if="!isLabel && $slots.action" :class="styles.action"><slot name="action" /></span>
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
      <CloseButton v-if="dismissible()" :class="styles.dismiss" :label="t('common.dismiss')" @click="dismiss" />
    </template>
  </AlertBar>
</template>
