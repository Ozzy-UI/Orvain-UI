import { inject, type InjectionKey } from 'vue';
import type { CanvasCamera } from '@orvain/utils';

/** What a Canvas hands the nodes inside it. */
export interface CanvasContextValue {
  /** The current zoom (read it when a drag starts). */
  getScale: () => number;
  /** A pointer position in world units. */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
}

/** The minimap's drawing box in px: the one place its size is set (the CSS reads it from the vars `--canvas-mini-w` / `-h`). */
export const CANVAS_MINIMAP = { w: 136, h: 132 } as const;

/** Imperative handle (template ref): fit the world, or read the camera. */
export interface CanvasHandle {
  fit: (animate?: boolean) => void;
  getCamera: () => CanvasCamera;
  setCamera: (camera: CanvasCamera, animate?: boolean) => void;
  /** A pointer position in world units (the same as `useCanvas().toWorld`, for a parent of the Canvas). */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
  root: HTMLDivElement | null;
}

export const CanvasContext: InjectionKey<CanvasContextValue> = Symbol('OrvainCanvas');

/** The nearest Canvas, or null outside one. */
export function useCanvas(): CanvasContextValue | null {
  return inject(CanvasContext, null);
}
