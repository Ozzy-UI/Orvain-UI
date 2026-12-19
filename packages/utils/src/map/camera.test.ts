import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGeoMapCamera, type GeoMapCamera } from './camera';

const close = (a: number[], b: number[], digits = 6) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, digits));
const still = () => {
  const matchMedia = (q: string) => ({ matches: /reduce/.test(q) });
  vi.stubGlobal('matchMedia', matchMedia);
  vi.stubGlobal('window', { matchMedia });
};

let cams: GeoMapCamera[] = [];
const make = (...a: Parameters<typeof createGeoMapCamera>) => {
  const c = createGeoMapCamera(...a);
  cams.push(c);
  return c;
};
afterEach(() => {
  cams.forEach((c) => c.destroy());
  cams = [];
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('globe camera', () => {
  beforeEach(still);

  it('has no projection until it has a size, then centres the view on the origin', () => {
    const c = make({ appearance: 'globe' });
    expect(c.globe()).toBeNull();
    expect(c.flat()).toBeNull();
    c.resize(800, 600);
    expect(c.width).toBe(800);
    expect(c.view).toEqual({ x: 12, y: 38, k: 1 });
    close(c.project([12, 38])!, [400, 300]);
    expect(c.globe()!.scale).toBeCloseTo(Math.min(600 * 0.56, 800 * 0.42));
    c.setOrigin([0.25, 0.5]);
    close(c.project([12, 38])!, [200, 300]);
  });

  it('round-trips the near side, hides the far side unless projected through', () => {
    const c = make({ appearance: 'globe', view: { x: 0, y: 0 } });
    c.resize(800, 600);
    close(c.invert(c.project([20, 10])!)!, [20, 10], 6);
    expect(c.project([180, 0])).toBeNull();
    expect(c.projectThrough([180, 0])).toHaveLength(2);
    expect(c.invert([0, 0])).toBeNull();
  });

  it('keeps latitude within ±70 and zoom within its limits', () => {
    const c = make({ appearance: 'globe' });
    c.resize(800, 600);
    c.set({ y: 89, k: 10 });
    expect(c.view.y).toBe(70);
    expect(c.view.k).toBe(1.9);
    expect(c.canZoomIn).toBe(false);
    c.set({ y: -89, k: 0 });
    expect(c.view).toMatchObject({ y: -70, k: 0.75 });
    expect(c.canZoomOut).toBe(false);
    c.set({ x: 500 });
    expect(c.view.x).toBe(500);
  });

  it('zooms in steps, then home goes back', () => {
    const c = make({ appearance: 'globe', zoomStep: 1.5 });
    c.resize(800, 600);
    expect(c.atHome).toBe(true);
    c.zoomIn();
    expect(c.view.k).toBeCloseTo(1.5);
    expect(c.atHome).toBe(false);
    c.zoomOut();
    c.zoomOut();
    expect(c.view.k).toBeCloseTo(0.75);
    c.home();
    expect(c.view).toEqual({ x: 12, y: 38, k: 1 });
    expect(c.atHome).toBe(true);
  });

  it('turns by drag and arrow keys, slower when zoomed in', () => {
    const c = make({ appearance: 'globe', view: { x: 0, y: 0 } });
    c.resize(800, 600);
    c.dragStart();
    c.dragTo(100, 0);
    expect(c.view.x).toBeCloseTo(-28);
    c.dragTo(0, 1000);
    expect(c.view).toMatchObject({ x: 0, y: 70 });
    c.set({ x: 0, y: 0, k: 1.4 });
    c.panBy(100, 0);
    expect(c.view.x).toBeCloseTo(20);
  });

  it('frames two places at their great-circle midpoint and several by their mean, across ±180°', () => {
    const c = make({ appearance: 'globe' });
    c.resize(800, 600);
    close([c.frame([[-10, 0], [10, 0]]).x], [0]);
    expect(c.frame([[0, 80], [0, 89]]).y).toBe(60);
    expect(c.frame([[0, 0], [0, 0]], { nudge: 10 }).y).toBeCloseTo(-10);
    const m = c.frame([
      [170, 0],
      [-170, 0],
      [180, 0],
    ]);
    expect(Math.abs(m.x)).toBeCloseTo(180);
    expect(c.frame([])).toEqual({ x: 12, y: 38, k: 1 });
    c.fit([[40, 10], [50, 10]]);
    expect(c.view.x).toBeCloseTo(45, 0);
  });
});

describe('globe flights', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(performance, 'now').mockImplementation(() => Date.now());
  });

  it('eases over time, turning the short way round the antimeridian, then calls done', () => {
    const c = make({ appearance: 'globe', view: { x: 170, y: 0 } });
    c.resize(800, 600);
    const done = vi.fn();
    const seen: number[] = [];
    c.subscribe(() => seen.push(c.view.x));
    c.fly({ x: -170 }, 800, done);
    expect(c.target.x).toBe(-170);
    vi.advanceTimersByTime(400);
    expect(c.view.x).toBeGreaterThan(170);
    expect(c.view.x).toBeLessThan(190);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(800);
    expect(done).toHaveBeenCalledTimes(1);
    expect(seen.every((x) => x >= 170 && x <= 190)).toBe(true);
    expect((((c.view.x + 180) % 360) + 360) % 360 - 180).toBeCloseTo(-170);
  });

  it('jumps without a size, with ms 0, or when a set interrupts', () => {
    const c = make({ appearance: 'globe' });
    const done = vi.fn();
    c.fly({ x: 50 }, 800, done);
    expect(c.view.x).toBe(50);
    expect(done).toHaveBeenCalled();
    c.resize(800, 600);
    c.fly({ x: 60 }, 0);
    expect(c.view.x).toBe(60);
    c.fly({ x: 100 }, 800);
    vi.advanceTimersByTime(100);
    c.set({ x: 0 });
    vi.advanceTimersByTime(2000);
    expect(c.view.x).toBe(0);
  });
});

