import { forwardRef } from 'react';
import { clsx } from 'clsx';
import {
  PasswordStrength,
  type PasswordStrengthStrength,
} from '../../../PasswordStrength';
import { Popover, type PopoverProps } from './Popover';
import { PopoverCloseButton } from './popoverParts';
import { enNavigationPasswordPopover } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

export interface PasswordPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Strength score shown by the bars and the criteria. Defaults to `empty`. */
  strength?: PasswordStrengthStrength;
  /** Header above the criteria. Defaults to "Must contain at least;". */
  header?: string;
  /** Criteria labels (up to 4, Figma). */
  criteria?: readonly string[];
  /** Show the 28 × 28 close button — Figma `dismissIcon`. Defaults to true. */
  dismissible?: boolean;
  /** Accessible name of the close button. Defaults to "Close". */
  closeLabel?: string;
}

/**
 * PasswordPopover — Figma "Password Popover [1.0]" (5277:2049): the password
 * rules (PasswordStrength, Icon + Text) in a 320px popover anchored to a
 * password field. Built on {@link Popover} (12 tail positions). Focus stays
 * in the field by default (`focusOnOpen` false), so typing is never
 * interrupted; the criteria list is a polite live region. Name defaults to
 * "Password requirements".
 */
export const PasswordPopover = forwardRef<HTMLDivElement, PasswordPopoverProps>(
  (
    {
      strength = 'empty',
      header,
      criteria,
      dismissible = true,
      closeLabel,
      focusOnOpen = false,
      // Popover's defaults, spelled out so the wrapper documents them.
      placement = 'bottom',
      align = 'start',
      offset = 8,
      arrow = true,
      collision = true,
      className,
      ...popoverProps
    },
    ref,
  ) => {
    const t = useMessages(enNavigationPasswordPopover);
    const labelled = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    return (
      <Popover
        ref={ref}
        placement={placement}
        align={align}
        offset={offset}
        arrow={arrow}
        collision={collision}
        aria-label={labelled ? undefined : t('navigation.passwordPopover.label')}
        focusOnOpen={focusOnOpen}
        {...popoverProps}
        className={clsx(cp.panel, className)}
      >
        <div className={styles.body}>
          <div className={styles.passwordRow}>
            <PasswordStrength
              className={styles.criteria}
              type="iconText"
              strength={strength}
              {...(header !== undefined && { header })}
              {...(criteria !== undefined && { criteria })}
            />
            {dismissible ? <PopoverCloseButton label={closeLabel} /> : null}
          </div>
        </div>
      </Popover>
    );
  },
);
PasswordPopover.displayName = 'PasswordPopover';
