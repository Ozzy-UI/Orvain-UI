<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue';
import { slotText } from '../../internal/slotContent';
import { clsx } from 'clsx';
import { iconCheck, iconChevronDown } from '@orvain/icons';
import { formatCount, enCommon, enGeneralFlatButton, type ChartPaint } from '@orvain/utils';
import { useCopyDone } from '../../internal/useCopyDone';
import { useMessages } from '../../internal/useMessages';
import IconBase from '../Icon/IconBase.vue';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import FlatButtonRaised, { type FlatButtonRaisedIntent, type FlatButtonRaisedSize } from './FlatButtonRaised.vue';

/**
 * `soft` is the quiet neutral look: a grey fill with primary text. `quiet` is a text button with no chrome (muted text, a
 * wash on hover; add `bare` to drop the padding). `white` is a white face with ink text and a hairline. All three ignore `intent`.
 */
export type FlatButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'soft' | 'quiet' | 'white';
/** `ink` (primary only) is the black button of a light page: the inverse surface as fill with inverted text, so it turns white in dark mode. Other variants of `ink` look like `neutral`. */
export type FlatButtonIntent = 'brand' | 'neutral' | 'ink' | 'success' | 'warning' | 'error' | 'inverse' | 'inverseOnDark';
/**
 * `default`: the button's own face. `raised`: secondary and tertiary buttons get a white face and a light border, for use on a
 * tinted surface. `ink`: secondary and tertiary buttons for the agent blocks' ink header or band (dark in both themes): muted ink
 * text, a light wash on hover and the ink ring, whatever the intent.
 */
export type FlatButtonSurface = 'default' | 'raised' | 'ink';
/**
 * `flat` (default): the flat face. `raised`: the skeuomorphic face (was SkeuomorphicButton): a solid fill with a top
 * highlight and soft drops, flat on press. Primary and secondary only, intents neutral, brand, success, warning, error and
 * inverseOnDark. Without a `size` it follows the viewport (32 / 40 / 48px at the Figma breakpoints).
 */
export type FlatButtonDepth = 'flat' | 'raised';
/** Pixel box of a round icon-only button (`roundSize`): 26, 28 or 30, the agent blocks' round controls between the named steps. */
export type FlatButtonRoundSize = 26 | 28 | 30;
export type FlatButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/** Figma defines only `lg` (60px; Tertiary 52px; icon-only 60 / 42px). Other sizes are opt-in (24 / 28 `3xs` / 32 / 36 `xsm` / 40 / `44` / 48 / 72). `44` is the touch-target step. */
export type FlatButtonSize = '2xs' | '3xs' | 'xs' | 'xsm' | 'sm' | '44' | 'md' | 'lg' | 'xl';

/** `inline` (default): icon and label side by side. `stacked`: the label sits under a round icon face, inside the button (quick actions). */
export type FlatButtonLayout = 'inline' | 'stacked';

/** Colour of the `count` / `dot` mark: `error` red (default, Badge's unread look), `brand`, `neutral` (dark grey) or a chart paint such as `var(--brand-lime)`. */
export type FlatButtonBadgeTone = 'error' | 'brand' | 'neutral' | ChartPaint;

