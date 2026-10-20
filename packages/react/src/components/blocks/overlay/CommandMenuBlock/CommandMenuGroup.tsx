import { type ReactNode, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { CommandMenuSectionHeader } from './CommandMenuSectionHeader';
import { getVisibleOptions, useCommandMenu } from './CommandMenuContext';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuGroupProps {
  /** Group title (Figma section label), also the group's accessible name. */
  label: string;
  /** Keep `label` as the accessible name only (no visible section title), e.g.
   *  the website "Recent activity" actions group under a plain divider. */
  hideLabel?: boolean;
  children?: ReactNode;
  className?: string;
}

/**
 * A labelled group of options (role="group" + aria-labelledby). Hides itself
 * when the filter leaves it with no visible option. Figma draws a 1px divider
 * between groups.
 */
export const CommandMenuGroup = ({ label, hideLabel = false, children, className }: CommandMenuGroupProps) => {
  const ctx = useCommandMenu();
  const labelId = `${useId()}-label`;
  const ref = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(false);

  // Re-checked after every render — items hide themselves when filtered out.
  useIsomorphicLayoutEffect(() => {
    setEmpty(!!ctx?.query && getVisibleOptions(ref.current).length === 0);
  });

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={labelId}
      className={clsx(styles.group, className)}
      hidden={empty}
    >
      {hideLabel ? (
        <span id={labelId} className={styles.srOnly}>
          {label}
        </span>
      ) : (
        <CommandMenuSectionHeader id={labelId} label={label} />
      )}
      {children}
    </div>
  );
};

CommandMenuGroup.displayName = 'CommandMenuGroup';
