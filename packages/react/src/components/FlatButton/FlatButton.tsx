import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { iconCheck, iconChevronDown } from '@orvain/icons';
import { formatCount, enCommon, enGeneralFlatButton, type ChartPaint } from '@orvain/utils';
import { useCopyDone } from '../../internal/useCopyDone';
import { useMessages } from '../../internal/useMessages';
import { IconBase } from '../Icon/IconBase';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import { FlatButtonRaised, type FlatButtonRaisedIntent, type FlatButtonRaisedSize } from './FlatButtonRaised';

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
/** Colour of the `progress` ring: the button's own text colour (`default`), `ink` (primary text), `success` green, `error` red or `paused` muted. */
export type FlatButtonProgressTone = 'default' | 'ink' | 'success' | 'error' | 'paused';

export type FlatButtonBadgeTone = 'error' | 'brand' | 'neutral' | ChartPaint;

const BADGE_TONE: Record<string, string> = {
  brand: 'var(--orvain-color-brand-surface-base)',
  neutral: 'var(--orvain-color-surface-strong)',
};

/** CSS colour of a chart paint (its dot shade), kept here so a plain button
 *  does not pull the chart helpers. */
const paintColor = (paint: ChartPaint) => (paint.startsWith('var(') ? paint : `var(--orvain-chart-dot-${paint})`);

/** Inline fill of the mark; none for the default red. */
function badgeFill(tone: FlatButtonBadgeTone) {
  if (tone === 'error') return undefined;
  /* The neutral fill flips with the theme (dark ink, light grey in dark mode), so its number flips the other way. */
  if (tone === 'neutral') return { backgroundColor: BADGE_TONE.neutral!, color: 'var(--orvain-color-content-inverted)' };
  return { backgroundColor: BADGE_TONE[tone] ?? paintColor(tone as ChartPaint) };
}

export interface FlatButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode;
  label?: string;
  variant?: FlatButtonVariant;
  intent?: FlatButtonIntent;
  pill?: boolean;
  /** `raised` paints a secondary or tertiary button with the surface colour and a light border, so it reads as clickable on a tinted block. Hover darkens the white. `ink` draws a secondary or tertiary button for a dark ink surface (the agent blocks' header). Both are ignored for other variants. */
  surface?: FlatButtonSurface;
  /** `raised` draws the skeuomorphic face (primary and secondary; see `FlatButtonDepth`). It honours label, icons, `iconOnly` + `swapSoloIcon`, `pill`, `size` (2xs to xl), `disabled`, `state`, `href` and `translucent`; the flat-only options are ignored. */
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
  state?: FlatButtonState;
  /** Geometry scale. Defaults to `lg`, the Figma size. */
  size?: FlatButtonSize;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  swapSoloIcon?: ReactNode | null;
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
  /**
   * The children are your own layout (a chart column, a legend key), not a text label: the label wrapper adds no box, so
   * they are not clipped, cut with "…" or squeezed to nothing. Pair it with `leftIcon={false}` and `rightIcon={false}`.
   */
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
  /** Leading avatar (an `<img>`, an `<Avatar>` or initials), sized to the button; the left padding tightens to 6px. Replaces the left icon. */
  avatar?: ReactNode;
  /** A leading ring that fills with a value from 0 to 100 (undo countdowns, uploads). It replaces the left icon. The label stays the name. */
  progress?: number;
  /** With `progress`: ms the ring takes to follow a change (default 300). Set it to the countdown for a smooth sweep. */
  progressDuration?: number;
  /** With `progress`: colour of the ring (default the text colour). */
  progressTone?: FlatButtonProgressTone;
  /** With `progress`: a mark in the middle of the ring. `stop` draws a square (a cancel button); `check` fills the ring green with a tick (finished). */
  progressMark?: 'stop' | 'check';
  /** Content after the label and before the chevron: a keycap, a count, a rolling percentage. Muted and tabular. */
  trailing?: ReactNode;
  /**
   * Makes it a copy button: a click puts this text on the clipboard (a function is read at click time) and the button
   * shows `done` for the one copy time (1.6s): the icon turns into a tick (the left one, else the right one, else the
   * icon-only glyph) and the label swaps to `doneLabel` when given. "Copied" is announced politely. `onClick` still runs.
   */
  copy?: string | (() => string) | undefined;
  /** With `copy` and no `doneLabel`: the words announced after copying. A function gets the copied text. Default "Copied". */
  copiedLabel?: string | ((value: string) => string) | undefined;
  /** With `copy`: `false` leaves the announcement to the caller (a block that says more). Default `true`. */
  copyAnnounce?: boolean | undefined;
  /** With `copy`: after the text went to the clipboard. */
  onCopied?: ((value: string) => void) | undefined;
}