export interface FlatButtonProps {
    label?: string;
    variant?: FlatButtonVariant;
    intent?: FlatButtonIntent;
    pill?: boolean;
    /** `raised` paints a secondary or tertiary button with the surface colour and a light border, so it reads as clickable on a tinted block. Hover darkens the white. `ink` draws a secondary or tertiary button for a dark ink surface (the agent blocks' header). Both are ignored for other variants. */
    surface?: FlatButtonSurface;
    /** `raised` draws the skeuomorphic face (primary and secondary; see `FlatButtonDepth`). It honours label, icons, `iconOnly` + the `swapSoloIcon` slot, `pill`, `size` (2xs to xl), `disabled`, `state`, `href` and `translucent`; the flat-only options are ignored. */
    depth?: FlatButtonDepth;
    /** With `depth="raised"`: the translucent white face with no ring, for a button on a photo (pair with `intent="inverseOnDark"`). */
    translucent?: boolean;
    /**
     * Renders only the icon; the label becomes the accessible name (an explicit `aria-label` wins).
     * @deprecated Use `IconButton` with the same priority as `look` and the same `size` name (`<IconButton look="tertiary" intent="neutral" size="xs" aria-label="…">`):
     * it draws this exact button. `roundSize` is `size={26 | 28 | 30}` with `shape="round"`, `pill` is `shape="round"`. Still works; a
     * button that turns into a labelled one (a copy button that says "Copied") can keep using it.
     */
    iconOnly?: boolean;
    /**
     * With `iconOnly`: a round icon button with this pixel box (26, 28 or 30), in place of the `size` box. The glyph keeps its
     * own size (pass a 14 or 16px icon), the stroke is 1px. For the round controls the agent blocks draw between the named steps.
     */
    roundSize?: FlatButtonRoundSize;
    loading?: boolean;
    disabled?: boolean;
    state?: FlatButtonState;
    /** Geometry scale. Defaults to `lg`, the Figma size. */
    size?: FlatButtonSize;
    leftIcon?: boolean;
    rightIcon?: boolean;
    type?: 'button' | 'submit' | 'reset';
    /** Renders the button as a link (`<a href>`) for actions that navigate. */
    href?: string;
    /**
     * `stacked`: the icon (`swapSoloIcon`) sits on a round face and the label is
     * shown under it inside the button, so the visible word is the accessible name.
     */
    layout?: FlatButtonLayout;
    /**
     * Unread count shown as a badge on the corner (0 hides it). The accessible
     * name gets ", N new" unless `aria-label` is given.
     */
    count?: number;
    /** Highest number the count badge shows; above it reads "<countMax>+" (default 99). */
    countMax?: number;
    /** A dot on the corner with no number (the accessible name gets ", new" unless `aria-label` is given). */
    dot?: boolean;
    /** Colour of the `count` / `dot` mark (default `error`). The count's number stays white, so pick a dark enough paint for a count. */
    badgeTone?: FlatButtonBadgeTone;
    /** `primary` only: fills the button with a style's own colour (a chart paint such as `var(--brand-lime)`) instead of its intent. The label is a dark grey in light and dark mode, so it suits a light paint; set `paintText` for a dark one. */
    paint?: ChartPaint;
    /** With `paint`: the label colour (any CSS colour, e.g. `#ffffff` on a dark paint). Default a dark grey that stays dark in dark mode. */
    paintText?: string;
    /** Makes the button a toggle: sets `aria-pressed` and draws the selected look (secondary and tertiary). */
    pressed?: boolean;
    /**
     * A brief confirmation state: the label swaps to `doneLabel` (e.g. "Copied"), the left icon to a tick and the button
     * takes the success tone. The button keeps the width of the wider label. Hold it for a moment, then turn it off.
     */
    done?: boolean;
    /** The label shown while `done`. Without it the label stays and only the tone and tick change. */
    doneLabel?: string;
    /** With `doneLabel`: `false` lets the button take the width of the label showing, so it grows and shrinks as the label swaps. Default `true` holds the wider one. */
    holdWidth?: boolean;
    /**
     * The disabled look on a button that stays focusable: sets `aria-disabled` instead of `disabled`, keeps it in the Tab
     * order and swallows the click. Use it when a tooltip or a screen reader should still reach it (Apply, Clear, Save).
     */
    softDisabled?: boolean;
    /** `quiet` only: no padding, no wash on hover; a plain word that changes colour. */
    bare?: boolean;
    /** The children are your own layout (a chart column, a legend key), not a text label: the label wrapper adds no box, so they are not clipped or cut with "…". Pair with `leftIcon=false` and `rightIcon=false`. */
    customContent?: boolean;
    /** Any variant: a dashed hairline and no fill, the look of an "add" pill. `row` is the dashed add row: it fills
     *  the width, starts its icon and label at the left and takes the soft grey wash on hover ("Add event on …"). */
    dashed?: boolean | 'row';
    /** A tinted chip on an inverse band: a translucent fill of the text colour (use with `secondary` + `inverse`). */
    chip?: boolean;
    /** Tighter side padding (12px), for a pill that sits in a row of fields, or a squared button in a narrow grid cell. */
    compact?: boolean;
    /** With `chevron`: points up at rest and down while `expanded` (a panel that opens upward). */
    chevronUp?: boolean;
    /** `primary` only: the right icon sits in a round well at the end of the button (4px from the edge), drawn in the label colour with the
     *  glyph in the face colour. For a hero button with an arrow. With `iconMotion="nudge"` the glyph moves, the well stays. */
    iconWell?: boolean;
    /** `white` only: a resting shadow under the face, so the button lifts off a coloured or photographic band. Hover and press change colour only. */
    elevated?: boolean;
    /** `quiet` only: takes the type size, weight and colour of the text around it, so a value or a link reads as part of its row. The colour goes to primary on hover. */
    inherit?: boolean;
    /** How the right icon behaves: `reveal` fades it in on hover and focus (a pencil on an editable value), `nudge` slides it 2px right on hover (an arrow on a link). */
    iconMotion?: 'reveal' | 'nudge';
    /** Trailing chevron that turns over while `expanded` (select triggers, disclosures). It replaces the right icon. */
    chevron?: boolean;
    /** Sets `aria-expanded` (the popup or panel the button opens is showing) and turns the `chevron`. */
    expanded?: boolean;
    /** A leading ring that fills with a value from 0 to 100 (undo countdowns, uploads). It replaces the left icon. The label stays the name. */
    progress?: number;
    /** With `progress`: ms the ring takes to follow a change (default 300). Set it to the countdown for a smooth sweep. */
    progressDuration?: number;
    /** With `progress`: colour of the ring (default the text colour). */
    progressTone?: 'default' | 'ink' | 'success' | 'error' | 'paused';
    /** With `progress`: a mark in the middle of the ring. `stop` draws a square (a cancel button); `check` fills the ring green with a tick (finished). */
    progressMark?: 'stop' | 'check';
    /**
     * Makes it a copy button: a click puts this text on the clipboard (a function is read at click time) and the button
     * shows `done` for the one copy time (1.6s): the icon turns into a tick (the left one, else the right one, else the
     * icon-only glyph) and the label swaps to `doneLabel` when given. "Copied" is announced politely. `@click` still runs.
     */
    copy?: string | (() => string) | undefined;
    /** With `copy` and no `doneLabel`: the words announced after copying. A function gets the copied text. Default "Copied". */
    copiedLabel?: string | ((value: string) => string) | undefined;
    /** With `copy`: `false` leaves the announcement to the caller (a block that says more). Default `true`. */
    copyAnnounce?: boolean | undefined;
}

