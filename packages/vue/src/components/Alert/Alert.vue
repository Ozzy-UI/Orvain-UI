<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import AlertBar from './AlertBar.vue';
import type { BannerAppearance, BannerIntent, BannerShape } from './AlertBar.vue';
import AlertTint from './AlertTint.vue';
import type { PremiumBannerAppearance, PremiumBannerIntent, PremiumBannerShape } from './AlertTint.vue';
import AlertCard from './AlertCard.vue';
import type { AlertActionsPlacement, AlertCardStatus, AlertExpandable } from './AlertCard.vue';
import AlertInsight from './AlertInsight.vue';

/**
 * `tint` (default): the inline alert, a tinted card with a white icon chip, title, body and link actions.
 * `bar`: the full-width page banner (Figma "Banner"), one line with icon, title, description, link and ×.
 * `card`: a white raised card with a 32px tinted status square, pill actions, an optional expandable body.
 * `wash`: the same card tinted in the status colour, with a solid status square.
 * `insight`: a raised insight card with a 40px solid square, one title and one line.
 */
export type AlertLook = 'tint' | 'bar' | 'card' | 'wash' | 'insight';
/** The status. `update` is the feature / what's-new intent; `insight` the one-sentence AI insight. */
export type AlertIntent = 'info' | 'success' | 'warning' | 'error' | 'update' | 'insight';
/** `tint` look: `tint` · `solid` · `neutral`. `bar` look: `filled` · `light` · `lighter` · `stroke`. */
export type AlertAppearance = 'tint' | 'solid' | 'neutral' | 'filled' | 'light' | 'lighter' | 'stroke';
/** `tint` look: `content` (title, body, link actions) or `label` (one line with a small button). */
export type AlertComposition = 'content' | 'label';
/** `tint` look: `rounded` · `pill`. `bar` look: `bar` (full width) · `card` (the inline tip). */
export type AlertShape = 'rounded' | 'pill' | 'bar' | 'card';
export type { AlertActionsPlacement, AlertExpandable };

export interface AlertAction {
  label: string;
  onClick: () => void;
}

export interface AlertProps {
  /** Which alert to draw. Default `tint`. */
  look?: AlertLook;
  /** Status. Default per look: `info` (tint, card, wash, insight), `error` (bar). */
  intent?: AlertIntent;
  /** `tint` and `bar` looks. Default `tint` / `filled`. */
  appearance?: AlertAppearance;
  /** `tint` look. Default `content`. */
  composition?: AlertComposition;
  /** `tint` and `bar` looks. */
  shape?: AlertShape;
  /** Title line. */
  title?: string;
  /** `tint` look: primary link action, or the Label button. */
  primaryAction?: AlertAction;
  /** `tint` look: secondary link action. */
  secondaryAction?: AlertAction;
  /** `tint` look: make it a live region (`status` / `alert`). */
  live?: boolean;
  /** `bar` look: show the leading status icon. Default true. */
  leftIcon?: boolean;
  /** `bar` look: show the description. Default true. */
  description?: boolean;
  /** `bar` look: description text. */
  descriptionText?: string;
  /** `bar` look: show the trailing link button. Default true. */
  linkButton?: boolean;
  /** `bar` look: link button label. */
  actionLabel?: string;
  /** `bar`, `card`, `wash`, `insight`: show the ×. Default true. */
  dismissIcon?: boolean;
  /** Accessible name of the ×. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /** `bar` look: visually hidden prefix read before the title. */
  intentLabel?: string;
  /** Live-region role (every look; on `tint` it replaces what `live` picks). */
  role?: string;
  /** `card` and `wash` looks: `below` the text (default), in a `footer` row with `meta`, or `inline` on the title line. */
  actionsPlacement?: AlertActionsPlacement;
  /** `card` and `wash` looks: the status square shows a turning refresh glyph. */
  busy?: boolean;
  /** `card` and `wash` looks: an expandable body that opens from a chevron (`toggle`) or from the whole header (`header`). */
  expandable?: AlertExpandable;
  /** Expandable: open or not. */
  open?: boolean;
  /** Expandable: a closed body shows one line. */
  clampBody?: boolean;
  /** Expandable `toggle`: accessible names of the chevron. */
  showDetailsLabel?: string;
  hideDetailsLabel?: string;
  /** `card` and `wash` looks: class on the ×. */
  dismissClassName?: string;
  /** `card` and `wash` looks: a new key draws the content again (its entry animation replays). */
  contentKey?: string | number;
}

const props = withDefaults(defineProps<AlertProps>(), {
  look: 'tint',
  primaryAction: undefined,
  secondaryAction: undefined,
  live: undefined,
  leftIcon: undefined,
  description: undefined,
  linkButton: undefined,
  dismissIcon: undefined,
  busy: undefined,
  open: undefined,
  clampBody: undefined,
});

