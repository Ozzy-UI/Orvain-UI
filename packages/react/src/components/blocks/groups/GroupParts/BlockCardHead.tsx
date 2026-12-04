import { type ReactNode } from 'react';
import { Heading } from '../../../Heading';
import { Text } from '../../../Text';

/** The shared block card header (Tabs and Button Group blocks): an optional lead, the title (Heading 4) with
 *  a muted line under it, and a meta slot pinned right. The family passes its own layout classes. */
export interface BlockCardHeadProps {
  /** Layout of the header row (the family's padding and gaps). */
  className?: string | undefined;
  /** Layout of the text column. */
  textClass?: string | undefined;
  lead?: ReactNode;
  title: ReactNode;
  sub?: string | undefined;
  meta?: ReactNode;
}

export function BlockCardHead({ className, textClass, lead, title, sub, meta }: BlockCardHeadProps) {
  return (
    <header className={className}>
      {lead}
      <div className={textClass}>
        <Heading level={4} size={18} weight="bold" leading={24}>{title}</Heading>
        {sub != null && sub !== '' ? <Text as="p" size={14} tone="muted" leading={20}>{sub}</Text> : null}
      </div>
      {meta}
    </header>
  );
}