const props = withDefaults(defineProps<FlatButtonProps>(), {
    variant: 'primary',
    intent: 'brand',
    pill: false,
    surface: 'default',
    depth: 'flat',
    translucent: false,
    iconOnly: false,
    roundSize: undefined,
    loading: false,
    disabled: false,
    state: 'default',
    size: undefined,
    leftIcon: true,
    rightIcon: true,
    type: 'button',
    layout: 'inline',
    count: undefined,
    countMax: 99,
    dot: false,
    badgeTone: 'error',
    paint: undefined,
    paintText: undefined,
    pressed: undefined,
    done: false,
    doneLabel: undefined,
    holdWidth: true,
    softDisabled: false,
    bare: false,
    customContent: false,
    dashed: false,
    inherit: false,
    elevated: false,
    chip: false,
    compact: false,
    chevronUp: false,
    iconWell: false,
    iconMotion: undefined,
    chevron: false,
    expanded: undefined,
    progress: undefined,
    progressDuration: undefined,
    progressTone: 'default',
    progressMark: undefined,
    copy: undefined,
    copiedLabel: undefined,
    copyAnnounce: true,
});

const emit = defineEmits<{
    /** With `copy`: after the text went to the clipboard. */
    copied: [value: string];
}>();

const tc = useMessages(enCommon);
const copied = useCopyDone();
const isCopy = computed(() => props.copy !== undefined);
const shownDone = computed(() => props.done || copied.done.value);
const copyNote = computed(() => {
    if (!copied.done.value || !props.copyAnnounce) return '';
    const l = props.copiedLabel;
    return typeof l === 'function' ? l(copied.value.value) : (l ?? tc('common.copied'));
});

const RAISED_SIZES = new Set<string | undefined>(['2xs', 'xs', 'sm', 'md', 'lg', 'xl']);
const raised = computed(() => props.depth === 'raised' && (props.variant === 'primary' || props.variant === 'secondary'));
const raisedVariant = computed(() => (props.variant === 'secondary' ? 'secondary' : 'primary'));
const raisedIntent = computed<FlatButtonRaisedIntent>(() =>
    (['neutral', 'brand', 'success', 'warning', 'error', 'inverseOnDark'] as string[]).includes(props.intent) ? (props.intent as FlatButtonRaisedIntent) : 'neutral',
);
const raisedSize = computed(() => (RAISED_SIZES.has(props.size) ? (props.size as FlatButtonRaisedSize) : undefined));

