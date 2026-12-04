import { TaStore, taReducedMotion } from '../textAreas/store';

/** One field the form checks: `check` returns the message, or '' when the value is fine. */
export interface FormFieldDef {
  key: string;
  /** The label the field wears; the summary chip uses `short` when given. */
  label: string;
  short?: string;
  check: (value: string) => string;
}

export interface FormSummaryItem {
  key: string;
  short: string;
  /** Fixed since the summary opened: the chip ticks green, then drops out. */
  fixed: boolean;
}

export interface FormSummary {
  total: number;
  items: FormSummaryItem[];
  left: number;
  /** Every field is fixed: the heading says so, then the banner folds away. */
  done: boolean;
}

export type FormStatus = 'idle' | 'sending' | 'sent';

export interface FormSnapshot {
  values: Record<string, string>;
  errors: Record<string, string>;
  submitted: boolean;
  summary: FormSummary | null;
  status: FormStatus;
  /** Bumps on every submit that fails, so the view can move focus to the summary once. */
  failedSubmits: number;
}

export const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i;

/** "Enter your first name", with the field's own wording. */
export const formMissing = (label: string) => `Enter your ${label.toLowerCase()}`;
export const formEmailCheck = (v: string, req: boolean, label = 'Email address') => {
  const t = v.trim();
  if (!t) return req ? formMissing(label) : '';
  return EMAIL_RE.test(t) ? '' : 'Enter an email address like name@company.com';
};
export const formTextCheck = (label: string, req: boolean) => (v: string) => (req && !v.trim() ? formMissing(label) : '');
export const formMaxCheck = (max: number, req = false, miss = 'Write a short message') => (v: string) =>
  req && !v.trim() ? miss : v.length > max ? `Keep it under ${max.toLocaleString('en-US')} characters, it is ${(v.length - max).toLocaleString('en-US')} over` : '';

