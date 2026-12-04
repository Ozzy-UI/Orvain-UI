import type { ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';
import { IconSquare } from './IconSquare';
import { styles } from './styles';

/** Icon square, title and line; `end` is anything pinned to the right. */
export interface PanelHeaderProps {
  icon?: IconSource | undefined;
  tone?: 'ink' | 'blue' | 'violet' | 'green' | 'orange' | undefined;
  title: string;
  description?: ReactNode | undefined;
  headingId?: string | undefined;
  end?: ReactNode | undefined;
  card?: boolean | undefined;
}

export function PanelHeader({ icon, tone = 'ink', title, description, headingId, end, card }: PanelHeaderProps) {
  return (
    <header className={card ? styles.cardHd : styles.hd}>
      {icon ? <IconSquare icon={icon} tone={tone} /> : null}
      <div className={card ? styles.cardHdTx : styles.hdTx}>
        <h4 id={headingId}>{title}</h4>
        {description ? <p>{description}</p> : null}
      </div>
      {end}
    </header>
  );
}