const stateClassMap: Record<Exclude<FlatButtonState, 'default'>, string> = {
    hover: styles.stateHover ?? '',
    focused: styles.stateFocused ?? '',
    pressed: styles.statePressed ?? '',
};

defineSlots<{
    default?(): unknown;
    swapLeftIcon?(): unknown;
    swapRightIcon?(): unknown;
    swapSoloIcon?(): unknown;
    /** Leading avatar (an `<img>`, an `<Avatar>` or initials), sized to the button; the left padding tightens to 6px. Replaces the left icon. */
    avatar?(): unknown;
    /** Content after the label and before the chevron: a keycap, a count, a rolling percentage. Muted and tabular. */
    trailing?(): unknown;
}>();

const slots = useSlots();
const attrs = useAttrs();

const stacked = computed(() => props.layout === 'stacked');
/* CSS colour of a chart paint (its dot shade), kept here so a plain button
   does not pull the chart helpers. */
const paintColor = (paint: ChartPaint) => (paint.startsWith('var(') ? paint : `var(--orvain-chart-dot-${paint})`);
const BADGE_TONE: Record<string, string> = {
    brand: 'var(--orvain-color-brand-surface-base)',
    neutral: 'var(--orvain-color-surface-strong)',
};
/* Inline fill of the mark; none for the default red. */
const badgeFill = computed(() =>
    props.badgeTone === 'error'
        ? undefined
        : props.badgeTone === 'neutral'
          ? { backgroundColor: BADGE_TONE.neutral, color: 'var(--orvain-color-content-inverted)' }
          : { backgroundColor: BADGE_TONE[props.badgeTone] ?? paintColor(props.badgeTone as ChartPaint) },
);
const t = useMessages(enGeneralFlatButton);
const countText = computed(() => formatCount(props.count, props.countMax));
/* ", 3 new" / ", new" read after the name; an explicit aria-label replaces it. */
const newSuffix = computed(() =>
    countText.value != null
      ? t('general.flatButton.newCount', { count: Math.floor(props.count!) })
      : props.dot
        ? t('general.flatButton.new')
        : '',
);
const showSrSuffix = computed(
    () => !!newSuffix.value && attrs['aria-label'] == null && !(props.iconOnly && !stacked.value),
);

/* Icon-only buttons have no visible text: the label (or the default slot's text) becomes the accessible name.
   A native `aria-label` needs no handling here: it falls through to the root and wins over this binding. */
const accessibleName = computed(() => {
    if (!props.iconOnly || stacked.value) return undefined;
    const slotText = slots.default?.()
        .map((vnode) => (typeof vnode.children === 'string' ? vnode.children : ''))
        .join('')
        .trim();
    const name = slotText || props.label;
    return name ? `${name}${newSuffix.value}` : name;
});

/* Plain label text (the `label` prop or a text-only default slot). */
function labelText(): string | undefined {
    const nodes = slots.default?.();
    if (!nodes) return props.label || undefined;
    return slotText(nodes)?.trim() || undefined;
}

/* The full label becomes the tooltip only while it is cut with "…"; a label that fits gets none, since it would only repeat itself. */
function titleWhenCut(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    const text = labelText();
    if (text && el.scrollWidth > el.clientWidth) el.title = text;
    else el.removeAttribute('title');
}

const hasAvatar = computed(() => !!slots.avatar && !props.iconOnly && !stacked.value);
const hasRing = computed(() => props.progress !== undefined && !props.iconOnly && !stacked.value);
const hasDoneLabel = computed(() => shownDone.value && props.doneLabel !== undefined);
const showLeftIcon = computed(() => !hasAvatar.value && !hasRing.value && (props.leftIcon || !!slots.swapLeftIcon));
const showRightIcon = computed(() => props.chevron || props.rightIcon || !!slots.swapRightIcon);
const inert = computed(() => props.loading || props.softDisabled);
const round = computed(() => props.roundSize !== undefined && props.iconOnly && !stacked.value);
const ringStyle = computed(() => ({
    strokeDashoffset: 100 - Math.min(100, Math.max(0, props.progress ?? 0)),
    ...(props.progressDuration !== undefined ? { '--btn-ring-duration': `${props.progressDuration}ms` } : null),
}));

