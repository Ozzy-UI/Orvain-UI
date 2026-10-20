import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import type { IconSource } from '@orvain/icons';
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
  /** Accessible label for the dismiss button. Defaults to "Dismiss". */
  dismissLabel?: string;
  /** Fired when the dismiss button is activated (click / Enter / Space). */
  onDismiss?: () => void;
  /** 2X-Small / X-Small label content (single line). */
  children?: ReactNode;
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
      open = true,
      tail = true,
      title,
      description,
      icon,
      dismissible = false,
      dismissLabel = 'Dismiss',
      onDismiss,
      children,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const placement = resolveTooltipPlacement(placementProp, side, align);
    const isLarge = title != null || icon != null || dismissible;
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
          className,
        )}
        data-placement={placement}
        data-size={dataSize}
        data-theme={theme === 'dark' ? 'dark' : undefined}
        {...rest}
      >
        {tail && (
          <div className={styles.tailWrap}>
            <Tail width={tailDim.w} height={tailDim.h} />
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
                  {/* Figma Icons/close in a 20px box: 10.5px glyph, 0.8px stroke. */}
                  <svg className={styles.dismissIcon} width="20" height="20" viewBox="4 4 20 20" fill="none" aria-hidden="true">
                    <path d="M19.25 8.75L8.75 19.25" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
                    <path d="M19.25 19.25L8.75 8.75" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </div>
          ) : (
            <p className={styles.label}>{children}</p>
          )}
        </div>
      </div>
    );
  },
);

Tooltip.displayName = 'Tooltip';