const cap = (t: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
const lc1 = (t: string) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
const SHORT: Record<string, string> = { 'Email address': 'Email', 'Your name': 'Name', 'Street address': 'Address', 'Town or city': 'Town' };
export const formShort = (f: Pick<FormFieldDef, 'label' | 'short'>) => f.short ?? SHORT[f.label] ?? cap(f.label.replace(/\?$/, ''));
/** The accessible name of a summary chip: "Go to Email, enter your email address". */
export const formChipLabel = (item: FormSummaryItem, error: string) => (item.fixed ? `${item.short}, fixed` : `Go to ${item.short}, ${lc1(error)}`);
export const formSummaryTitle = (s: FormSummary) =>
  s.done ? (s.total === 1 ? 'Field fixed' : 'All fields fixed') : s.left === 1 ? 'One field needs a look' : `${s.left} fields need a look`;

/**
 * Errors show after you leave a field you typed in, or after Send; a summary lists every field
 * that failed, ticks each as it is fixed, drops fixed chips and folds away when the last one is
 * fixed. Nothing typed is ever cleared. Plain TypeScript: React and Vue render the snapshot.
 */
export class FormEngine extends TaStore<FormSnapshot> {
  private had = new Set<string>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private dropped = new Set<string>();
  private gen = 0;

  constructor(
    private fields: readonly FormFieldDef[],
    initial: Record<string, string> = {},
  ) {
    super({ values: Object.fromEntries(fields.map((f) => [f.key, initial[f.key] ?? ''])), errors: {}, submitted: false, summary: null, status: 'idle', failedSubmits: 0 });
    fields.forEach((f) => (initial[f.key] ?? '').trim() && this.had.add(f.key));
  }

  private def(key: string) {
    return this.fields.find((f) => f.key === key);
  }

  /**
   * Swaps the fields the form checks (a topic changed, or a step finished). Values stay, so shared fields
   * keep what was typed; errors and the summary of the fields that left are dropped. Backward compatible:
   * a form that never calls it behaves as before.
   */
  setFields(fields: readonly FormFieldDef[]) {
    this.fields = fields;
    const keep = new Set(fields.map((f) => f.key));
    const values = { ...this.state.values };
    fields.forEach((f) => {
      if (!(f.key in values)) values[f.key] = '';
    });
    const errors = Object.fromEntries(Object.entries(this.state.errors).filter(([k]) => keep.has(k)));
    this.dropped.clear();
    this.gen += 1;
    this.dispose();
    this.set({ values, errors, summary: null });
  }

  dispose() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  setValue(key: string, value: string) {
    if (value.trim()) this.had.add(key);
    const values = { ...this.state.values, [key]: value };
    let errors = this.state.errors;
    // an error already showing re-checks as you type: it clears the moment the value is fine
    if (errors[key]) {
      const m = this.def(key)!.check(value);
      errors = { ...errors };
      if (m) errors[key] = m;
      else delete errors[key];
    }
    this.set({ values, errors });
    this.sync();
  }

  /** Leaving a field: it is checked once something was typed in it, or after Send. */
  blur(key: string) {
    if (!this.had.has(key) && !this.state.submitted) return;
    this.setError(key, this.def(key)!.check(this.state.values[key] ?? ''));
  }

  private setError(key: string, m: string) {
    const errors = { ...this.state.errors };
    if (m) errors[key] = m;
    else delete errors[key];
    this.set({ errors });
    this.sync();
  }

  /** Checks every field; false opens the summary (the view moves focus to it). */
  submit(): boolean {
    const errors: Record<string, string> = {};
    for (const f of this.fields) {
      const m = f.check(this.state.values[f.key] ?? '');
      if (m) errors[f.key] = m;
    }
    const keys = Object.keys(errors);
    this.gen += 1;
    this.dropped.clear();
    this.dispose();
    if (!keys.length) {
      this.set({ errors, submitted: true, summary: null });
      return true;
    }
    const items = this.fields.filter((f) => errors[f.key]).map((f) => ({ key: f.key, short: formShort(f), fixed: false }));
    this.set({ errors, submitted: true, summary: { total: items.length, items, left: items.length, done: false }, failedSubmits: this.state.failedSubmits + 1 });
    return false;
  }

  /** Keeps the summary in step with the errors: ticks, drops and folds. */
  private sync() {
    const s = this.state.summary;
    if (!s) return;
    const reduced = taReducedMotion();
    const gen = this.gen;
    const items = s.items.map((it) => {
      const bad = !!this.state.errors[it.key];
      if (bad && this.dropped.has(it.key)) this.dropped.delete(it.key);
      return { ...it, fixed: !bad };
    });
    // a field that broke again after being dropped comes back as a chip
    const left = items.filter((i) => !i.fixed).length;
    const done = left === 0;
    this.set({ summary: { total: s.total, items, left, done } });
    items.forEach((it) => {
      if (it.fixed && !this.dropped.has(it.key)) {
        this.dropped.add(it.key);
        this.later(() => {
          if (gen !== this.gen || !this.state.summary || !this.dropped.has(it.key) || this.state.errors[it.key]) return;
          const cur = this.state.summary;
          this.set({ summary: { ...cur, items: cur.items.filter((x) => x.key !== it.key) } });
        }, reduced ? 400 : 900);
      }
    });
    if (done) {
      this.later(() => {
        if (gen !== this.gen || this.state.summary?.left) return;
        this.set({ summary: null });
      }, reduced ? 300 : 1000);
    }
  }

  /** Sending works in place: the button holds its width and shows a spinner, then the form is "sent". */
  async send(ms = 1400): Promise<void> {
    this.set({ status: 'sending' });
    await new Promise<void>((r) => this.later(r, taReducedMotion() ? 300 : ms));
    this.set({ status: 'sent' });
  }

  reset(initial: Record<string, string> = {}) {
    this.dispose();
    this.had.clear();
    this.dropped.clear();
    this.gen += 1;
    this.fields.forEach((f) => (initial[f.key] ?? '').trim() && this.had.add(f.key));
    this.set({ values: Object.fromEntries(this.fields.map((f) => [f.key, initial[f.key] ?? ''])), errors: {}, submitted: false, summary: null, status: 'idle' });
  }
}

/** "Tuesday 11 November": the next working day after `from` (weekends skipped), in en-GB wording. */
export function formNextWorkday(from: Date, locale = 'en-GB'): string {
  const d = new Date(from);
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
}
/** "09:41". */
export const formClock = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
