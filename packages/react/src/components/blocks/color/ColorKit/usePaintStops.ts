import { useEffect, useRef, useState } from 'react';
import { type GradientStop, type GradientType, enDataColor, gradientCss, hsvaCss, hsvaHex, patchStop, removeStop, stopAt, stopsFromColours, moveStop } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot } from './ColorRoot';
import type { ColorModel } from './useColorModel';

export type PaintType = 'solid' | GradientType;

export interface PaintState {
  type: PaintType;
  stops: GradientStop[];
  cur: number;
}

/** Paint type + stops, bound to one colour model (the picked stop). */
export function usePaintStops(model: ColorModel, initial?: { type?: PaintType; stops?: string[] }) {
  const t = useMessages(enDataColor);
  const { say } = useColorRoot();
  const [state, setState] = useState<PaintState>(() => {
    const stops = stopsFromColours(initial?.stops ?? ['#EBF2FF', '#005CF8']);
    return { type: initial?.type ?? 'linear', stops, cur: (stops[stops.length - 1] as GradientStop).id };
  });
  const [fresh, setFresh] = useState<number | undefined>();
  const ref = useRef(state);
  ref.current = state;
  const lastSync = useRef('');

  // The model follows the picked stop; edits to the model write back to that stop.
  useEffect(() => {
    const s = ref.current.stops.find((x) => x.id === ref.current.cur);
    if (!s) return;
    const key = `${ref.current.cur}|${hsvaHex(model.c)}|${model.c.a.toFixed(2)}`;
    if (key === lastSync.current) return;
    lastSync.current = key;
    if (model.src === 'stop' || model.src === 'init') return;
    setState((p) => ({ ...p, stops: patchStop(p.stops, p.cur, { hex: hsvaHex(model.c), a: model.c.a >= 0.995 ? 1 : +model.c.a.toFixed(2) }) }));
  }, [model.c, model.src]);

  const select = (id: number) => {
    const s = ref.current.stops.find((x) => x.id === id);
    if (!s) return;
    lastSync.current = `${id}|${s.hex}|${s.a.toFixed(2)}`;
    setState((p) => ({ ...p, cur: id }));
    model.setHex(s.hex, s.a, 'stop');
  };
  const api = {
    state,
    fresh,
    setType: (type: PaintType) => {
      setState((p) => ({ ...p, type }));
      say(t(`data.color.${type === 'solid' ? 'solid' : type === 'linear' ? 'linearGradient' : type === 'radial' ? 'radialGradient' : 'conicGradient'}`));
    },
    select,
    move: (id: number, at: number) => setState((p) => ({ ...p, stops: moveStop(p.stops, id, at) })),
    add: (at: number) => {
      const s = stopAt(ref.current.stops, at);
      setState((p) => ({ ...p, stops: [...p.stops, s], cur: s.id }));
      setFresh(s.id);
      lastSync.current = `${s.id}|${s.hex}|${s.a.toFixed(2)}`;
      model.setHex(s.hex, s.a, 'stop');
      say(t('data.color.stopAddedAt', { at: s.at, hex: s.hex }));
      return s.id;
    },
    remove: (id: number) => {
      const r = removeStop(ref.current.stops, id);
      if (!r) {
        say(t('data.color.needTwoStops'));
        return false;
      }
      const next = r.stops.find((x) => x.id === r.cur);
      setState((p) => ({ ...p, stops: r.stops, cur: r.cur }));
      if (next) {
        lastSync.current = `${next.id}|${next.hex}|${next.a.toFixed(2)}`;
        model.setHex(next.hex, next.a, 'stop');
      }
      say(t('data.color.stopRemoved', { count: r.stops.length }));
      return true;
    },
    css: (type: GradientType = ref.current.type === 'solid' ? 'linear' : (ref.current.type as GradientType), angle = 135) =>
      gradientCss({ type, angle, space: 'srgb', stops: ref.current.stops }),
    fill: () => (state.type === 'solid' ? hsvaCss(model.c) : gradientCss({ type: state.type, angle: 135, space: 'srgb', stops: state.stops })),
  };
  return api;
}

export type PaintApi = ReturnType<typeof usePaintStops>;
