/**
 * The assistant blocks' conversation model: the turns of a thread and the
 * engine that drives one reply at a time through thinking, streaming and done.
 *
 * Blocks take `AssistantTurn[]` as a prop and emit events; this engine is the
 * optional glue between those events and a model. A `respond` function gets
 * the new turn and a `reply` sink: it reports what it is doing
 * (`activity`), each source it reads (`read`), the sources it cites (`cite`)
 * and the answer text as it streams (`write`), then calls `done()`. Stop
 * aborts `reply.signal`, keeps whatever was written and ignores anything the
 * responder sends after it.
 */

export type AssistantTurnState = 'thinking' | 'streaming' | 'done' | 'stopped';
export type AssistantRating = 'up' | 'down' | null;

/** A source the assistant read or cites. */
export interface AssistantSource {
  /** Page or document title ("Button intents"). */
  title: string;
  /** Where it lives, shown small under the title ("orvain.dev/docs/button"). */
  site: string;
  /** One line from it, shown in the citation preview. */
  excerpt?: string | undefined;
  /** Link for the source card. Without it the card only takes focus. */
  href?: string | undefined;
  /** Short type tag on the file card ("DOC", "BLK"). */
  tag?: string | undefined;
}

/** A recorded voice note: its length, a waveform and, when recorded for real, its audio. */
export interface AssistantVoiceNote {
  /** Length in seconds. */
  duration: number;
  /** Waveform heights, 0–1 (about 30 bars). */
  bars: number[];
  /** Audio to play (an object URL from the recorder). Without it playback is drawn but silent. */
  url?: string | undefined;
  /** Text of the note, when a transcriber filled it in. */
  transcript?: string | undefined;
}

/** One question and its answer. */
export interface AssistantTurn {
  id: string;
  /** The question as asked. May be empty when the turn carries only a voice note. */
  question: string;
  /** A voice note sent with the question. */
  voice?: AssistantVoiceNote | undefined;
  /** The answer so far. `[1]`, `[2]` … mark citations of `sources` (1-based). */
  answer: string;
  /** The sources the answer cites, numbered from 1 in this order. */
  sources: AssistantSource[];
  /** Every source read while researching, in order; while thinking the last one is being read. */
  reads: AssistantSource[];
  /** How many sources the research will read (draws the progress bar). */
  readTotal?: number | undefined;
  /** What the assistant is doing right now ("Searching docs and 14 blocks"). */
  activity?: string | undefined;
  state: AssistantTurnState;
  /** Share of the answer written, 0–1, when the responder knows it. */
  progress?: number | undefined;
  /** Seconds from the question to the first word (or to the stop). */
  seconds?: number | undefined;
  rating?: AssistantRating | undefined;
}

/** What a responder reports back while it answers. Calls after a stop are ignored. */
export interface AssistantReply {
  /** Aborted when the reply is stopped or the conversation reset. */
  readonly signal: AbortSignal;
  /** What it is doing now. */
  activity(label: string): void;
  /** A source it starts reading; `total` is how many it expects to read. */
  read(source: AssistantSource, total?: number): void;
  /** The sources the answer cites (replaces the list). */
  cite(sources: AssistantSource[]): void;
  /** Appends answer text; the first call moves the turn to streaming. */
  write(text: string, progress?: number): void;
  /** The answer is complete. */
  done(): void;
}

/** Answers one turn. May return a cleanup that runs when the reply is stopped. */
export type AssistantResponder = (
  turn: Readonly<AssistantTurn>,
  reply: AssistantReply,
) => void | (() => void) | Promise<void>;

export interface AssistantConversationOptions {
  /** Turns the thread starts with (already answered). */
  turns?: AssistantTurn[];
  /** Answers each question. */
  respond: AssistantResponder;
  /** Called when a reply finishes or is stopped. */
  onSettled?: (turn: AssistantTurn) => void;
  /** Clock in milliseconds (tests pass a fake one). */
  now?: () => number;
}

export interface AssistantConversation {
  getTurns(): readonly AssistantTurn[];
  /** Whether a reply is under way. */
  isBusy(): boolean;
  subscribe(listener: () => void): () => void;
  /** Asks a question; ignored while busy or when there is neither text nor a voice note. */
  send(question: string, extra?: { voice?: AssistantVoiceNote }): AssistantTurn | null;
  /** Stops the reply under way and keeps what it wrote. */
  stop(): void;
  /** Asks the same question again in place. */
  regenerate(id: string): void;
  /** Rates a turn (`null` clears it). */
  rate(id: string, rating: AssistantRating): void;
  /** Starts over with these turns (none by default). */
  reset(turns?: AssistantTurn[]): void;
  /** Stops any reply and drops the listeners. */
  dispose(): void;
}

let seq = 0;
/** A fresh turn id. */
const assistantTurnId = () => `turn-${Date.now().toString(36)}-${(seq += 1)}`;

/** A turn as it starts: thinking, nothing written yet. */
function startAssistantTurn(question: string, voice?: AssistantVoiceNote): AssistantTurn {
  return { id: assistantTurnId(), question, voice, answer: '', sources: [], reads: [], state: 'thinking', rating: null };
}

/** Whether a turn is still being answered. */
export const isAssistantTurnBusy = (turn: Pick<AssistantTurn, 'state'> | null | undefined) =>
  turn?.state === 'thinking' || turn?.state === 'streaming';

/** The turn being answered, if any. */
export const busyAssistantTurn = (turns: readonly AssistantTurn[]) => turns.find((t) => isAssistantTurnBusy(t)) ?? null;

