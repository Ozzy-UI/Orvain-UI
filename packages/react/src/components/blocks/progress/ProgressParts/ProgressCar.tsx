import { createElement } from 'react';
import { progressCar } from '@orvain/utils';

export interface ProgressCarProps {
  width?: number;
  height?: number;
  /** Where the vehicle sits when it is nested in another svg. */
  x?: number;
  y?: number;
  strokeWidth?: number;
  className?: string;
}

/** React spells the dashed SVG attributes in camel case. */
const jsxAttrs = (attrs: Readonly<Record<string, string>>) => Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k.replace(/-(\w)/g, (_m, c: string) => c.toUpperCase()), v]));

/** The gauges' vehicle (an illustration, not an icon): drawn from path data, never from markup. */
export function ProgressCar({ width = 64, height = 44, x, y, strokeWidth = 1.6, className }: ProgressCarProps) {
  return (
    <svg className={className} x={x} y={y} width={width} height={height} viewBox={progressCar.viewBox} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {progressCar.elements.map(([tag, attrs], i) => createElement(tag, { key: i, ...jsxAttrs(attrs) }))}
    </svg>
  );
}
