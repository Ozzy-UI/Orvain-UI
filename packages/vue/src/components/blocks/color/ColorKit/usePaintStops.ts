import { reactive, watch } from 'vue';
import {
  type GradientStop,
  type GradientType,
  enDataColor,
  gradientCss,
  hsvaCss,
  hsvaHex,
  moveStop,
  patchStop,
  removeStop,
  stopAt,
  stopsFromColours,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, type ColorRootApi } from './colorRoot';
import type { ColorModel } from './useColorModel';

export type PaintType = 'solid' | GradientType;

export interface PaintState {
  type: PaintType;
  stops: GradientStop[];
  cur: number;
  fresh: number | undefined;
}

/** Paint type + stops, bound to one colour model (the picked stop). */
export function usePaintStops(model: ColorModel, initial?: { type?: PaintType; stops?: string[] }, api: ColorRootApi = useColorRoot()) {
  const t = useMessages(enDataColor);
  const { say } = api;
  const stops0 = stopsFromColours(initial?.stops ?? ['#EBF2FF', '#005CF8']);
  const state = reactive<PaintState>({ type: initial?.type ?? 'linear', stops: stops0, cur: (stops0[stops0.length - 1] as GradientStop).id, fresh: undefined });
  let lastSync = '';

  // The model follows the picked stop; edits to the model write back to that stop.
  watch(
    () => model.c,
    () => {
      const s = state.stops.find((x) => x.id === state.cur);
      if (!s) return;
      const key = `${state.cur}|${hsvaHex(model.c)}|${model.c.a.toFixed(2)}`;
      if (key === lastSync) return;
      lastSync = key;
      if (model.src === 'stop' || model.src === 'init') return;
      state.stops = patchStop(state.stops, state.cur, { hex: hsvaHex(model.c), a: model.c.a >= 0.995 ? 1 : +model.c.a.toFixed(2) });
    },
  );
  const follow = (s: GradientStop) => {
    lastSync = `${s.id}|${s.hex}|${s.a.toFixed(2)}`;
    model.setHex(s.hex, s.a, 'stop');
  };
  const typeKey = { solid: 'solid', linear: 'linearGradient', radial: 'radialGradient', conic: 'conicGradient' } as const;
  return {
    state,
    setType: (type: PaintType) => {
      state.type = type;
      say(t(`data.color.${typeKey[type]}`));
    },
    select: (id: number) => {
      const s = state.stops.find((x) => x.id === id);
      if (!s) return;
      state.cur = id;
      follow(s);
    },
    move: (id: number, at: number) => {
      state.stops = moveStop(state.stops, id, at);
    },
    add: (at: number): number => {
      const s = stopAt(state.stops, at);
      state.stops = [...state.stops, s];
      state.cur = s.id;
      state.fresh = s.id;
      follow(s);
      say(t('data.color.stopAddedAt', { at: s.at, hex: s.hex }));
      return s.id;
    },
    remove: (id: number): boolean => {
      const r = removeStop(state.stops, id);
      if (!r) {
        say(t('data.color.needTwoStops'));
        return false;
      }
      state.stops = r.stops;
      state.cur = r.cur;
      const next = r.stops.find((x) => x.id === r.cur);
      if (next) follow(next);
      say(t('data.color.stopRemoved', { count: r.stops.length }));
      return true;
    },
    css: (type: GradientType = state.type === 'solid' ? 'linear' : (state.type as GradientType), angle = 135) => gradientCss({ type, angle, space: 'srgb', stops: state.stops }),
    fill: () => (state.type === 'solid' ? hsvaCss(model.c) : gradientCss({ type: state.type, angle: 135, space: 'srgb', stops: state.stops })),
  };
}
export type PaintApi = ReturnType<typeof usePaintStops>;
