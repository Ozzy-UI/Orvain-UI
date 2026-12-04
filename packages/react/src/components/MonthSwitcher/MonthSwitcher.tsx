import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { IconButton } from '../IconButton';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/MonthSwitcher/MonthSwitcher.module.css';

export interface MonthSwitcherProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Edit Date" — the date / period label shown in the centre. */
  children?: ReactNode;
  /** Figma "Left Icon" — render the previous (chevron-left) nav button. */
  leftIcon?: boolean;
  /** Figma "Right Icon" — render the next (chevron-right) nav button. */
  rightIcon?: boolean;
  /** Figma "Fill" — container surface uses Neutrals/Surface/Softer. */
  fill?: boolean;
  /** Figma "Pill" — pill radius on the container. The nav buttons are always round. */
  pill?: boolean;
  /** @deprecated No effect: the nav buttons are DS IconButtons (secondary, round) and carry their own look. */
  shadow?: boolean;
  /** Called when the previous (left) nav button is activated. */
  onPrevious?: () => void;
  /** Called when the next (right) nav button is activated. */
  onNext?: () => void;
  /** Accessible label for the previous nav button. Default `common.previous` ("Previous"). */
  previousLabel?: string;
  /** Accessible label for the next nav button. Default `common.next` ("Next"). */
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
      shadow: _shadow = false,
      onPrevious,
      onNext,
      previousLabel: previousLabelProp,
      nextLabel: nextLabelProp,
      previousDisabled = false,
      nextDisabled = false,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const previousLabel = previousLabelProp ?? t('common.previous');
    const nextLabel = nextLabelProp ?? t('common.next');
    const hasLeft = leftIcon;
    const hasRight = rightIcon;
    
    const onlyLeft = hasLeft && !hasRight;
    const onlyRight = hasRight && !hasLeft;

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          fill && styles.fill,
          pill && styles.pill,
          onlyRight && styles.padLeftEmpty,
          onlyLeft && styles.padRightEmpty,
          className,
        )}
        {...rest}
      >
        {hasLeft && (
          <IconButton
            look="secondary"
            shape="round"
            size={32}
            aria-label={previousLabel}
            disabled={previousDisabled}
            onClick={onPrevious}
          >
            <IconBase
              icon={iconChevronLeft}
              size={16}
              aria-hidden="true" {...iconProps}
            />
          </IconButton>
        )}
        <p className={styles.label}>{children}</p>
        {hasRight && (
          <IconButton
            look="secondary"
            shape="round"
            size={32}
            aria-label={nextLabel}
            disabled={nextDisabled}
            onClick={onNext}
          >
            <IconBase
              icon={iconChevronRight}
              size={16}
              aria-hidden="true" {...iconProps}
            />
          </IconButton>
        )}
      </div>
    );
  },
);

MonthSwitcher.displayName = 'MonthSwitcher';
