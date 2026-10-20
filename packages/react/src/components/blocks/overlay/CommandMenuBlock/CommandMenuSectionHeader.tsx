import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuSectionHeaderProps {
  label: string;
  /** Referenced by the group's aria-labelledby (set by CommandMenuGroup). */
  id?: string;
  className?: string;
}

export const CommandMenuSectionHeader = ({ label, id, className }: CommandMenuSectionHeaderProps) => {
  return (
    <div className={clsx(styles.sectionHeader, className)} id={id}>
      <span className={styles.sectionHeaderLabel}>{label}</span>
    </div>
  );
};

CommandMenuSectionHeader.displayName = 'CommandMenuSectionHeader';