const RAISED_SIZES = new Set<string | undefined>(['2xs', 'xs', 'sm', 'md', 'lg', 'xl']);

const stateClass: Record<Exclude<FlatButtonState, 'default'>, string> = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  pressed: styles.statePressed!,
};

const variantClass: Record<FlatButtonVariant, string> = {
  primary: styles.variantPrimary!,
  secondary: styles.variantSecondary!,
  tertiary: styles.variantTertiary!,
  soft: styles.variantSoft!,
  quiet: styles.variantQuiet!,
  white: styles.variantWhite!,
};

const intentClass: Record<FlatButtonIntent, string> = {
  brand: styles.intentBrand!,
  neutral: styles.intentNeutral!,
  ink: clsx(styles.intentNeutral!, styles.intentInk!),
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
  inverse: styles.intentInverse!,
  inverseOnDark: styles.intentInverseOnDark!,
};

/* Figma Icons/arrow-left / arrow-right / arrow-down: 12-unit viewBox, 0.8 stroke,
   rounded tip. Sized by the icon slot (--btn-icon-size, 28px at the Figma size). */
const chevron = (d: string) => (
  <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronLeftIcon = chevron('M7 3.5L4.854 5.646a.5.5 0 0 0 0 .708L7 8.5');
const ChevronRightIcon = chevron('M5 3.5l2.146 2.146a.5.5 0 0 1 0 .708L5 8.5');
const ChevronDownIcon = chevron('M3.5 5l2.146 2.146a.5.5 0 0 0 .708 0L8.5 5');

// The flat button (primary, secondary, tertiary × intent × size). `iconOnly` is
// the icon button (deprecated for app code: IconButton draws it, matched); `layout="stacked"` puts the label under a round icon face;
// `count` and `dot` add an unread badge; `pressed` makes it a toggle.
export const FlatButton = forwardRef<HTMLButtonElement, FlatButtonProps>(
  (
    {
      children,
      label,
      variant = 'primary',
      intent = 'brand',
      pill = false,
      surface = 'default',
      depth = 'flat',
      translucent = false,
      iconOnly = false,
      roundSize,
      loading = false,
      state = 'default',
      size: sizeProp,
      leftIcon = true,
      rightIcon = true,
      swapLeftIcon = null,
      swapRightIcon = null,
      swapSoloIcon = null,
      disabled,
      className,
      type = 'button',
      href,
      layout = 'inline',
      count,
      countMax = 99,
      dot = false,
      badgeTone = 'error',
      paint,
      paintText,
      pressed,
      done: doneProp = false,
      doneLabel,
      holdWidth = true,
      softDisabled = false,
      bare = false,
      customContent = false,
      dashed = false,
      inherit = false,
      elevated = false,
      chip = false,
      compact = false,
      chevronUp = false,
      iconWell = false,
      iconMotion,
      chevron = false,
      expanded,
      avatar,
      progress,
      progressDuration,
      progressTone = 'default',
      progressMark,
      trailing,
      copy,
      copiedLabel,
      copyAnnounce = true,
      onCopied,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralFlatButton);
    const copied = useCopyDone();
    const isCopy = copy !== undefined;
    const tc = useMessages(enCommon);
    const done = doneProp || copied.done;
    if (depth === 'raised' && (variant === 'primary' || variant === 'secondary')) {
      return (
        <FlatButtonRaised
          ref={ref as Ref<HTMLButtonElement | HTMLAnchorElement>}
          {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
          variant={variant}
          intent={intent as FlatButtonRaisedIntent}
          pill={pill}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          swapLeftIcon={swapLeftIcon}
          swapRightIcon={swapRightIcon}
          onlyIcon={iconOnly}
          swapSoloIcon={swapSoloIcon}
          disabled={disabled ?? false}
          state={state}
          size={RAISED_SIZES.has(sizeProp!) ? (sizeProp as FlatButtonRaisedSize) : undefined}
          translucent={translucent}
          className={className}
          style={style}
          type={type}
          {...(href !== undefined ? { href } : null)}
          {...(label !== undefined ? { label } : null)}
        >
          {children}
        </FlatButtonRaised>
      );
    }
    const size = sizeProp ?? 'lg';
    const { onClick, 'aria-label': ariaLabelProp, 'aria-disabled': ariaDisabledProp, 'aria-busy': ariaBusyProp, ...restProps } = rest;
    const labelContent = children ?? label;
    const name = typeof labelContent === 'string' ? labelContent : undefined;
    /* The full label becomes the tooltip only while it is cut with "…"; a label that fits gets none, since it would only repeat itself. */
    const titleWhenCut = (e: PointerEvent<HTMLSpanElement>) => {
      const el = e.currentTarget;
      if (name && el.scrollWidth > el.clientWidth) el.title = name;
      else el.removeAttribute('title');
    };
    const stacked = layout === 'stacked';
    const countText = formatCount(count, countMax);
    // ", 3 new" / ", new" read after the name (inside the label, so it joins the
    // word); an explicit aria-label replaces it.
    const newSuffix =
      countText != null
        ? t('general.flatButton.newCount', { count: Math.floor(count!) })
        : dot
          ? t('general.flatButton.new')
          : '';
    // The count / dot keep Badge's Number Only / Empty error pill look, drawn in
    // this stylesheet so a plain button does not load Badge. The number is CSS
    // content (data-count), so it is not visible text that the name must repeat;
    // the name carries ", N new" instead.
    const badge =
      countText != null ? (
        <span className={styles.countBadge} style={badgeFill(badgeTone)} data-count={countText} aria-hidden="true" />
      ) : dot ? (
        <span className={styles.dotBadge} style={badgeFill(badgeTone)} aria-hidden="true" />
      ) : null;
    const srSuffix =
      newSuffix && ariaLabelProp == null && !(iconOnly && !stacked) ? (
        <span className={styles.srOnly}>{newSuffix}</span>
      ) : null;

    const hasDoneLabel = done && doneLabel !== undefined;
    const hasAvatar = avatar !== undefined && avatar !== null && !iconOnly && !stacked;
    const hasRing = progress !== undefined && !iconOnly && !stacked;
    const inertNow = loading || softDisabled;
    const round = roundSize !== undefined && iconOnly && !stacked;

    const classes = clsx(
      styles.button,
      variantClass[variant],
      intentClass[intent],
      pill && styles.pill,
      surface === 'raised' && variant !== 'primary' && styles.surfaceRaised,
      surface === 'ink' && (variant === 'secondary' || variant === 'tertiary') && styles.surfaceInk,
      round && styles.round,
      (iconOnly || stacked) && styles.iconOnly,
      stacked && styles.stacked,
      badge && styles.hasBadge,
      pressed !== undefined && styles.pressed,
      bare && styles.bare,
      customContent && styles.customContent,
      dashed && styles.dashed,
      dashed === 'row' && styles.dashedRow,
      inherit && styles.inherit,
      chip && styles.chip,
      compact && styles.compact,
      chevronUp && styles.chevronUp,
      iconWell && variant === 'primary' && styles.iconWell,
      elevated && variant === 'white' && styles.elevated,
      iconMotion === 'reveal' && styles.iconReveal,
      iconMotion === 'nudge' && styles.iconNudge,
      done && styles.done,
      hasAvatar && styles.hasAvatar,
      softDisabled && !disabled && clsx(styles.disabled, styles.softDisabled),
      paint && variant === 'primary' && styles.painted,
      loading && styles.loading,
      disabled && styles.disabled,
      state !== 'default' && stateClass[state],
      className,
    );

    const showLeftIcon = !iconOnly && !hasAvatar && !hasRing && (leftIcon || swapLeftIcon != null);
    const showRightIcon = !iconOnly && (chevron || rightIcon || swapRightIcon != null);

    // A navigating button is a link; it keeps the button's look and states.
    const Root = (href != null ? 'a' : 'button') as 'button';
    const rootTagProps = href != null ? { href: disabled ? undefined : href } : { type, disabled };

    return (
      <Root
        ref={ref}
        {...rootTagProps}
        {...restProps}
        data-size={size}
        data-round={round ? roundSize : undefined}
        aria-busy={loading || ariaBusyProp || undefined}
        aria-disabled={inertNow || ariaDisabledProp || undefined}
        aria-expanded={expanded ?? restProps['aria-expanded']}
        aria-label={
          iconOnly && !stacked ? (ariaLabelProp ?? (name !== undefined ? `${name}${newSuffix}` : undefined)) : ariaLabelProp
        }
        aria-pressed={pressed ?? restProps['aria-pressed']}
        className={classes}
        style={
          paint && variant === 'primary'
            ? ({ '--btn-paint': paintColor(paint), ...(paintText ? { '--btn-paint-text': paintText } : null), ...style } as CSSProperties)
            : style
        }
        onClick={(e) => {
          if (inertNow) {
            e.preventDefault();
            return;
          }
          if (isCopy) {
            const value = typeof copy === 'function' ? copy() : copy;
            copied.copy(value);
            onCopied?.(value);
          }
          onClick?.(e);
        }}
      >
        {loading && (
          <span className={styles.spinner} aria-hidden="true">
            <SpinnerInline type="ring" size={20} aria-hidden="true" />
          </span>
        )}

        <span className={styles.content}>
          {stacked ? (
            <>
              <span className={styles.face}>
                <span className={styles.iconSlot} aria-hidden="true">
                  {swapSoloIcon ?? ChevronDownIcon}
                </span>
                {badge}
              </span>
              <span className={styles.stackedLabel} onPointerEnter={titleWhenCut}>
                {labelContent}
                {srSuffix}
              </span>
            </>
          ) : iconOnly ? (
            <span className={styles.iconSlot} aria-hidden="true">
              {isCopy && done ? <IconBase icon={iconCheck} size={16} strokeWidth={2} /> : (swapSoloIcon ?? ChevronDownIcon)}
            </span>
          ) : (
            <>
              {hasAvatar && (
                <span className={styles.avatarSlot} aria-hidden="true">
                  {avatar}
                </span>
              )}
              {hasRing && (
                <span className={styles.iconSlot} aria-hidden="true">
                  <svg
                    className={clsx(
                      styles.ring,
                      progressTone === 'ink' && styles.ringInk,
                      progressTone === 'success' && styles.ringSuccess,
                      progressTone === 'error' && styles.ringError,
                      progressTone === 'paused' && styles.ringPaused,
                      progressMark === 'check' && styles.ringDone,
                    )}
                    viewBox="0 0 20 20"
                  >
                    <circle className={styles.ringTrack} cx="10" cy="10" r="8" />
                    <circle
                      className={styles.ringArc}
                      cx="10"
                      cy="10"
                      r="8"
                      pathLength={100}
                      style={
                        {
                          strokeDashoffset: 100 - Math.min(100, Math.max(0, progress!)),
                          ...(progressDuration !== undefined ? { '--btn-ring-duration': `${progressDuration}ms` } : null),
                        } as CSSProperties
                      }
                    />
                    {progressMark === 'stop' ? <rect className={styles.ringMark} x="7" y="7" width="6" height="6" rx="1.5" /> : null}
                    {progressMark === 'check' ? (
                      <path className={styles.ringTick} d="M6.6 10.2l2.3 2.3 4.5-4.9" transform="rotate(90 10 10)" />
                    ) : null}
                  </svg>
                </span>
              )}
              {showLeftIcon && (
                <span className={styles.iconSlot} aria-hidden="true">
                  {done ? <IconBase icon={iconCheck} size={16} strokeWidth={2} /> : (swapLeftIcon ?? ChevronLeftIcon)}
                </span>
              )}
              {doneLabel !== undefined ? (
                <span className={clsx(styles.label, styles.labelHold, !holdWidth && styles.labelFit)} aria-live="polite">
                  <span className={hasDoneLabel ? styles.labelHidden : undefined} aria-hidden={hasDoneLabel || undefined}>
                    {children ?? label}
                  </span>
                  <span className={hasDoneLabel ? undefined : styles.labelHidden} aria-hidden={!hasDoneLabel || undefined}>
                    {doneLabel}
                  </span>
                  {srSuffix}
                </span>
              ) : (
                <span className={styles.label} onPointerEnter={titleWhenCut}>
                  {children ?? label}
                  {srSuffix}
                </span>
              )}
              {trailing != null && trailing !== false ? <span className={styles.trailing}>{trailing}</span> : null}
              {showRightIcon && (
                <span className={styles.iconSlot} aria-hidden="true">
                  {chevron ? (
                    <IconBase className={styles.chevron} icon={iconChevronDown} size={16} strokeWidth={1.5} />
                  ) : isCopy && done && !showLeftIcon ? (
                    <IconBase icon={iconCheck} size={16} strokeWidth={2} />
                  ) : (
                    (swapRightIcon ?? ChevronRightIcon)
                  )}
                </span>
              )}
            </>
          )}
        </span>
        {stacked ? null : badge}
        {isCopy && copyAnnounce && doneLabel === undefined ? (
          <VisuallyHidden role="status">
            {copied.done ? (typeof copiedLabel === 'function' ? copiedLabel(copied.value) : (copiedLabel ?? tc('common.copied'))) : ''}
          </VisuallyHidden>
        ) : null}
      </Root>
    );
  },
);

FlatButton.displayName = 'FlatButton';
