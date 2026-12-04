import { TaStore, taReducedMotion } from './store';

export type TaFileKind = 'pdf' | 'doc' | 'img' | 'link' | 'fig' | 'voice' | 'zip' | 'code' | 'web' | 'file';

/** A file, link or frame that can be attached (a recent file, or one the person picks). */
export interface TaFileSource {
  /** Stable key; a source already attached is not offered again. */
  key: string;
  name: string;
  kind: TaFileKind;
  /** Bytes; 0 for links and frames. */
  size: number;
  /** Image URL for a picture. */
  src?: string | undefined;
  /** What it weighs in the model's context (tokens), for the context strip. */
  tokens?: number | undefined;
}

export interface TaAttachment extends TaFileSource {
  id: string;
  /** Upload finished. */
  done: boolean;
  /** 0–1 while uploading. */
  progress: number;
  /** Voice notes: seconds, and the bars of the wave. */
  seconds?: number | undefined;
  bars?: number[] | undefined;
}

export interface TaAttachState {
  items: TaAttachment[];
}

/** "2.4 MB", "380 KB". */
export const taSizeText = (b: number) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
export const taExtText = (f: Pick<TaFileSource, 'kind' | 'name'>) =>
  f.kind === 'fig' ? 'Figma frame' : f.kind === 'link' ? 'Link' : f.kind === 'web' ? 'Web' : (f.name.split('.').pop() || '').toUpperCase();
/** 8,000 → "8K", 1,200,000 → "1.2M". */
export const taTokensText = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));

/**
 * The attachments of a composer: each one uploads with a progress (send waits
 * for them), a voice note is one more kind, and removing is by id.
 */
export class TaAttachments extends TaStore<TaAttachState> {
  private timers = new Map<string, ReturnType<typeof setInterval>>();
  // Ids count per store, so a server render and its hydration agree.
  private n = 0;
  private uid(p: string) {
    this.n += 1;
    return `${p}${this.n}`;
  }

  constructor(initial: readonly TaFileSource[] = []) {
    super({ items: [] });
    initial.forEach((f) => this.add(f, true));
  }

  get items() {
    return this.state.items;
  }
  get busy() {
    return this.state.items.some((x) => !x.done);
  }
  get hasVoice() {
    return this.state.items.some((x) => x.kind === 'voice');
  }
  has(key: string) {
    return this.state.items.some((x) => x.key === key);
  }

  add(file: TaFileSource, instant = false): TaAttachment {
    const item: TaAttachment = { ...file, id: this.uid('att'), done: instant, progress: instant ? 1 : 0 };
    this.set({ items: [...this.state.items, item] });
    if (!instant) this.upload(item);
    return item;
  }

  private upload(item: TaAttachment) {
    if (taReducedMotion()) {
      this.patch(item.id, { done: true, progress: 1 });
      return;
    }
    const dur = 900 + Math.min(1500, (item.size || 4e5) / 1800);
    const t0 = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      if (p >= 1) {
        clearInterval(timer);
        this.timers.delete(item.id);
        this.patch(item.id, { done: true, progress: 1 });
      } else this.patch(item.id, { progress: 1 - Math.pow(1 - p, 2) });
    }, 60);
    this.timers.set(item.id, timer);
  }

  addVoice(seconds: number, bars: number[]): TaAttachment {
    const item: TaAttachment = { id: this.uid('voice'), key: this.uid('v'), name: 'Voice note', kind: 'voice', size: 0, done: true, progress: 1, seconds, bars, tokens: seconds * 40 };
    this.set({ items: [...this.state.items, item] });
    return item;
  }

  private patch(id: string, p: Partial<TaAttachment>) {
    this.set({ items: this.state.items.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  }

  remove(id: string): TaAttachment | undefined {
    const it = this.state.items.find((x) => x.id === id);
    if (!it) return undefined;
    const t = this.timers.get(id);
    if (t) clearInterval(t);
    this.timers.delete(id);
    this.set({ items: this.state.items.filter((x) => x.id !== id) });
    return it;
  }

  clear() {
    this.timers.forEach((t) => clearInterval(t));
    this.timers.clear();
    this.set({ items: [] });
  }

  dispose() {
    this.timers.forEach((t) => clearInterval(t));
    this.timers.clear();
  }

  /** A file the person picked or dropped: an image shows its own picture. */
  addReal(file: File, tokens?: number): Promise<TaAttachment> {
    const img = /^image\//.test(file.type);
    const base: TaFileSource = {
      key: this.uid('f'),
      name: file.name,
      kind: img ? 'img' : /pdf/.test(file.type) ? 'pdf' : 'doc',
      size: file.size,
      tokens: tokens ?? Math.round(file.size / 40),
    };
    if (!img || typeof FileReader === 'undefined') return Promise.resolve(this.add(base));
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(this.add({ ...base, src: String(r.result) }));
      r.onerror = () => resolve(this.add(base));
      r.readAsDataURL(file);
    });
  }
}
