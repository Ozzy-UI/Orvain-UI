import type { AssistantResponder, AssistantSource } from './conversation';

/** A canned answer for demos: the question (and phrasings of it), the text with [n] markers, and what it reads. */
export interface AssistantDemoAnswer {
  question: string;
  /** Other phrasings that get the same answer (e.g. the improved question). */
  alternates?: string[];
  /** The answer, with `[1]`, `[2]` … citing `sources`. */
  answer: string;
  sources: AssistantSource[];
  /** Everything read while researching, in order. Default: `sources`. */
  reads?: AssistantSource[];
}

export interface SimulateAssistantOptions {
  answers: readonly AssistantDemoAnswer[];
  /** Answer for any other question. Default: the first answer. */
  fallback?: AssistantDemoAnswer;
  /** First activity line ("Searching docs and 14 blocks"). */
  searching?: string;
  /** Activity line while reading a source. Default "Reading {title}". */
  reading?: (source: AssistantSource) => string;
  /** Milliseconds per research step (a number, or read on every reply). Default 820. */
  gap?: number | (() => number);
  /** Write the whole answer at once with short steps (reduced motion). Read on every reply. */
  instant?: boolean | (() => boolean);
}

/** The demo answer for a question: an exact (case-insensitive) match on the question or a phrasing. */
export function findAssistantAnswer(answers: readonly AssistantDemoAnswer[], question: string): AssistantDemoAnswer | undefined {
  const k = question.trim().toLowerCase();
  return answers.find((a) => a.question.toLowerCase() === k || (a.alternates ?? []).some((x) => x.toLowerCase() === k));
}

const read = <T,>(v: T | (() => T)) => (typeof v === 'function' ? (v as () => T)() : v);

/**
 * A responder that plays canned answers like a model would: a search step,
 * one step per source read, then the answer word by word (48–88 ms apart).
 * Swap it for a real responder that forwards a model's stream to the same
 * `reply` calls.
 */
export function simulateAssistantReply(options: SimulateAssistantOptions): AssistantResponder {
  return (turn, reply) => {
    const data = findAssistantAnswer(options.answers, turn.question) ?? options.fallback ?? options.answers[0];
    if (!data) {
      reply.done();
      return undefined;
    }
    const instant = read(options.instant ?? false);
    const gap = instant ? 350 : read(options.gap ?? 820);
    const reads = data.reads ?? data.sources;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    if (options.searching) reply.activity(options.searching);
    reads.forEach((s, i) =>
      later(() => {
        reply.read(s, reads.length);
        reply.activity(options.reading ? options.reading(s) : `Reading ${s.title}`);
      }, (i + (options.searching ? 1 : 0)) * gap),
    );
    later(() => {
      reply.cite(data.sources);
      const words = data.answer.split(' ');
      if (instant) {
        reply.write(data.answer, 1);
        later(() => reply.done(), 60);
        return;
      }
      let i = 0;
      const tick = () => {
        reply.write((i ? ' ' : '') + words[i], (i + 1) / words.length);
        i += 1;
        if (i >= words.length) later(() => reply.done(), 250);
        else later(tick, 48 + Math.random() * 40);
      };
      tick();
    }, (reads.length + (options.searching ? 1 : 0)) * gap);
    return () => timers.forEach(clearTimeout);
  };
}

/** A finished turn built from a demo answer (for a thread that opens mid-conversation). */
export function assistantDemoTurn(data: AssistantDemoAnswer, id: string, seconds = 3.2) {
  return {
    id,
    question: data.question,
    answer: data.answer,
    sources: [...data.sources],
    reads: [...(data.reads ?? data.sources)],
    readTotal: (data.reads ?? data.sources).length,
    state: 'done' as const,
    progress: 1,
    seconds,
    rating: null,
  };
}
