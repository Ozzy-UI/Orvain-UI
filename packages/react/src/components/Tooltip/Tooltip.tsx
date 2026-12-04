import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconClose, type IconSource } from '@orvain/icons';
import {
  resolveTooltipPlacement,
  type TooltipAlign,
  type TooltipSide,
} from './tooltipPlacement';
import styles from '@orvain/styles/components/Tooltip/Tooltip.module.css';

export type { TooltipAlign, TooltipSide } from './tooltipPlacement';

/** Figma "🧩 Type" axis — the tail's pointing direction (= direction of trigger from tooltip). */
export type TooltipPlacement =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'left'
  | 'right';

/** Figma "Size" axis for the single-line label. Large is implied by rich content
 *  (`title` / `icon` / `dismissible`). */
export type TooltipSize = '2xs' | 'xs';

/** Figma "🌘 Dark Mode" axis. */
export type TooltipTheme = 'light' | 'dark';

/** Surface look. `outline` is the Figma "Tooltip [1.0]" bubble (hairline border, light shadow).
 *  `solid` and `flat` are the rich editor's icon-name looks (Figma "Hover Pop-Up Effect"):
 *  `solid` = opaque surface, deep shadow, rounded tail, no border ("Solid + Border");
 *  `flat` = soft gradient surface, 1px border, inner highlight, no tail. Both use the
 *  Label-sm-Medium type on one line (long names end in an ellipsis). */
export type TooltipAppearance = 'outline' | 'solid' | 'flat';

export interface TooltipProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "Type" axis — names the TAIL, not the bubble: `"top-left"` = tail on top, at
   *  the left, so the bubble sits BELOW the trigger, start-aligned. Use `side` / `align`
   *  for "where is the bubble" naming. */
  placement?: TooltipPlacement;
  /** Alias for `placement` in "where is the bubble" terms: the side of the trigger
   *  the bubble sits on. `side="bottom" align="start"` = `placement="top-left"`.
   *  Overrides `placement` when set. */
  side?: TooltipSide;
  /** Alignment for the `side` alias (top / bottom only). Defaults to `'center'`. */
  align?: TooltipAlign;
  /** Figma "Size" axis — 2X-Small (24px) or X-Small (34px) label. Defaults to `'2xs'`
   *  (Figma's default variant). Ignored by the Large card. */
  size?: TooltipSize;
  /** Figma "Dark Mode" axis. */
  theme?: TooltipTheme;
  /** Surface look: `outline` (default), `solid` or `flat` (the rich editor's looks). `flat` draws no tail. */
  appearance?: TooltipAppearance;
  /** Fully rounded bubble (Figma "Pill"). Single-line labels only. */
  pill?: boolean;
  /** Visibility. Defaults to true (static bubble); `false` sets the `hidden` attribute.
   *  Use `TooltipTrigger` for hover / focus / Escape behaviour and positioning. */
  open?: boolean;
  /** Toggle the directional tail. Defaults to true to match Figma's default. */
  tail?: boolean;
  /** Large-only — heading text. */
  title?: ReactNode;
  /** Large-only — body text under the title. Falls back to `children` if omitted. */
  description?: ReactNode;
  /** Large-only — registry icon name shown to the left of the label. */
  icon?: IconSource;
  /** Large-only — render the dismiss button. A card with a button is not a tooltip:
   *  it renders as a non-modal `role="dialog"` (toggletip), labelled by its title. */
  dismissible?: boolean;
  /** Accessible label for the dismiss button. Default `common.dismiss` ("Dismiss"). */
  dismissLabel?: string;
  /** Fired when the dismiss button is activated (click / Enter / Space). */
  onDismiss?: () => void;
  /** 2X-Small / X-Small label content (single line). */
  children?: ReactNode;
  /** A key hint after the single-line label (a `KbdKey`). The large card ignores it. */
  shortcut?: ReactNode;
  /** Overrides forwarded to the leading `<Icon>` rendered by this component.
   *  @example <Tooltip iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

const PLACEMENT_CLASS: Record<TooltipPlacement, string> = {
  'top-left':      styles['placement-topLeft']!,
  'top-center':    styles['placement-topCenter']!,
  'top-right':     styles['placement-topRight']!,
  'bottom-left':   styles['placement-bottomLeft']!,
  'bottom-center': styles['placement-bottomCenter']!,
  'bottom-right':  styles['placement-bottomRight']!,
  'left':          styles['placement-left']!,
  'right':         styles['placement-right']!,
};

/** Two-path SVG pointing UP (rotated via CSS `--tt-tail-rotate`), matching Figma:
    a rounded tip (1.4px at 12×6, 1px at 8×4) and a 1px stroke on the two sides only.
    The fill runs 1px past the base, over the bubble's inset stroke, so the join is
    seamless (Figma's "Safe" rect). */
