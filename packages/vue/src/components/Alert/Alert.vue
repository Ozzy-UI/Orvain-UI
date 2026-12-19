<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import AlertBar from './AlertBar.vue';
import type { BannerAppearance, BannerIntent } from './AlertBar.vue';
import AlertCard from './AlertCard.vue';
import type { AlertActionsPlacement, AlertCardStatus, AlertExpandable } from './AlertCard.vue';

/**
 * One Alert, one anatomy: a status square, the title and body, pill actions and a round ×.
 * `wash` (default): the soft alert, the lightest grey, flat; it sits in the page or a card.
 * `card`: the raised alert, white with the one soft shadow; it floats over content (toasts use it).
 * `bar`: the full-width page banner, one line with icon, title, description, link and ×.
 * A one-line alert is `wash` or `card` with `actionsPlacement="inline"` and no body.
 */
export type AlertLook = 'wash' | 'card' | 'bar';
/** The status. `update` is the feature / what's-new intent; `insight` the one-sentence AI insight (bar). */
export type AlertIntent = 'info' | 'success' | 'warning' | 'error' | 'update' | 'insight';
/** `bar` look: `soft` (default, the lightest grey) or `solid` (filled with the status colour, for loud page-wide news). */
export type AlertAppearance = 'soft' | 'solid';
export type { AlertActionsPlacement, AlertExpandable };

export interface AlertProps {
  /** Which alert to draw. Default `wash`. */
  look?: AlertLook;
  /** Status. Default `info` (`wash`, `card`), `error` (`bar`). */
  intent?: AlertIntent;
  /** `bar` look: `soft` (default) or `solid`. */
  appearance?: AlertAppearance;
  /** Title line. */
  title?: string;
  /** Makes the alert a live region: `alert` for error and warning, `status` otherwise. Static by default. */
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
  /** Show the ×. Default: with `wash` and `card`, only when there is a `@dismiss` listener; `bar` always. */
  dismissIcon?: boolean;
  /** Accessible name of the ×. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /** `bar` look: visually hidden prefix read before the title. */
  intentLabel?: string;
  /** Live-region role (wins over `live`). */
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
  /** `card` and `wash` looks: extra attributes on the × (a block's data hook). */
  dismissAttrs?: Record<string, unknown>;
  /** `card` and `wash` looks: a new key draws the content again (its entry animation replays). */
  contentKey?: string | number;
}

const props = withDefaults(defineProps<AlertProps>(), {
  look: 'wash',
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
  /** Leading icon override: the glyph inside the status square (`wash`, `card`), e.g. the AI star for an insight. */
  icon?(): unknown;
  /** `bar` look: a slot after the text. */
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

/** `dismiss`: the × was pressed (`wash` and `card` show the × only with a `@dismiss` listener, unless `dismissIcon` is set). `toggle`: the expandable chevron or header was pressed, with the open state asked for. */
const emit = defineEmits<{
  (e: 'dismiss'): void;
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
const CARD_STATUS: Record<AlertIntent, AlertCardStatus> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'update',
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
    title: props.title,
    leftIcon: props.leftIcon,
    description: props.description,
    descriptionText: props.descriptionText,
    linkButton: props.linkButton,
    actionLabel: props.actionLabel,
    dismissIcon: props.dismissIcon,
    onDismiss: listens('onDismiss') ? onDismiss : undefined,
    dismissAriaLabel: props.dismissAriaLabel,
    intentLabel: props.intentLabel,
    role: role(),
  });
const role = () => props.role ?? (props.live ? (props.intent === 'error' || props.intent === 'warning' ? 'alert' : 'status') : undefined);
const cardProps = () =>
  defined({
    look: props.look,
    status: CARD_STATUS[props.intent ?? 'info'],
    title: props.title,
    clampBody: props.clampBody,
    actionsPlacement: props.actionsPlacement,
    busy: props.busy,
    showDismiss: props.dismissIcon ?? listens('onDismiss'),
    onDismiss,
    dismissAriaLabel: props.dismissAriaLabel,
    dismissClassName: props.dismissClassName,
    dismissAttrs: props.dismissAttrs,
    expandable: props.expandable,
    open: props.open,
    onToggle: () => emit('toggle', !props.open),
    showDetailsLabel: props.showDetailsLabel,
    hideDetailsLabel: props.hideDetailsLabel,
    contentKey: props.contentKey,
    role: role(),
  });
</script>

<!-- One alert for every message: the soft alert (default) that sits in the page, the raised alert that floats
     over content (and draws every toast card), and the page banner bar. -->
<template>
  <AlertBar v-if="look === 'bar'" v-bind="barProps()">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertBar>
  <AlertCard v-else v-bind="cardProps() as any">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </AlertCard>
</template>
