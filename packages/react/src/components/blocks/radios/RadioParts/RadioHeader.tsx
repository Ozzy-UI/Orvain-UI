import type { ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';
import { Heading } from '../../../Heading';
import { Text } from '../../../Text';
import { IconSquare } from '../../checkboxes/CheckboxParts';
import { rs } from './styles';

/** Icon square, title, line, and anything pinned right. */
export interface RadioHeaderProps {
  icon?: IconSource | undefined;
  tone?: 'ink' | 'blue' | 'violet' | 'green' | 'orange' | undefined;
  title: string;
  description?: string | undefined;
  headingId?: string | undefined;
  end?: ReactNode;
  /** The right-hand part is a step ahead of the title (a billing capsule). */
  children?: ReactNode;
}

export function RadioHeader({ icon, tone = 'ink', title, description, headingId, end, children }: RadioHeaderProps) {
  return (
    <header className={rs.hd}>
      {icon ? <IconSquare icon={icon} tone={tone} /> : null}
      <div className={rs.hdTx}>
        <Heading level={4} size={16} weight="bold" tracking="none" leading="snug" id={headingId} className={rs.hdT}>{title}</Heading>
        {description ? <Text size={14} tone="mutedOnFill" leading={1.4} className={rs.hdD}>{description}</Text> : null}
      </div>
      {end}
      {children}
    </header>
  );
}