const slots = defineSlots<{
  /** Body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
  /** Leading icon override. */
  icon?(): unknown;
  /** Slot after the text: `tint` (content composition) and `bar`. */
  action?(): unknown;
  /** `bar` look: replaces the status icon. */
  swapLeftIcon?(): unknown;
  /** `bar` look: replaces `descriptionText`. */
  descriptionText?(): unknown;
  /** `bar` look: replaces `actionLabel`. */
  actionLabel?(): unknown;
  /** `card` and `wash` looks: pill actions (FlatButtons). */
  actions?(): unknown;
  /** `card` and `wash` looks: a small line under the body (a countdown, "Stays until you close it"). */
  meta?(): unknown;
  /** `card` and `wash` looks: more content at the end of the text column (e.g. a visually hidden note). */
  extra?(): unknown;
  /** Expandable: content of the region that opens (actions follow it). */
  details?(): unknown;
  /** `card` and `wash` looks: something after the title text (a tag). */
  titleAddon?(): unknown;
  /** `card` and `wash` looks: drawn inside the ×, under its glyph (e.g. a countdown ring). */
  dismissAdornment?(): unknown;
  /** `card` and `wash` looks: first child of the card (e.g. a wipe behind the content). */
  before?(): unknown;
  /** `card` and `wash` looks: last child of the card (e.g. a bar along the bottom edge). */
  after?(): unknown;
}>();
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

/** `dismiss`: the × was pressed (`tint` shows the × only with a `@dismiss` listener). `action`: the `bar` link
 *  button was pressed. `toggle`: the expandable chevron or header was pressed, with the open state asked for. */
const emit = defineEmits<{
  (e: 'dismiss'): void;
  (e: 'action', event: MouseEvent): void;
  (e: 'toggle', open: boolean): void;
}>();
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];
const onDismiss = () => emit('dismiss');

const BAR_INTENT: Record<AlertIntent, BannerIntent> = {
  info: 'information',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'feature',
  insight: 'insight',
};
const TINT_INTENT: Record<AlertIntent, PremiumBannerIntent> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'update',
  insight: 'info',
};
const CARD_STATUS: Record<AlertIntent, AlertCardStatus> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'info',
  insight: 'info',
};

/** Drops the keys whose value is undefined, so each look keeps its own defaults. */
function defined(o: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k in o) if (o[k] !== undefined) out[k] = o[k];
  return out;
}

// Read on each render: whether a listener is there is not reactive.
const barProps = () =>
  defined({
    intent: props.intent ? BAR_INTENT[props.intent] : undefined,
    appearance: props.appearance as BannerAppearance | undefined,
    shape: props.shape as BannerShape | undefined,
    title: props.title,
    leftIcon: props.leftIcon,
    description: props.description,
    descriptionText: props.descriptionText,
    linkButton: props.linkButton,
    actionLabel: props.actionLabel,
    onAction: listens('onAction') ? (e: MouseEvent) => emit('action', e) : undefined,
    dismissIcon: props.dismissIcon,
    onDismiss: listens('onDismiss') ? onDismiss : undefined,
    dismissAriaLabel: props.dismissAriaLabel,
    intentLabel: props.intentLabel,
    role: props.role,
  });
const tintProps = () => ({
  ...defined({
    intent: props.intent ? TINT_INTENT[props.intent] : undefined,
    appearance: props.appearance as PremiumBannerAppearance | undefined,
    composition: props.composition,
    shape: props.shape as PremiumBannerShape | undefined,
    title: props.title,
    primaryAction: props.primaryAction,
    secondaryAction: props.secondaryAction,
    live: props.live,
    role: props.role,
  }),
  // The tint look shows its × only when a dismiss listener is there.
  onDismiss: listens('onDismiss') ? onDismiss : undefined,
});
const cardProps = computed(() =>
  defined({
    look: props.look,
    status: CARD_STATUS[props.intent ?? 'info'],
    title: props.title,
    clampBody: props.clampBody,
    actionsPlacement: props.actionsPlacement,
    busy: props.busy,
    showDismiss: props.dismissIcon ?? true,
    onDismiss,
    dismissAriaLabel: props.dismissAriaLabel,
    dismissClassName: props.dismissClassName,
    expandable: props.expandable,
    open: props.open,
    onToggle: () => emit('toggle', !props.open),
    showDetailsLabel: props.showDetailsLabel,
    hideDetailsLabel: props.hideDetailsLabel,
    contentKey: props.contentKey,
    role: props.role,
  }),
);
const insightProps = computed(() =>
  defined({
    status: CARD_STATUS[props.intent ?? 'info'],
    title: props.title,
    showDismiss: props.dismissIcon ?? true,
    onDismiss,
    dismissAriaLabel: props.dismissAriaLabel,
    role: props.role,
  }),
);
</script>

<!-- One alert for every inline message: the tinted inline alert (default), the page banner bar, the raised alert
     card and its tinted wash, and the insight card. Banner and PremiumBanner are kept as deprecated wrappers. -->
<template>
  <AlertBar v-if="look === 'bar'" v-bind="barProps()">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertBar>
  <AlertCard v-else-if="look === 'card' || look === 'wash'" v-bind="cardProps as any">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertCard>
  <AlertInsight v-else-if="look === 'insight'" v-bind="insightProps as any">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertInsight>
  <AlertTint v-else v-bind="tintProps()">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertTint>
</template>
