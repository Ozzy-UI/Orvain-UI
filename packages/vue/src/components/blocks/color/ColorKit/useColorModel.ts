import { onBeforeUnmount, shallowRef } from 'vue';
import { type Hsva, type Rgb, colorFromHex, hsvaCss, hsvaHex, hsvaRgb, hsvaWithHex, hsvaWithRgb } from '@orvain/utils';
const DWELL_800_MS = 800;

export type ColorSource = 'init' | 'area' | 'hue' | 'alpha' | 'field' | 'pct' | 'swatch' | 'drop' | 'stop' | 'ext' | 'ui' | 'tone' | 'clear';

export interface ColorModel {
  /** The colour (hue 0-360; saturation, brightness, opacity 0-1). Reading it in a template or computed tracks changes. */
  readonly c: Hsva;
  /** Where the last change came from, so the field does not rewrite the text being typed. */
  readonly src: ColorSource;
  /** Counts commits (pointer released, Enter, blur, a swatch picked). */
  readonly commits: number;
  readonly lastCommit: ColorSource;
  readonly rgb: Rgb;
  readonly hex: string;
  css: (a?: number) => string;
  set: (p: Partial<Hsva>, src?: ColorSource) => void;
  setRgb: (rgb: Rgb, a: number | null, src?: ColorSource, hue?: number) => void;
  setHex: (hex: string, a?: number | null, src?: ColorSource) => void;
  commit: (src?: ColorSource) => void;
  commitSoon: () => void;
}

/** One colour, many views: the HSV state plus a commit counter. Internal to the colour blocks. */
export function useColorModel(initial: { hex: string; a?: number }, on?: { change?: (c: Hsva, src: ColorSource) => void; commit?: (c: Hsva, src: ColorSource) => void }): ColorModel {
  const state = shallowRef({ c: colorFromHex(initial.hex, initial.a ?? 1), src: 'init' as ColorSource });
  const commits = shallowRef({ n: 0, src: 'init' as ColorSource });
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));
  const put = (c: Hsva, src: ColorSource) => {
    state.value = { c, src };
    on?.change?.(c, src);
  };
  const commit = (src: ColorSource = 'ui') => {
    clearTimeout(timer);
    commits.value = { n: commits.value.n + 1, src };
    on?.commit?.(state.value.c, src);
  };
  return {
    get c() { return state.value.c; },
    get src() { return state.value.src; },
    get commits() { return commits.value.n; },
    get lastCommit() { return commits.value.src; },
    get rgb() { return hsvaRgb(state.value.c); },
    get hex() { return hsvaHex(state.value.c); },
    css: (a?: number) => hsvaCss(state.value.c, a),
    set: (p, src = 'ui') => put({ ...state.value.c, ...p }, src),
    setRgb: (rgb, a, src = 'ui', hue) => put(hsvaWithRgb(state.value.c, rgb, a, hue), src),
    setHex: (hex, a = null, src = 'ui') => put(hsvaWithHex(state.value.c, hex, a), src),
    commit,
    commitSoon: () => {
      clearTimeout(timer);
      timer = setTimeout(() => commit(), DWELL_800_MS);
    },
  };
}
