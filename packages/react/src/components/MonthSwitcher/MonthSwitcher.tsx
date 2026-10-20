import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import styles from '@orvain/styles/components/MonthSwitcher/MonthSwitcher.module.css';

export interface MonthSwitcherProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Edit Date" — the date / period label shown in the centre. */
  children?: ReactNode;
  /** Figma "Left Icon" — render the previous (chevron-left) nav button. */
  leftIcon?: boolean;
  /** Figma "Right Icon" — render the next (chevron-right) nav button. */
  rightIcon?: boolean;
  /** Figma "Fill" — container surface uses Neutrals/Surface/Disabled. */
  fill?: boolean;
  /** Figma "Pill" — pill radius (256px) on container + nav buttons. */
  pill?: boolean;
  /** Figma "Shadow" — nav buttons render the skeuomorphic shadow stack instead of a flat outline. */
  shadow?: boolean;
  /** Called when the previous (left) nav button is activated. */
  onPrevious?: () => void;
  /** Called when the next (right) nav button is activated. */
  onNext?: () => void;
  /** Accessible label for the previous nav button. */
  previousLabel?: string;
  /** Accessible label for the next nav button. */
  nextLabel?: string;
  /** Disable the previous (left) nav button. */
  previousDisabled?: boolean;
  /** Disable the next (right) nav button. */
  nextDisabled?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <MonthSwitcher iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

export const MonthSwitcher = forwardRef<HTMLDivElement, MonthSwitcherProps>(
  (
    {
      children,
      leftIcon = false,
      rightIcon = false,
      fill = false,
      pill = false,
      shadow = false,
      onPrevious,
      onNext,
      previousLabel = 'Previous',
      nextLabel = 'Next',
      previousDisabled = false,
      nextDisabled = false,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const hasLeft = leftIcon;
    const hasRight = rightIcon;
    const hasNav = hasLeft || hasRight;
    const onlyLeft = hasLeft && !hasRight;
    const onlyRight = hasRight && !hasLeft;

    const navClasses = clsx(
      styles.navButton,
      shadow ? styles.navShadow : [styles.navFlat, fill ? styles.navFilled : styles.navOutlined],
    );

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          fill && styles.fill,
          pill && styles.pill,
          hasNav && styles.hasNav,
          onlyRight && styles.padLeftEmpty,
          onlyLeft && styles.padRightEmpty,
          className,
        )}
        {...rest}
      >
        {hasLeft && (
          <button
            type="button"
            className={navClasses}
            aria-label={previousLabel}
            disabled={previousDisabled}
            onClick={onPrevious}
          >
            <IconBase
              icon={iconChevronLeft}
              size={20}
              strokeWidth={0.96} /* 0.8px rendered at 20/24 scale — Button/Icon/Icon Weight */
              className={styles.navIcon}
              aria-hidden="true" {...iconProps}
            />
          </button>
        )}
        <p className={styles.label}>{children}</p>
        {hasRight && (
          <button
            type="button"
            className={navClasses}
            aria-label={nextLabel}
            disabled={nextDisabled}
            onClick={onNext}
          >
            <IconBase
              icon={iconChevronRight}
              size={20}
              strokeWidth={0.96} /* 0.8px rendered at 20/24 scale — Button/Icon/Icon Weight */
              className={styles.navIcon}
              aria-hidden="true" {...iconProps}
            />
          </button>
        )}
      </div>
    );
  },
);

MonthSwitcher.displayName = 'MonthSwitcher';
