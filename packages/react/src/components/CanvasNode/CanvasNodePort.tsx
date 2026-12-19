import { forwardRef } from 'react';
import type { CanvasPortType } from '@orvain/utils';
import { CanvasPort, type CanvasPortMode, type CanvasPortProps, type CanvasPortShape, type CanvasPortSide } from '../Canvas/CanvasPort';

/** `start` / `end` follow the reading direction. */
export type CanvasNodePortSide = 'top' | 'bottom' | 'start' | 'end';
export type CanvasNodePortMode = CanvasPortMode;

export interface CanvasNodePortProps extends Omit<CanvasPortProps, 'side' | 'shape' | 'tone' | 'concealed'> {
  /** The rail id: BranchRail links join ports by it (`data-rail-node`). */
  portId: string;
  /** Which edge of its row or card. */
  side: CanvasNodePortSide;
  /** What it carries; the shape says so (circle text, rounded square data, diamond image). Leave it out for a plain step port. */
  type?: CanvasPortType;
  /** Hidden until it is wired (a step's free ports). */
  hiddenWhenFree?: boolean;
}

const SIDE: Record<CanvasNodePortSide, CanvasPortSide> = { top: 'top', bottom: 'bottom', start: 'start', end: 'end' };
const SHAPE: Record<CanvasPortType, CanvasPortShape> = { text: 'circle', data: 'square', image: 'diamond' };

/** CanvasNode.Port — a port on an edge of a node (or of a row inside it): the shared CanvasPort, wired by id. */
export const CanvasNodePort = forwardRef<HTMLSpanElement, CanvasNodePortProps>(
  ({ portId, side, type, wired = false, hiddenWhenFree = false, ...rest }, ref) => (
    <CanvasPort
      ref={ref}
      side={SIDE[side]}
      shape={type ? SHAPE[type] : 'circle'}
      wired={wired}
      concealed={hiddenWhenFree && !wired}
      data-canvas-port={portId}
      data-rail-node={portId}
      data-type={type}
      {...rest}
    />
  ),
);
CanvasNodePort.displayName = 'CanvasNode.Port';