/* `loading` and `softDisabled` must not use native `disabled` (it would drop keyboard focus): swallow clicks instead. */
function onClick(e: MouseEvent) {
    if (inert.value) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
    }
    if (props.copy !== undefined) {
        const value = typeof props.copy === 'function' ? props.copy() : props.copy;
        copied.copy(value);
        emit('copied', value);
    }
}

const classes = computed(() =>
    clsx(
        styles.button,
        styles[`variant${props.variant.charAt(0).toUpperCase()}${props.variant.slice(1)}` as keyof typeof styles],
        styles[`intent${props.intent.charAt(0).toUpperCase()}${props.intent.slice(1)}` as keyof typeof styles],
        props.intent === 'ink' && styles.intentNeutral,
        props.pill && styles.pill,
        props.surface === 'raised' && props.variant !== 'primary' && styles.surfaceRaised,
        props.surface === 'ink' && (props.variant === 'secondary' || props.variant === 'tertiary') && styles.surfaceInk,
        round.value && styles.round,
        (props.iconOnly || stacked.value) && styles.iconOnly,
        stacked.value && styles.stacked,
        (countText.value != null || props.dot) && styles.hasBadge,
        props.pressed !== undefined && styles.pressed,
        props.bare && styles.bare,
        props.customContent && styles.customContent,
        props.dashed && styles.dashed,
        props.dashed === 'row' && styles.dashedRow,
        props.inherit && styles.inherit,
        props.chip && styles.chip,
        props.compact && styles.compact,
        props.chevronUp && styles.chevronUp,
        props.iconWell && props.variant === 'primary' && styles.iconWell,
        props.elevated && props.variant === 'white' && styles.elevated,
        props.iconMotion === 'reveal' && styles.iconReveal,
        props.iconMotion === 'nudge' && styles.iconNudge,
        shownDone.value && styles.done,
        hasAvatar.value && styles.hasAvatar,
        props.softDisabled && !props.disabled && clsx(styles.disabled, styles.softDisabled),
        props.paint && props.variant === 'primary' && styles.painted,
        props.loading && styles.loading,
        props.disabled && styles.disabled,
        props.state !== 'default' && stateClassMap[props.state as Exclude<FlatButtonState, 'default'>],
    ),
);
</script>

