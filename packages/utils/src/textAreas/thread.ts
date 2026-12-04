import { TaStore, taReducedMotion } from './store';
import type { TaPerson } from './field';

export const TA_ME = 'me';

export interface TaMessage {
  id: string;
  text: string;
  /** Count per reaction key. */
  reactions: Record<string, number>;
  /** The reaction you gave, if any (one at a time). */
  mine: string | null;
}

export interface TaGroup {
  id: string;
  /** A person id, or `me`. */
  who: string;
  time: string;
  messages: TaMessage[];
  /** People who have seen your last message of this group. */
  seen?: string[] | undefined;
}

export interface TaThreadState {
  groups: TaGroup[];
  /** The person typing a reply, if any. */
  typing: string | null;
  /** The message that just arrived (animated in), by id. */
  fresh: string | null;
}

/** One message seed: text plus the reaction counts it starts with. */
export interface TaMessageSeed {
  text: string;
  reactions?: Record<string, number> | undefined;
}
export interface TaGroupSeed {
  who: string;
  time: string;
  messages: TaMessageSeed[];
  seen?: string[] | undefined;
}

const taNow = (d = new Date()) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

const REPLIES = ['On it. I’ll have it to you before lunch.', 'Thanks, I’ll take a look this afternoon.', 'Got it. Adding it to Friday’s review.'];

/** The thread of the Tagging composer · Thread block: your messages, reactions, "Seen", and a person answering after a typing pause. */
export class TaThread extends TaStore<TaThreadState> {
  private timers: ReturnType<typeof setTimeout>[] = [];
  // Ids count per thread, so a server render and its hydration agree.
  private n = 0;
  private uid(p: string) {
    this.n += 1;
    return `${p}${this.n}`;
  }

  constructor(seed: readonly TaGroupSeed[], private readonly people: readonly TaPerson[], private readonly replies: readonly string[] = REPLIES) {
    let n = 0;
    super({
      groups: seed.map((g) => ({
        id: `g${++n}`,
        who: g.who,
        time: g.time,
        seen: g.seen,
        messages: g.messages.map((m) => ({ id: `m${++n}`, text: m.text, reactions: { ...(m.reactions ?? {}) }, mine: null })),
      })),
      typing: null,
      fresh: null,
    });
    this.n = n;
  }

  personOf(id: string) {
    return this.people.find((p) => p.id === id);
  }

  /** Adds a message to the last group when it is the same sender's, else opens a group. */
  private push(who: string, text: string) {
    const groups = [...this.state.groups];
    const last = groups[groups.length - 1];
    const msg: TaMessage = { id: this.uid('m'), text, reactions: {}, mine: null };
    if (last && last.who === who) groups[groups.length - 1] = { ...last, messages: [...last.messages, msg] };
    else groups.push({ id: this.uid('g'), who, time: taNow(), messages: [msg] });
    this.set({ groups, fresh: msg.id });
    return msg;
  }

  /** Your message. The "Seen" row of earlier messages goes; the first mentioned person (or the last speaker) answers. */
  send(text: string, mentions: readonly TaPerson[] = []): TaMessage {
    this.clearTimers();
    const groups = this.state.groups.map((g) => ({ ...g, seen: undefined }));
    this.set({ groups, typing: null });
    const msg = this.push(TA_ME, text);
    const who = mentions[0] ?? this.people.find((p) => this.state.groups.some((g) => g.who === p.id)) ?? this.people[0];
    if (!who) return msg;
    const reduced = taReducedMotion();
    this.timers.push(
      setTimeout(() => {
        const gs = [...this.state.groups];
        for (let i = gs.length - 1; i >= 0; i--) {
          const g = gs[i];
          if (g && g.who === TA_ME) {
            gs[i] = { ...g, seen: [who.id] };
            break;
          }
        }
        this.set({ groups: gs, typing: who.id });
        this.timers.push(
          setTimeout(() => {
            this.set({ typing: null });
            this.push(who.id, this.replies[Math.floor(Math.random() * this.replies.length)] ?? '');
          }, reduced ? 600 : 1700),
        );
      }, 800),
    );
    return msg;
  }

  /** One reaction at a time per message: picking another moves your reaction; picking yours again takes it back. */
  react(messageId: string, key: string) {
    this.set({
      groups: this.state.groups.map((g) => ({
        ...g,
        messages: g.messages.map((m) => {
          if (m.id !== messageId) return m;
          const reactions = { ...m.reactions };
          const dec = (k: string) => {
            reactions[k] = (reactions[k] ?? 1) - 1;
            if ((reactions[k] ?? 0) <= 0) delete reactions[k];
          };
          if (m.mine === key) {
            dec(key);
            return { ...m, reactions, mine: null };
          }
          if (m.mine) dec(m.mine);
          reactions[key] = (reactions[key] ?? 0) + 1;
          return { ...m, reactions, mine: key };
        }),
      })),
    });
  }

  private clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  dispose() {
    this.clearTimers();
  }
}