describe('flat camera', () => {
  beforeEach(still);

  it('round-trips places at any zoom and has a zoom-1 base', () => {
    const c = make({ appearance: 'flat' });
    c.resize(1000, 600);
    const base = c.flatBase()!;
    expect(c.flat()!.scale).toBeCloseTo(base.scale);
    c.set({ k: 2.5, x: -800, y: -400 });
    close(c.invert(c.project([-0.13, 51.5])!)!, [-0.13, 51.5], 4);
    expect(c.flat()!.scale).toBeCloseTo(base.scale * 2.5);
    expect(c.globe()).toBeNull();
    expect(c.flat({ x: 0, y: 0, k: 1 })!.scale).toBeCloseTo(base.scale);
  });

  it('keeps the map covering the frame: no pan at zoom 1, bounded pan when zoomed', () => {
    const c = make({ appearance: 'dots' });
    c.resize(1000, 600);
    c.set({ x: 300, y: -300 });
    expect(c.view).toEqual({ x: 0, y: 0, k: 1 });
    c.set({ k: 2, x: -5000, y: 5000 });
    expect(c.view).toEqual({ k: 2, x: -1000, y: 0 });
    c.set({ k: 99 });
    expect(c.view.k).toBe(5);
    c.dragStart();
    c.dragTo(-99999, -99999);
    expect(c.view).toMatchObject({ x: -4000, y: -2400 });
    c.panBy(-50, -50);
    expect(c.view).toMatchObject({ x: -3950, y: -2350 });
  });

  it('zooms around the pointer, keeping the place under it still', () => {
    const c = make({ appearance: 'flat' });
    c.resize(1000, 600);
    const under = c.invert([300, 200])!;
    c.zoomBy(2, [300, 200]);
    expect(c.view.k).toBe(2);
    close(c.invert([300, 200])!, under, 6);
    c.zoomOut();
    c.zoomOut();
    expect(c.view.k).toBe(1);
    expect(c.canZoomOut).toBe(false);
    expect(c.canZoomIn).toBe(true);
  });

  it('frames points in the share of the view, between zoom 1 and maxZoom', () => {
    const c = make({ appearance: 'flat' });
    c.resize(1000, 600);
    const near = c.frame([
      [2.3, 48.8],
      [4.9, 52.4],
    ]);
    expect(near.k).toBe(2.6);
    expect(c.frame([[2.3, 48.8], [4.9, 52.4]], { maxZoom: 1.5 }).k).toBe(1.5);
    expect(c.frame([[-150, 60], [150, -40]]).k).toBe(1);
    const off = c.frame([[2.3, 48.8], [4.9, 52.4]], { maxZoom: 2, offset: [10, 0] });
    expect(off.x - c.frame([[2.3, 48.8], [4.9, 52.4]], { maxZoom: 2 }).x).toBeCloseTo(10);
    // the framed points land near the middle
    c.fit([[2.3, 48.8], [4.9, 52.4]], { maxZoom: 2 });
    const mid = c.project([3.6, 50.6])!;
    expect(Math.abs(mid[0] - 500)).toBeLessThan(30);
    expect(Math.abs(mid[1] - 300)).toBeLessThan(30);
  });
});

