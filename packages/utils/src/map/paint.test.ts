import { afterEach, describe, expect, it, vi } from 'vitest';
import { equalEarth } from './geo';
import { paintMapDots } from './paint';

type Dot = { x: number; y: number; r: number; fill: string; alpha: number };

/** A 2D context that records the dots, and a land mask that is solid where `solid(x, y)`. */
function fakeCanvas(solid: (x: number, y: number) => boolean) {
  const dots: Dot[] = [];
  let at = { x: 0, y: 0, r: 0 };
  const ctx = {
    fillStyle: '',
    globalAlpha: 1,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: (x: number, y: number, r: number) => {
      at = { x, y, r };
    },
    fill() {
      dots.push({ ...at, fill: this.fillStyle, alpha: this.globalAlpha });
    },
  };
  const canvas = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
  const mask = {
    width: 0,
    height: 0,
    getContext: () => ({
      fillStyle: '',
      globalCompositeOperation: '',
      fill: vi.fn(),
      getImageData(_x: number, _y: number, w: number, h: number) {
        const data = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[(y * w + x) * 4 + 3] = solid(x, y) ? 255 : 0;
        return { data };
      },
    }),
  };
  vi.stubGlobal('document', { createElement: () => mask });
  vi.stubGlobal('Path2D', class {});
  return { canvas, ctx, dots };
}

afterEach(() => vi.unstubAllGlobals());

const proj = equalEarth(30, [60, 40]);
const base = { land: [], dot: 'grey', accent: 'blue' };

describe('dot map painting', () => {
  it('sizes the canvas for the device pixel ratio, capped at 2', () => {
    const { canvas, ctx } = fakeCanvas(() => true);
    vi.stubGlobal('devicePixelRatio', 3);
    paintMapDots(canvas, proj, 120.4, 80, { ...base, heat: [] });
    expect([canvas.width, canvas.height]).toEqual([240, 160]);
    expect(ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
  });

  it('puts a plain dot every step px on land only', () => {
    const { canvas, dots } = fakeCanvas((x) => x < 60);
    paintMapDots(canvas, proj, 120, 80, { ...base, heat: [], step: 10 });
    // columns 5..55 (6) over rows 5..75 (8)
    expect(dots).toHaveLength(48);
    expect(dots.every((d) => d.x < 60 && d.fill === 'grey' && d.alpha === 1 && d.r === 1.6)).toBe(true);
  });

  it('tints dots near heat in stronger steps the closer they are', () => {
    const { canvas, dots } = fakeCanvas(() => true);
    const near = equalEarth(300, [60, 40]);
    const hot = near.invert([65, 45]);
    paintMapDots(canvas, near, 120, 80, { ...base, heat: [{ at: hot, value: 10 }], step: 10 });
    const centre = dots.find((d) => d.x === 65 && d.y === 45)!;
    expect(centre.fill).toBe('blue');
    expect(centre.alpha).toBe(1);
    expect(centre.r).toBe(1.9);
    const far = dots.find((d) => d.x === 5 && d.y === 5)!;
    expect(far.fill).toBe('grey');
    const tinted = dots.filter((d) => d.fill === 'blue').map((d) => d.alpha);
    expect(new Set(tinted).size).toBeGreaterThan(1);
  });

  it('stops quietly without a 2D context or without Path2D', () => {
    const none = { width: 0, height: 0, getContext: () => null } as unknown as HTMLCanvasElement;
    paintMapDots(none, proj, 0, 0, { ...base, heat: [] });
    expect([none.width, none.height]).toEqual([1, 1]);
    const { canvas, dots } = fakeCanvas(() => true);
    vi.stubGlobal('Path2D', undefined);
    paintMapDots(canvas, proj, 50, 50, { ...base, heat: [] });
    expect(dots).toEqual([]);
  });
});
