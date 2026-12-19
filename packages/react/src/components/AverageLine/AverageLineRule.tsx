import { clsx } from 'clsx';
import dash from '@orvain/styles/internal/ChartDash.module.css';
import type { AverageLineLineStyle } from './AverageLine';

/**
 * The line of an AverageLine. It lives in its own module so the shared dash
 * stylesheet (ChartDash) is not tied to the Badge the tag brings: a consumer
 * of ChartGridLine or ChartLine would otherwise load Badge's CSS first. It
 * uses no other stylesheet: the parent passes the base classes in `className`.
 */
export interface AverageLineRuleProps {
  lineStyle: AverageLineLineStyle;
  vertical: boolean;
  className: string;
}

export function AverageLineRule({ lineStyle, vertical, className }: AverageLineRuleProps) {
  return (
    <span
      className={clsx(
        className,
        lineStyle === 'dotted' && [dash.dotted, vertical ? dash.dottedV : dash.dottedH],
        lineStyle === 'dashed' && [dash.dashed, vertical ? dash.dashedV : dash.dashedH],
      )}
      aria-hidden="true"
    />
  );
}