describe('plan camera', () => {
  beforeEach(still);

  it('fits the plan on the first size and stays fitted while at home', () => {
    const c = make({ appearance: 'plan', size: [1000, 600] });
    c.resize(500, 300);
    expect(c.view).toEqual({ x: 500, y: 300, k: 0.5 });
    expect(c.homeZoom).toBe(0.5);
    expect(c.viewBox()).toEqual([0, 0, 1000, 600]);
    c.resize(1000, 600);
    expect(c.view.k).toBe(1);
    c.resize(1000, 600);
    expect(c.version).toBeGreaterThan(0);
  });

  it('keeps its zoom where the starting view asks, and limits relative to the fit', () => {
    const c = make({ appearance: 'plan', size: [1000, 600], view: { k: 1.2 } });
    c.resize(500, 300);
    expect(c.view.k).toBe(1.2);
    c.set({ k: 10 });
    expect(c.view.k).toBe(1.5);
    c.set({ k: 0.01 });
    expect(c.view.k).toBe(0.5);
  });

  it('keeps the plan in view: no pan when it fits, edges when zoomed', () => {
    const c = make({ appearance: 'plan', size: [1000, 600] });
    c.resize(500, 300);
    c.set({ x: 0, y: 0 });
    expect(c.view).toMatchObject({ x: 500, y: 300 });
    c.set({ k: 1.5, x: 0, y: 9999 });
    expect(c.view.x).toBeCloseTo(500 / 3);
    expect(c.view.y).toBeCloseTo(600 - 100);
    c.dragStart();
    c.dragTo(30, 0);
    expect(c.view.x).toBeCloseTo(500 / 3);
    c.dragTo(-30, 0);
    expect(c.view.x).toBeCloseTo(500 / 3 + 20);
  });

  it('frames points with padding and the inset', () => {
    const c = make({ appearance: 'plan', size: [1000, 600] });
    c.resize(500, 300);
    expect(c.frame([[100, 100], [300, 200]])).toEqual({ x: 200, y: 150, k: 1.5 });
    const loose = c.frame([[100, 100], [900, 500]], { padding: 0 });
    expect(loose.k).toBeCloseTo(0.625);
    expect(c.frame([[400, 300]]).k).toBe(1.5);
    c.setInset({ left: 100 });
    c.set({ x: 500, y: 300, k: 0.5 });
    close(c.project([500, 300])!, [300, 150]);
    close(c.invert([300, 150])!, [500, 300]);
  });
});

describe('area camera', () => {
  beforeEach(still);

  it('starts at the plan centre, zooms at the pointer and does not clamp the pan', () => {
    const c = make({ appearance: 'area', size: [1000, 600] });
    c.resize(800, 600);
    expect(c.view).toEqual({ x: 500, y: 300, k: 1 });
    close(c.project([500, 300])!, [400, 300]);
    expect(c.projectThrough([500, 300])).toEqual(c.project([500, 300]));
    const under = c.invert([100, 100])!;
    c.zoomBy(2, [100, 100]);
    expect(c.view.k).toBe(2);
    close(c.invert([100, 100])!, under);
    c.set({ x: -9999, k: 99 });
    expect(c.view).toMatchObject({ x: -9999, k: 2.4 });
    expect(c.viewBox({ x: 0, y: 0, k: 2 })).toEqual([-200, -150, 400, 300]);
  });
});

describe('following and listeners', () => {
  beforeEach(() => {
    still();
    vi.useFakeTimers();
  });

  it('eases after followed points until stopped; a manual move stops it', () => {
    const c = make({ appearance: 'area', size: [1000, 600] });
    c.resize(800, 600);
    const pts: [number, number][] = [[200, 100], [260, 140]];
    c.follow(pts);
    expect(c.following).toBe(true);
    vi.advanceTimersByTime(100);
    const to = c.frame(pts);
    expect(c.view.x).toBeCloseTo(to.x);
    expect(c.view.y).toBeCloseTo(to.y);
    c.zoomIn();
    expect(c.following).toBe(false);
    c.follow(pts);
    c.follow(null);
    expect(c.following).toBe(false);
    c.follow(pts);
    c.stop();
    expect(c.following).toBe(false);
  });

  it('notifies subscribers until they leave or the camera is destroyed', () => {
    const c = make({ appearance: 'flat' });
    const fn = vi.fn();
    const off = c.subscribe(fn);
    c.resize(400, 300);
    c.setInset({ top: 10 });
    c.setOrigin([0.5, 0.5]);
    expect(fn).toHaveBeenCalledTimes(2);
    off();
    c.set({ k: 2 });
    expect(fn).toHaveBeenCalledTimes(2);
    const g = vi.fn();
    c.subscribe(g);
    c.destroy();
    c.set({ k: 3 });
    expect(g).not.toHaveBeenCalled();
  });
});
