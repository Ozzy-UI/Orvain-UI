import { TaStore, taReducedMotion } from './store';

export type TaModelMark = 'auto' | 'gpt' | 'claude' | 'gemini';

/** A model the prompt field can send to. */
export interface TaModel {
  id: string;
  name: string;
  mark: TaModelMark;
  hint: string;
  /** "1–4", "2": credits a message. */
  credits: string;
  /** Context window in tokens. */
  context: number;
  tag?: { text: string; tone: 'accent' | 'ok' | 'warn' | 'plain' } | undefined;
}

export interface TaEffort {
  id: string;
  name: string;
  hint: string;
  glyph: string;
}

/** Placeholder models for demos and tests; real names come from the product. */
export const taDefaultModels: TaModel[] = [
  { id: 'auto', name: 'Auto', mark: 'auto', hint: 'Picks the best model for each message', credits: '1–4', context: 200000, tag: { text: 'Recommended', tone: 'accent' } },
  { id: 'gpt', name: 'GPT-5.3', mark: 'gpt', hint: 'Quick general reasoning, long context', credits: '2', context: 1000000, tag: { text: 'Fast', tone: 'ok' } },
  { id: 'opus', name: 'Opus 4.8', mark: 'claude', hint: 'Deepest reasoning; slower, worth it on hard problems', credits: '4', context: 500000, tag: { text: 'Deep', tone: 'warn' } },
  { id: 'gemini', name: 'Gemini Flash', mark: 'gemini', hint: 'Cheapest and fastest for short calls', credits: '1', context: 1000000, tag: { text: 'Cheap', tone: 'plain' } },
];

export const taDefaultEfforts: TaEffort[] = [
  { id: 'quick', name: 'Quick', hint: 'Short answers, fastest', glyph: 'flash' },
  { id: 'balanced', name: 'Balanced', hint: 'The default for most questions', glyph: 'sparkles' },
  { id: 'thorough', name: 'Thorough', hint: 'Thinks longer, cites sources', glyph: 'brain' },
];

export const taDefaultCommands = [
  { id: 'summarize', name: 'Summarize', hint: 'Five bullets from the text or files', glyph: 'summary' },
  { id: 'rewrite', name: 'Rewrite', hint: 'Same meaning, plainer words', glyph: 'pen' },
  { id: 'translate', name: 'Translate', hint: 'Into any language you name', glyph: 'lang' },
  { id: 'explain', name: 'Explain code', hint: 'Line by line, with the why', glyph: 'code' },
  { id: 'table', name: 'Make a table', hint: 'From a list or loose notes', glyph: 'table' },
];

export type TaSendState = 'idle' | 'thinking' | 'streaming';

/** The reply under way: the send pill becomes "Stop esc", its ring fills, then it settles. */
export class TaSendRun extends TaStore<{ state: TaSendState; progress: number }> {
  private t1: ReturnType<typeof setTimeout> | undefined;
  private raf: ReturnType<typeof setInterval> | undefined;
  private onEnd: (() => void) | undefined;

  constructor() {
    super({ state: 'idle', progress: 0 });
  }

  get busy() {
    return this.state.state !== 'idle';
  }

  start(onEnd?: () => void) {
    this.stop(false);
    this.onEnd = onEnd;
    this.set({ state: 'thinking', progress: 0 });
    const reduced = taReducedMotion();
    this.t1 = setTimeout(
      () => {
        this.set({ state: 'streaming', progress: 0 });
        const t0 = Date.now();
        const d = reduced ? 300 : 2200;
        this.raf = setInterval(() => {
          const p = Math.min(1, (Date.now() - t0) / d);
          this.set({ progress: p });
          if (p >= 1) this.stop(true);
        }, 60);
      },
      reduced ? 200 : 900,
    );
  }

  /** Stops the reply (Escape or the pill). */
  stop(notify = true) {
    if (this.t1) clearTimeout(this.t1);
    if (this.raf) clearInterval(this.raf);
    this.t1 = undefined;
    this.raf = undefined;
    const was = this.state.state !== 'idle';
    this.set({ state: 'idle', progress: 0 });
    const cb = this.onEnd;
    this.onEnd = undefined;
    if (was && notify) cb?.();
  }

  dispose() {
    this.stop(false);
  }
}

/** Tokens the context holds: the prompt (about a quarter of its characters), the files and a fixed system share. */
export function taContextUsed(opts: { textLength: number; items: readonly { tokens?: number | undefined }[]; web: boolean }): number {
  return Math.round(opts.textLength / 4) + opts.items.reduce((a, f) => a + (f.tokens ?? 0), 0) + (opts.web ? 8000 : 0) + 2400;
}
export const taContextPercent = (used: number, cap: number) => Math.min(100, Math.max(1, Math.round((used / cap) * 100)));
