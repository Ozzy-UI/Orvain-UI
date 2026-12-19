import { forwardRef } from 'react';
import { clsx } from 'clsx';
import type { PasswordStrengthStrength } from '../../../PasswordStrength';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { StatusIcon } from '../../../StatusIcon';
import { StrengthBar } from '../PasswordParts/StrengthBar';
import { passwordStyles as pw } from '../PasswordParts';
import { Popover, type PopoverProps } from './Popover';
import { PopoverBody, PopoverCloseButton } from './popoverParts';
import { enNavigationPasswordPopover, enPopoverPassword, passwordVerdictKey, type PasswordTier } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

export interface PasswordPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Strength score shown by the bars and the criteria. Defaults to `empty`. */
  strength?: PasswordStrengthStrength;
  /** Label of the strength bar. Defaults to "Strength". */
  header?: string;
  /** Criteria labels (up to 4, Figma). */
  criteria?: readonly string[];
  /** Show the 28 × 28 close button — Figma `dismissIcon`. Defaults to true. */
  dismissible?: boolean;
  /** Accessible name of the close button. Defaults to "Close". */
  closeLabel?: string;
}

const TIER: Record<PasswordStrengthStrength, PasswordTier> = { empty: 0, weak: 1, moderate: 2, strong: 4 };
const RULES = ['len', 'up', 'num', 'sym'] as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * PasswordPopover — the Password popover blocks' card (Figma "Password
 * Popover [1.0]", 5277:2049): a four-segment strength bar with its verdict and
 * the checklist of rules, in a popover anchored to a password field. Built on {@link Popover} (12 tail positions). Focus stays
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
    const p = useMessages(enPopoverPassword);
    const tier = TIER[strength];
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
        <PopoverBody>
          <div className={styles.passwordRow}>
            <div className={styles.criteria}>
              <StrengthBar
                tier={tier}
                label={header ?? p('popover.password.strength')}
                verdict={p(`popover.password.verdict${cap(passwordVerdictKey(tier))}` as 'popover.password.verdictWeak')}
              />
              <ul className={clsx(pw.rules, pw.rulesOne)} aria-label={p('popover.password.rulesLabel')}>
                {RULES.slice(0, criteria?.length ?? RULES.length).map((key, i) => {
                  const met = i < tier;
                  return (
                    <li key={key} className={clsx(met && pw.met)} data-k={key}>
                      <StatusIcon status={met ? 'done' : 'pending'} aria-hidden="true" />
                      <span>{criteria?.[i] ?? p(`popover.password.rule${cap(key)}` as 'popover.password.ruleLen')}</span>
                      <VisuallyHidden>{p(met ? 'popover.password.srMet' : 'popover.password.srNotMet')}</VisuallyHidden>
                    </li>
                  );
                })}
              </ul>
            </div>
            {dismissible ? <PopoverCloseButton label={closeLabel} /> : null}
          </div>
        </PopoverBody>
      </Popover>
    );
  },
);
PasswordPopover.displayName = 'PasswordPopover';