/** How many sources the research has finished: the one being read does not count yet. */
export function assistantReadsDone(turn: Pick<AssistantTurn, 'state' | 'reads'>): number {
  return turn.state === 'thinking' ? Math.max(0, turn.reads.length - 1) : turn.reads.length;
}

export function createAssistantConversation(options: AssistantConversationOptions): AssistantConversation {
  const now = options.now ?? (() => Date.now());
  let turns: AssistantTurn[] = [...(options.turns ?? [])];
  const listeners = new Set<() => void>();
  let current: { id: string; started: number; abort: AbortController; cleanup?: (() => void) | undefined } | null = null;

  const emit = () => listeners.forEach((l) => l());
  const patch = (id: string, change: Partial<AssistantTurn>) => {
    turns = turns.map((t) => (t.id === id ? { ...t, ...change } : t));
    emit();
  };
  const find = (id: string) => turns.find((t) => t.id === id);
  const elapsed = (started: number) => Math.round((now() - started) / 100) / 10;

  const settle = (id: string, state: 'done' | 'stopped') => {
    const run = current;
    if (!run || run.id !== id) return;
    current = null;
    const turn = find(id);
    if (!turn) return;
    const change: Partial<AssistantTurn> = { state, activity: undefined };
    if (turn.seconds == null) change.seconds = elapsed(run.started);
    if (state === 'done') change.progress = 1;
    patch(id, change);
    const settled = find(id);
    if (settled) options.onSettled?.(settled);
  };

  const run = (turn: AssistantTurn) => {
    const abort = new AbortController();
    const started = now();
    const me = { id: turn.id, started, abort, cleanup: undefined as (() => void) | undefined };
    current = me;
    const live = () => current === me && !abort.signal.aborted;
    const reply: AssistantReply = {
      signal: abort.signal,
      activity: (label) => live() && patch(turn.id, { activity: label }),
      read: (source, total) => {
        if (!live()) return;
        const t = find(turn.id)!;
        patch(turn.id, { reads: [...t.reads, source], readTotal: total ?? t.readTotal });
      },
      cite: (sources) => live() && patch(turn.id, { sources: [...sources] }),
      write: (text, progress) => {
        if (!live()) return;
        const t = find(turn.id)!;
        const change: Partial<AssistantTurn> = { answer: t.answer + text, state: 'streaming' };
        if (t.state === 'thinking') {
          change.seconds = elapsed(started);
          change.activity = undefined;
        }
        if (progress != null) change.progress = Math.max(0, Math.min(1, progress));
        patch(turn.id, change);
      },
      done: () => live() && settle(turn.id, 'done'),
    };
    const out = options.respond(find(turn.id)!, reply);
    if (typeof out === 'function') me.cleanup = out;
    else if (out && typeof (out as Promise<void>).catch === 'function') (out as Promise<void>).catch(() => live() && settle(turn.id, 'stopped'));
  };

  const halt = () => {
    const c = current;
    if (!c) return;
    c.abort.abort();
    c.cleanup?.();
    settle(c.id, 'stopped');
  };

  return {
    getTurns: () => turns,
    isBusy: () => current !== null,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    send(question, extra) {
      const q = question.trim();
      if (current || (!q && !extra?.voice)) return null;
      const turn = startAssistantTurn(q, extra?.voice);
      turns = [...turns, turn];
      emit();
      run(turn);
      return find(turn.id) ?? turn;
    },
    stop: halt,
    regenerate(id) {
      const t = find(id);
      if (!t || current) return;
      patch(id, { answer: '', sources: [], reads: [], readTotal: undefined, activity: undefined, state: 'thinking', progress: undefined, seconds: undefined, rating: null });
      run(find(id)!);
    },
    rate(id, rating) {
      if (find(id)) patch(id, { rating });
    },
    reset(next) {
      const c = current;
      current = null;
      if (c) {
        c.abort.abort();
        c.cleanup?.();
      }
      turns = [...(next ?? [])];
      emit();
    },
    dispose() {
      halt();
      listeners.clear();
    },
  };
}

/** One piece of an answer: a word (with the space before it) or a citation number. */
export type AssistantAnswerToken =
  | { kind: 'word'; text: string; space: boolean }
  | { kind: 'cite'; n: number; space: boolean };

/**
 * Splits an answer into words and citations for a per-word fade. A marker
 * glued to punctuation ("it [1].") gives the citation and then the rest as a
 * word without a space.
 */
export function assistantAnswerTokens(answer: string): AssistantAnswerToken[] {
  const out: AssistantAnswerToken[] = [];
  answer
    .split(/\s+/)
    .filter(Boolean)
    .forEach((part, i) => {
      const re = /\[(\d+)\]/g;
      let last = 0;
      let first = true;
      let m: RegExpExecArray | null;
      while ((m = re.exec(part))) {
        if (m.index > last) {
          out.push({ kind: 'word', text: part.slice(last, m.index), space: i > 0 && first });
          first = false;
        }
        out.push({ kind: 'cite', n: Number(m[1]), space: i > 0 && first });
        first = false;
        last = m.index + m[0].length;
      }
      if (last < part.length) out.push({ kind: 'word', text: part.slice(last), space: i > 0 && first });
    });
  return out;
}

/** Seconds as the meta line shows them: one decimal ("3.2"). */
export const formatAssistantSeconds = (seconds: number) => (Math.round(seconds * 10) / 10).toFixed(1);
