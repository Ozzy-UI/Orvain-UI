import { describe, expect, it } from 'vitest';
import {
  CANVAS_GRID,
  boundsOfNodes,
  canvasMinimap,
  canvasPortsFit,
  canvasTextParts,
  canvasWireLanes,
  fitCanvasCamera,
  fitCanvasWidth,
  measureCanvasNodes,
  mixCanvasCamera,
  offsetWithin,
  outlinePathFromTop,
  snapToGrid,
  zoomCanvasAt,
  type CanvasNodeBox,
} from './canvas';

const none = { top: 0, right: 0, bottom: 0, left: 0 };
const node = (key: string, x: number, y: number, w = 100, h = 40, extra: Partial<CanvasNodeBox> = {}): CanvasNodeBox => ({ key, x, y, w, h, state: 'idle', pill: false, ...extra });

describe('canvas camera', () => {
  it('fits bounds centred in the view, inside the insets', () => {
    expect(CANVAS_GRID).toBe(20);
    const c = fitCanvasCamera({ x0: 0, y0: 0, x1: 400, y1: 200 }, 1000, 600, { top: 0, right: 100, bottom: 0, left: 100 }, 0.4, 3);
    expect(c.scale).toBe(2);
    expect(c.x).toBe(100);
    expect(c.y).toBe(100);
  });

  it('never fits above max or below min, and survives zero-size bounds and views', () => {
    expect(fitCanvasCamera({ x0: 0, y0: 0, x1: 10, y1: 10 }, 1000, 1000, none).scale).toBe(1);
    expect(fitCanvasCamera({ x0: 0, y0: 0, x1: 1e6, y1: 1e6 }, 100, 100, none).scale).toBe(0.4);
    const flat = fitCanvasCamera({ x0: 5, y0: 5, x1: 5, y1: 5 }, 0, 0, { top: 50, right: 50, bottom: 50, left: 50 });
    expect([flat.x, flat.y, flat.scale].every(Number.isFinite)).toBe(true);
  });

  it('fits the width and pins the top under the top inset', () => {
    const c = fitCanvasWidth({ x0: 100, y0: 50, x1: 500, y1: 5000 }, 900, { top: 40, right: 50, bottom: 0, left: 50 }, 0.4, 2);
    expect(c.scale).toBe(2);
    expect(c.x).toBe(50 - 200);
    expect(c.y).toBe(40 - 100);
    expect(fitCanvasWidth({ x0: 0, y0: 0, x1: 100, y1: 100 }, 900, none).scale).toBe(1);
  });

  it('zooms keeping the point under the pointer still, clamped to the range', () => {
    const cam = { x: 40, y: 20, scale: 1 };
    const z = zoomCanvasAt(cam, 1.5, 200, 100);
    expect(z.scale).toBe(1.5);
    const before = { x: (200 - cam.x) / cam.scale, y: (100 - cam.y) / cam.scale };
    const after = { x: (200 - z.x) / z.scale, y: (100 - z.y) / z.scale };
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    expect(zoomCanvasAt(cam, 100, 0, 0).scale).toBe(1.6);
    expect(zoomCanvasAt(cam, 0.01, 0, 0).scale).toBe(0.4);
    expect(zoomCanvasAt(cam, 100, 0, 0, 0.1, 8).scale).toBe(8);
    // at a limit, zooming further does not move the view
    expect(zoomCanvasAt({ x: 10, y: 10, scale: 1.6 }, 2, 300, 300)).toEqual({ x: 10, y: 10, scale: 1.6 });
  });

  it('mixes cameras linearly', () => {
    const a = { x: 0, y: 10, scale: 1 };
    const b = { x: 100, y: 30, scale: 2 };
    expect(mixCanvasCamera(a, b, 0)).toEqual(a);
    expect(mixCanvasCamera(a, b, 1)).toEqual(b);
    expect(mixCanvasCamera(a, b, 0.5)).toEqual({ x: 50, y: 20, scale: 1.5 });
  });

  it('snaps to the grid step', () => {
    expect(snapToGrid(14)).toBe(10);
    expect(snapToGrid(15)).toBe(20);
    expect(snapToGrid(-14)).toBe(-10);
    expect(snapToGrid(29, 20)).toBe(20);
  });
});

describe('canvas shapes', () => {
  it('outlines a rounded rectangle from 12 o’clock, clockwise', () => {
    expect(outlinePathFromTop(0, 0, 100, 40, 8)).toBe('M50 0H92A8 8 0 0 1 100 8V32A8 8 0 0 1 92 40H8A8 8 0 0 1 0 32V8A8 8 0 0 1 8 0Z');
    // the radius never exceeds half the shorter side, nor goes negative
    expect(outlinePathFromTop(0, 0, 100, 20, 50)).toContain('A10 10');
    expect(outlinePathFromTop(0, 0, 10, 10, -5)).toContain('A0 0');
  });

  it('splits **bold** runs from plain text', () => {
    expect(canvasTextParts('Ticket **#48213** · 3 replies')).toEqual([
      { text: 'Ticket ', bold: false },
      { text: '#48213', bold: true },
      { text: ' · 3 replies', bold: false },
    ]);
    expect(canvasTextParts('')).toEqual([]);
    expect(canvasTextParts('a ** b')).toEqual([{ text: 'a ** b', bold: false }]);
  });

  it('lets wires join untyped ports or ports of one type', () => {
    expect(canvasPortsFit('text', 'text')).toBe(true);
    expect(canvasPortsFit('text', 'image')).toBe(false);
    expect(canvasPortsFit(undefined, 'data')).toBe(true);
    expect(canvasPortsFit('data', undefined)).toBe(true);
  });

  it('gives parallel wires across one gap their own lanes, and leaves lone wires centred', () => {
    expect(canvasWireLanes([{ key: 'a', from: 'n1', x1: 0, y1: 0, x2: 100, y2: 50 }])).toEqual({ a: 0 });
    const lanes = canvasWireLanes([
      { key: 'a', from: 'n1', x1: 0, y1: 0, x2: 100, y2: 50 },
      { key: 'b', from: 'n2', x1: 0, y1: 100, x2: 100, y2: 60 },
      { key: 'c', from: 'n1', x1: 0, y1: 0, x2: 100, y2: 80 },
      { key: 'far', from: 'n3', x1: 500, y1: 0, x2: 700, y2: 0 },
    ]);
    expect(lanes.a).toBe(lanes.c);
    expect(Math.abs(lanes.a! - lanes.b!)).toBe(12);
    expect(lanes.far).toBe(0);
    expect(canvasWireLanes([])).toEqual({});
  });
});