function Tail({ width, height }: { width: number; height: number }) {
  const w = width;
  const h = height;
  const r = w >= 12 ? 1.4 : 1;
  const d = `M-0.5 ${h + 0.5} L${w / 2 - r} ${r} Q${w / 2} 0 ${w / 2 + r} ${r} L${w + 0.5} ${h + 0.5}`;
  return (
    <svg
      className={styles.tail}
      viewBox={`0 0 ${w} ${h}`}
      overflow="visible"
      aria-hidden="true"
      focusable="false"
    >
      <path d={`${d} L${w + 0.5} ${h + 1} L-0.5 ${h + 1} Z`} fill="var(--tt-bg)" />
      <path
        d={d}
        fill="none"
        stroke="var(--tt-border)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The `solid` look's tail (Figma "Hover Pop-Up Effect" point): fill only, rounded tip
    and corners, drawn pointing UP like `Tail` and rotated by CSS. */
function SoftTail() {
  return (
    <svg
      className={styles.tail}
      viewBox="0 0 8.774 4.857"
      preserveAspectRatio="none"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
    >
      <path
        transform="matrix(1 0 0 -1 0 4.857)"
        d="M1.637 1.695 3.925 4.06C4.338 4.486 5.029 4.462 5.41 4.007L7.393 1.643C7.939.992 7.476 0 6.627 0H2.356C1.473 0 1.023 1.061 1.637 1.695Z"
        fill="var(--tt-bg)"
      />
    </svg>
  );
}

const APPEARANCE_CLASS: Record<TooltipAppearance, string | undefined> = {
  outline: undefined,
  solid: styles['appearance-solid'],
  flat: styles['appearance-flat'],
};

const TAIL_DIM: Record<TooltipSize | 'large', { w: number; h: number }> = {
  '2xs': { w: 8,  h: 4 },
  xs:    { w: 12, h: 6 },
  large: { w: 12, h: 6 },
};

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      placement: placementProp = 'top-left',
      side,
      align,
      size = '2xs',
      theme = 'light',
      appearance = 'outline',
      pill = false,
      open = true,
      tail = true,
      title,
      description,
      icon,
      dismissible = false,
      dismissLabel: dismissLabelProp,
      onDismiss,
      children,
      shortcut,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const dismissLabel = dismissLabelProp ?? t('common.dismiss');
    const placement = resolveTooltipPlacement(placementProp, side, align);
    const isLarge = title != null || icon != null || dismissible;
    // The flat look has no tail (Figma); the editor looks are single-line labels.
    const showTail = tail && appearance !== 'flat';
    const dataSize = isLarge ? 'large' : size;
    const tailDim = TAIL_DIM[dataSize];
    const titleId = useId();
    // Tooltips hold no focusable content (ARIA): a card with a Dismiss button is a
    // non-modal dialog (toggletip) labelled by its title instead.
    const isDialog = dismissible;

    return (
      <div
        ref={ref}
        role={isDialog ? 'dialog' : 'tooltip'}
        aria-labelledby={isDialog && title != null ? titleId : undefined}
        hidden={!open}
        className={clsx(
          styles.root,
          isLarge && styles.card,
          PLACEMENT_CLASS[placement],
          theme === 'dark' && styles['theme-dark'],
          !isLarge && APPEARANCE_CLASS[appearance],
          pill && !isLarge && styles.pill,
          className,
        )}
        data-placement={placement}
        data-size={dataSize}
        data-theme={theme === 'dark' ? 'dark' : undefined}
        data-appearance={appearance === 'outline' ? undefined : appearance}
        {...rest}
      >
        {showTail && (
          <div className={styles.tailWrap}>
            {appearance === 'solid' && !isLarge ? <SoftTail /> : <Tail width={tailDim.w} height={tailDim.h} />}
          </div>
        )}
        <div className={styles.surface}>
          {isLarge ? (
            <div className={styles.large}>
              {icon && (
                <span className={styles.iconSlot} aria-hidden="true">
                  {/* 1.8 in the 24px grid = 1.5px rendered at 20px (Figma). */}
                  <IconBase icon={icon} size={20} strokeWidth={1.8} {...iconProps} />
                </span>
              )}
              <div className={styles.labelStack}>
                {title != null && <p id={titleId} className={styles.title}>{title}</p>}
                {(description ?? children) != null && (
                  <p className={styles.description}>{description ?? children}</p>
                )}
              </div>
              {dismissible && (
                <button
                  type="button"
                  className={styles.dismiss}
                  aria-label={dismissLabel}
                  onClick={onDismiss}
                >
                  <IconBase className={styles.dismissIcon} icon={iconClose} size={20} strokeWidth={1} />
                </button>
              )}
            </div>
          ) : (
            <p className={clsx(styles.label, shortcut != null && styles.withShortcut)}>
              {children}
              {shortcut != null ? <span className={styles.shortcut}>{shortcut}</span> : null}
            </p>
          )}
        </div>
      </div>
    );
  },
);

Tooltip.displayName = 'Tooltip';