<!-- A navigating button is a link; it keeps the button's look and states. -->
<template>
    <FlatButtonRaised
        v-if="raised"
        :variant="raisedVariant"
        :intent="raisedIntent"
        :label="label"
        :pill="pill"
        :left-icon="leftIcon"
        :right-icon="rightIcon"
        :only-icon="iconOnly"
        :disabled="disabled"
        :state="state"
        :size="raisedSize"
        :translucent="translucent"
        :href="href ?? undefined"
        :type="type"
    >
        <template v-if="slots.default" #default><slot /></template>
        <template v-if="slots.swapLeftIcon" #swapLeftIcon><slot name="swapLeftIcon" /></template>
        <template v-if="slots.swapRightIcon" #swapRightIcon><slot name="swapRightIcon" /></template>
        <template v-if="slots.swapSoloIcon" #swapSoloIcon><slot name="swapSoloIcon" /></template>
    </FlatButtonRaised>
    <component
        :is="href != null ? 'a' : 'button'"
        v-else
        :class="classes"
        :style="paint && variant === 'primary' ? { '--btn-paint': paintColor(paint), ...(paintText ? { '--btn-paint-text': paintText } : null) } : undefined"
        :href="href != null && !disabled ? href : undefined"
        :type="href != null ? undefined : type"
        :disabled="href != null ? undefined : disabled || undefined"
        :data-size="size ?? 'lg'"
        :data-round="round ? roundSize : undefined"
        :aria-busy="loading || undefined"
        :aria-disabled="inert || undefined"
        :aria-expanded="expanded"
        :aria-label="accessibleName"
        :aria-pressed="pressed"
        @click="onClick"
    >
        <span v-if="loading" :class="styles.spinner" aria-hidden="true">
            <SpinnerInline type="ring" :size="20" aria-hidden="true" />
        </span>

        <!-- Figma Icons/arrow-down / arrow-left / arrow-right: 12-unit viewBox, 0.8 stroke,
             rounded tip; sized by the icon slot (--btn-icon-size, 28px at the Figma size). -->
        <span :class="styles.content">
            <template v-if="stacked">
                <span :class="styles.face">
                    <span :class="styles.iconSlot" aria-hidden="true">
                        <slot name="swapSoloIcon">
                            <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M3.5 5l2.146 2.146a.5.5 0 0 0 .708 0L8.5 5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </slot>
                    </span>
                    <span v-if="countText != null" :class="styles.countBadge" :style="badgeFill" :data-count="countText" aria-hidden="true" />
                    <span v-else-if="dot" :class="styles.dotBadge" :style="badgeFill" aria-hidden="true" />
                </span>
                <span :class="styles.stackedLabel" @pointerenter="titleWhenCut"><slot>{{ label }}</slot><span v-if="showSrSuffix" :class="styles.srOnly">{{ newSuffix }}</span></span>
            </template>
            <span v-else-if="iconOnly" :class="styles.iconSlot" aria-hidden="true">
                <IconBase v-if="isCopy && shownDone" :icon="iconCheck" :size="16" :stroke-width="2" />
                <slot v-else name="swapSoloIcon">
                    <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path d="M3.5 5l2.146 2.146a.5.5 0 0 0 .708 0L8.5 5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </slot>
            </span>
            <template v-else>
                <span v-if="hasAvatar" :class="styles.avatarSlot" aria-hidden="true"><slot name="avatar" /></span>
                <span v-if="hasRing" :class="styles.iconSlot" aria-hidden="true">
                    <svg
                        :class="[
                            styles.ring,
                            progressTone === 'ink' && styles.ringInk,
                            progressTone === 'success' && styles.ringSuccess,
                            progressTone === 'error' && styles.ringError,
                            progressTone === 'paused' && styles.ringPaused,
                            progressMark === 'check' && styles.ringDone,
                        ]"
                        viewBox="0 0 20 20"
                    >
                        <circle :class="styles.ringTrack" cx="10" cy="10" r="8" />
                        <circle :class="styles.ringArc" cx="10" cy="10" r="8" pathLength="100" :style="ringStyle" />
                        <rect v-if="progressMark === 'stop'" :class="styles.ringMark" x="7" y="7" width="6" height="6" rx="1.5" />
                        <path v-if="progressMark === 'check'" :class="styles.ringTick" d="M6.6 10.2l2.3 2.3 4.5-4.9" transform="rotate(90 10 10)" />
                    </svg>
                </span>
                <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
                    <IconBase v-if="shownDone" :icon="iconCheck" :size="16" :stroke-width="2" />
                    <slot v-else name="swapLeftIcon">
                        <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M7 3.5L4.854 5.646a.5.5 0 0 0 0 .708L7 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </slot>
                </span>
                <span v-if="doneLabel !== undefined" :class="[styles.label, styles.labelHold, !holdWidth && styles.labelFit]" aria-live="polite">
                    <span :class="hasDoneLabel ? styles.labelHidden : undefined" :aria-hidden="hasDoneLabel || undefined"><slot>{{ label }}</slot></span>
                    <span :class="hasDoneLabel ? undefined : styles.labelHidden" :aria-hidden="!hasDoneLabel || undefined">{{ doneLabel }}</span>
                    <span v-if="showSrSuffix" :class="styles.srOnly">{{ newSuffix }}</span>
                </span>
                <span v-else :class="styles.label" @pointerenter="titleWhenCut"><slot>{{ label }}</slot><span v-if="showSrSuffix" :class="styles.srOnly">{{ newSuffix }}</span></span>
                <span v-if="slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
                <span v-if="showRightIcon" :class="styles.iconSlot" aria-hidden="true">
                    <IconBase v-if="chevron" :class="styles.chevron" :icon="iconChevronDown" :size="16" :stroke-width="1.5" />
                    <IconBase v-else-if="isCopy && shownDone && !showLeftIcon" :icon="iconCheck" :size="16" :stroke-width="2" />
                    <slot v-else name="swapRightIcon">
                        <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M5 3.5l2.146 2.146a.5.5 0 0 1 0 .708L5 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </slot>
                </span>
            </template>
        </span>
        <template v-if="!stacked">
            <span v-if="countText != null" :class="styles.countBadge" :style="badgeFill" :data-count="countText" aria-hidden="true" />
            <span v-else-if="dot" :class="styles.dotBadge" :style="badgeFill" aria-hidden="true" />
        </template>
        <VisuallyHidden v-if="isCopy && copyAnnounce && doneLabel === undefined" role="status">{{ copyNote }}</VisuallyHidden>
    </component>
</template>
