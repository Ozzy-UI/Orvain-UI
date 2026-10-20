import { createContext, forwardRef, useMemo, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { slideTabIndicator } from '../../internal/tabIndicatorSlide';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';

/** Figma "Size" axis — `sm` = Small (36), `xs` = X-Small (32), `2xs` = 2X-Small (28). */
export type ButtonGroupSize = 'sm' | 'xs' | '2xs';

/**
 * Visual family.
 * - `default` — Figma "Button Group [1.0]" (5158:17180): connected items in one outlined box.
 * - `v2` — Figma "Button Group v2 [1.0]" (5166:10658): pill items on a grey track,
 *   with optional `start` / `end` actions, `separated` and `fancy` axes.
 */
export type ButtonGroupVariant = 'default' | 'v2';

/** Shares the group's `disabled` with its items so they become natively disabled. */
export const ButtonGroupDisabledContext = createContext(false);

/** Shares the group's look (variant / Neutral Grey/Dark / Fancy) with its items. */
export interface ButtonGroupAppearance {
  variant: ButtonGroupVariant;
  neutral: boolean;
  fancy: boolean;
  /** The selected item draws its fill as a sliding layer (see `slide`). */
  slide?: boolean;
}

export const ButtonGroupAppearanceContext = createContext<ButtonGroupAppearance>({
  variant: 'default',
  neutral: false,
  fancy: false,
});

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Size" axis. Defaults to `sm` (Small, 36px). */
  size?: ButtonGroupSize;
  /** Disables every child item. Equivalent to setting `disabled` on each `ButtonGroupItem`. */
  disabled?: boolean;
  /** Visual family. Defaults to `default` (Figma Button Group [1.0]). */
  variant?: ButtonGroupVariant;
  /** `v2` only — Figma "Separated": `start` / `end` sit outside the grey track, 12px apart. */
  separated?: boolean;
  /** `v2` only — Figma "Fancy": skeuomorphic shadows on active items and enabled actions. */
  fancy?: boolean;
  /** `v2` only — Figma "Neutral Grey/Dark" item appearance (dark active item). */
  neutral?: boolean;
  /** The selected item's fill slides over from the previously selected item
   *  (sliding view tabs). Selection still comes from each item's `selected`. */
  slide?: boolean;
  /** Rendered before the items — in `v2`, the Figma "Previous" action
   *  (`<ButtonGroupItem kind="secondaryAction">`). */
  start?: ReactNode;
  /** Rendered after the items — in `v2`, the Figma "Next" action
   *  (`<ButtonGroupItem kind="primaryAction">`). */
  end?: ReactNode;
  children?: ReactNode;
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  (
    {
      size = 'sm',
      disabled = false,
      variant = 'default',
      separated = false,
      fancy = false,
      neutral = false,
      slide = false,
      start,
      end,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const isV2 = variant === 'v2';
    const isSeparated = isV2 && separated;
    const appearance = useMemo<ButtonGroupAppearance>(
      () => ({ variant, neutral: isV2 && neutral, fancy: isV2 && fancy, slide }),
      [variant, isV2, neutral, fancy, slide],
    );
    const rootRef = useRef<HTMLDivElement | null>(null);
    const selectedRef = useRef<Element | null>(null);
    // Both items are still in the DOM after the render that moves the selection.
    useIsomorphicLayoutEffect(() => {
      if (!slide) return;
      const current = rootRef.current?.querySelector('[aria-pressed="true"]') ?? null;
      const previous = selectedRef.current;
      selectedRef.current = current;
      if (previous && current && previous !== current && previous.isConnected) {
        slideTabIndicator(previous, current);
      }
    });
    return (
      <ButtonGroupDisabledContext.Provider value={disabled}>
      <ButtonGroupAppearanceContext.Provider value={appearance}>
      <div
        ref={(el) => {
          rootRef.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        role="group"
        data-size={size}
        aria-disabled={disabled || undefined}
        className={clsx(
          styles.root,
          isV2 && styles.v2,
          isSeparated && styles.separated,
          disabled && styles.disabled,
          slide && styles.slide,
          className,
        )}
        {...rest}
      >
        {start}
        {isSeparated ? <div className={styles.track}>{children}</div> : children}
        {end}
      </div>
      </ButtonGroupAppearanceContext.Provider>
      </ButtonGroupDisabledContext.Provider>
    );
  },
);

ButtonGroup.displayName = 'ButtonGroup';