describe('canvas node boxes', () => {
  it('bounds nodes, null for none', () => {
    expect(boundsOfNodes([])).toBeNull();
    expect(boundsOfNodes([node('a', 0, 10), node('b', 200, -20, 50, 50)])).toEqual({ x0: 0, y0: -20, x1: 250, y1: 50 });
  });

  it('reads node boxes from the world, the card offset included', () => {
    const el = (o: Record<string, unknown>) => o as unknown as HTMLElement;
    const card = el({ offsetLeft: 0, offsetTop: 24, offsetWidth: 180, offsetHeight: 60 });
    const nodes = [
      el({ offsetLeft: 10, offsetTop: 20, dataset: { canvasNode: 'a', state: 'running', shape: 'pill' }, querySelector: () => card }),
    ];
    const world = el({ querySelectorAll: () => nodes });
    expect(measureCanvasNodes(world)).toEqual([
      { key: 'a', x: 10, y: 44, w: 180, h: 60, state: 'running', pill: true },
    ]);
  });

  // Bug: without a [data-canvas-card] child the node is its own card, so its offset is added twice (x = 2 * offsetLeft).
  it.todo('reads a node with no card at its own offset, not twice it');

  it('adds offsets up to the root, stopping at a parent outside it', () => {
    const root = { contains: (n: unknown) => n === mid } as unknown as HTMLElement;
    const mid = { offsetLeft: 30, offsetTop: 40, offsetParent: root } as unknown as HTMLElement;
    const leaf = { offsetLeft: 5, offsetTop: 6, offsetWidth: 70, offsetHeight: 20, offsetParent: mid } as unknown as HTMLElement;
    expect(offsetWithin(leaf, root)).toEqual({ x: 35, y: 46, w: 70, h: 20 });
    const outside = {} as HTMLElement;
    const stray = { offsetLeft: 5, offsetTop: 6, offsetWidth: 1, offsetHeight: 1, offsetParent: outside } as unknown as HTMLElement;
    expect(offsetWithin(stray, root)).toEqual({ x: 5, y: 6, w: 1, h: 1 });
  });
});

describe('canvas minimap', () => {
  const nodes = [node('a', 0, 0), node('b', 0, 200, 100, 40, { pill: true, state: 'done' })];

  it('is null with no nodes, a zero scale or no room', () => {
    expect(canvasMinimap([], [], { x: 0, y: 0, scale: 1 }, 800, 600, 136, 132)).toBeNull();
    expect(canvasMinimap(nodes, [], { x: 0, y: 0, scale: 0 }, 800, 600, 136, 132)).toBeNull();
    expect(canvasMinimap(nodes, [], { x: 0, y: 0, scale: 1 }, 800, 600, 0, 0)).toBeNull();
  });

  it('fits the world and the view inside the map, frame never clipped', () => {
    const m = canvasMinimap(nodes, [], { x: 400, y: 300, scale: 1 }, 800, 600, 136, 132)!;
    expect(m.all).toBe(true);
    expect(m.frame.x).toBeGreaterThanOrEqual(8 - 0.1);
    expect(m.frame.y).toBeGreaterThanOrEqual(8 - 0.1);
    expect(m.frame.x + m.frame.w).toBeLessThanOrEqual(128 + 0.1);
    expect(m.frame.y + m.frame.h).toBeLessThanOrEqual(124 + 0.1);
    // world → map → world
    const wx = (m.frame.x - m.ox) / m.scale;
    expect(wx).toBeCloseTo(-400, 0);
    expect(m.nodes[1]).toMatchObject({ key: 'b', state: 'done' });
    expect(m.nodes[1]!.r).toBeCloseTo(m.nodes[1]!.h / 2);
    expect(m.nodes[0]!.r).toBeLessThanOrEqual(2.5);
    expect(m.veil).toMatch(/^M0 0H136V132H0Z M/);
  });

  it('veils what is out of view and draws links between known nodes', () => {
    const m = canvasMinimap(nodes, [{ from: 'a', to: 'b', state: 'reached' }, { from: 'a', to: 'ghost' }], { x: 0, y: 0, scale: 1.6 }, 100, 100, 136, 132)!;
    expect(m.all).toBe(false);
    expect(m.links).toHaveLength(1);
    expect(m.links[0]).toMatchObject({ key: 'a>b', state: 'reached' });
    expect(m.links[0]!.d).toMatch(/^M[\d.]+ [\d.]+V[\d.]+H[\d.]+V[\d.]+$/);
    // tiny nodes keep a minimum size
    const tiny = canvasMinimap([node('t', 0, 0, 1, 1), node('u', 5000, 5000, 1, 1)], [], { x: 0, y: 0, scale: 1 }, 100, 100, 136, 132)!;
    expect(tiny.nodes[0]!.w).toBe(6);
    expect(tiny.nodes[0]!.h).toBe(3.5);
  });
});
