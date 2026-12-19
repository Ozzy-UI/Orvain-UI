import type { CSSProperties, ReactNode } from 'react';
import { clsx } from 'clsx';
import base from '@orvain/styles/components/blocks/progress/ProgressBase/ProgressBase.module.css';
import { Text } from '../../../Text';

export interface ProgressMetaProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** The small grey line under a label in every progress block: one size, weight and line height. Internal to the progress blocks. */
export function ProgressMeta({ children, className, style }: ProgressMetaProps) {
  return (
    <Text
      as="span"
      size={12}
      weight="medium"
      leading={1.4}
      tone="mutedOnFill"
      numeric
      className={clsx(base.meta, className)}
      style={style}
    >
      {children}
    </Text>
  );
}
