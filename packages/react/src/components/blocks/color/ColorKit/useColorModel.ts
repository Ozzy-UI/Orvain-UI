import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Hsva, type Rgb, colorFromHex, hsvaCss, hsvaHex, hsvaRgb, hsvaWithHex, hsvaWithRgb } from '@orvain/utils';
const DWELL_800_MS = 800;

export type ColorSource = 'init' | 'area' | 'hue' | 'alpha' | 'field' | 'pct' | 'swatch' | 'drop' | 'stop' | 'ext' | 'ui' | 'tone' | 'clear';

export interface ColorModel {
  c: Hsva;
  /** Where the last change came from, so the field does not rewrite the text being typed. */
  src: ColorSource;
  /** Counts commits (pointer released, Enter, blur, a swatch picked). */
  commits: number;
  lastCommit: ColorSource;
  rgb: Rgb;
  hex: string;
  css: (a?: number) => string;
  set: (p: Partial<Hsva>, src?: ColorSource) => void;
  setRgb: (rgb: Rgb, a: number | null, src?: ColorSource, hue?: number) => void;
  setHex: (hex: string, a?: number | null, src?: ColorSource) => void;
  commit: (src?: ColorSource) => void;
  commitSoon: () => void;
}

/** One colour, many views: the HSV state plus a commit counter. Internal to the colour blocks. */
export function useColorModel(
  initial: { hex: string; a?: number },
  on?: { change?: (c: Hsva, src: ColorSource) => void | undefined; commit?: (c: Hsva, src: ColorSource) => void },
): ColorModel {
  const [state, setState] = useState(() => ({ c: colorFromHex(initial.hex, initial.a ?? 1), src: 'init' as ColorSource }));
  const [commits, setCommits] = useState({ n: 0, src: 'init' as ColorSource });
  const ref = useRef(state.c);
  const cb = useRef(on);
  cb.current = on;
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const put = useCallback((c: Hsva, src: ColorSource) => {
    ref.current = c;
    setState({ c, src });
    cb.current?.change?.(c, src);
  }, []);
  const set = useCallback((p: Partial<Hsva>, src: ColorSource = 'ui') => put({ ...ref.current, ...p }, src), [put]);
  const setRgb = useCallback((rgb: Rgb, a: number | null, src: ColorSource = 'ui', hue?: number) => put(hsvaWithRgb(ref.current, rgb, a, hue), src), [put]);
  const setHex = useCallback((hex: string, a: number | null = null, src: ColorSource = 'ui') => put(hsvaWithHex(ref.current, hex, a), src), [put]);
  const commit = useCallback((src: ColorSource = 'ui') => {
    window.clearTimeout(timer.current);
    setCommits((x) => ({ n: x.n + 1, src }));
    cb.current?.commit?.(ref.current, src);
  }, []);
  const commitSoon = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => commit(), DWELL_800_MS);
  }, [commit]);
  return useMemo(
    () => ({
      c: state.c,
      src: state.src,
      commits: commits.n,
      lastCommit: commits.src,
      rgb: hsvaRgb(state.c),
      hex: hsvaHex(state.c),
      css: (a?: number) => hsvaCss(state.c, a),
      set,
      setRgb,
      setHex,
      commit,
      commitSoon,
    }),
    [state, commits, set, setRgb, setHex, commit, commitSoon],
  );
}
