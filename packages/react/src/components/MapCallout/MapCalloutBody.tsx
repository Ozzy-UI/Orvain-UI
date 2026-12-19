import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/MapCallout/MapCalloutParts.module.css';

/** The padding of a callout's content. */
export function MapCalloutBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(styles.body, className)} {...rest} />;
}
