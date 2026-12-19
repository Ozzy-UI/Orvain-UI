/* ── Message rows: the state of a channel thread ─────────────────────────────
   Groups of messages with reactions that know who reacted, unread, edited and
   pinned state, and the reply of the person you wrote to. Plain TypeScript
   observed through `subscribe` / `getSnapshot` (React `useSyncExternalStore`,
   Vue a `shallowRef`). It builds no markup. */
import { TaStore, taReducedMotion } from '../textAreas/store';
import { FEED_ME, toggleReaction, type FeedReaction } from './index';
import { ThreadSendSim, type ThreadSendEvent, type ThreadSendMode, type ThreadSendStatus } from './sendSim';

/** A file shared in a message (the attachment tile). */
export interface FeedChatFile {
  name: string;
  /** A glyph type or a file name, as the file icon takes it. */
  type: string;
  meta?: string | undefined;
  /** A picture for the tile's thumb (an image attachment). */
  src?: string | undefined;
}

/** A reaction on a message; one that was just taken back to zero stays a moment (`leaving`) so its chip can shrink away. */
export interface FeedChatReaction extends FeedReaction {
  leaving?: boolean | undefined;
}

export interface FeedChatMessage {
  id: string;
  text: string;
  edited: boolean;
  file?: FeedChatFile | undefined;
  reactions: FeedChatReaction[];
}

/** The last reaction change, so a view can animate it: a chip arrives (`in`), its count changes (`pop`). */
export interface FeedChatChange {
  id: string;
  emoji: string;
  kind: 'in' | 'pop';
  /** Counts up with every change, so the same chip can pop again. */
  rev: number;
}

export interface FeedChatGroup {
  id: string;
  /** A person id, or `me`. */
  who: string;
  at: Date;
  unread: boolean;
  /** People who have seen your last message of this group. */
  seen?: string[] | undefined;
  messages: FeedChatMessage[];
}

export interface FeedChatState {
  groups: FeedChatGroup[];
  /** The person typing a reply, if any. */
  typing: string | null;
  /** The message that just arrived (animated in), by id. */
  fresh: string | null;
  /** Ids of the pinned messages. */
  pinned: string[];
  change: FeedChatChange | null;
  /** Messages of yours that are not sent yet, by id. */
  sending: Readonly<Record<string, ThreadSendStatus>>;
}

export interface FeedChatSeedMessage {
  text?: string | undefined;
  edited?: boolean | undefined;
  file?: FeedChatFile | undefined;
  reactions?: readonly FeedReaction[] | undefined;
}

export interface FeedChatSeedGroup {
  who: string;
  at: Date;
  unread?: boolean | undefined;
  seen?: readonly string[] | undefined;
  messages: readonly FeedChatSeedMessage[];
}

const REPLIES = ['On it. I’ll have it to you before lunch.', 'Thanks, I’ll take a look this afternoon.', 'Got it. Adding it to Friday’s review.'];

/** "10:10": the clock of a message group (no am / pm). */
export function feedChatClock(at: Date): string {
  const h = at.getHours();
  return `${h % 12 || 12}:${String(at.getMinutes()).padStart(2, '0')}`;
}

/** The thread of the Message rows blocks: your messages, reactions, "Seen", and a person answering after a typing pause. */
export class FeedChat extends TaStore<FeedChatState> {
  private timers: ReturnType<typeof setTimeout>[] = [];
  // Ids count per thread, so a server render and its hydration agree.
  private n = 0;
  private uid(p: string) {
    this.n += 1;
    return `${p}${this.n}`;
  }

  private readonly sim: ThreadSendSim;

  constructor(seed: readonly FeedChatSeedGroup[], private readonly people: readonly { id: string }[], private readonly replies: readonly string[] = REPLIES, private readonly now: () => Date = () => new Date(), sendMode: ThreadSendMode = 'ok', onSendEvent?: (event: ThreadSendEvent, id: string) => void) {
    let n = 0;
    super({
      groups: seed.map((g) => ({
        id: `g${++n}`,
        who: g.who,
        at: g.at,
        unread: Boolean(g.unread),
        seen: g.seen ? [...g.seen] : undefined,
        messages: g.messages.map((m) => ({ id: `m${++n}`, text: m.text ?? '', edited: Boolean(m.edited), file: m.file, reactions: (m.reactions ?? []).map((r) => ({ emoji: r.emoji, who: [...r.who] })) })),
      })),
      typing: null,
      fresh: null,
      pinned: [],
      change: null,
      sending: {},
    });
    this.n = n;
    this.sim = new ThreadSendSim(sendMode, onSendEvent);
    this.sim.subscribe(() => this.set({ sending: this.sim.getSnapshot().status }));
  }

  /** Retry on a message that was not sent. */
  retry(messageId: string) {
    this.sim.retry(messageId);
  }

  private rev = 0;
  private fxTimers: ReturnType<typeof setTimeout>[] = [];

  /** Adds your reaction to a message, or takes it back. Returns whether it is now yours. */
  react(messageId: string, emoji: string): boolean {
    let added = false;
    let change: FeedChatChange | null = null;
    let gone = false;
    this.set({
      groups: this.state.groups.map((g) => ({
        ...g,
        messages: g.messages.map((m) => {
          if (m.id !== messageId) return m;
          const live = m.reactions.filter((r) => !r.leaving);
          const next = toggleReaction(live, emoji);
          const was = live.find((r) => r.emoji === emoji);
          const now = next.find((r) => r.emoji === emoji);
          added = Boolean(now?.who.includes(FEED_ME));
          let reactions: FeedChatReaction[] = next;
          if (was && !now) {
            // Zero left: the chip stays in its place for a beat and shrinks.
            gone = true;
            const i = live.findIndex((r) => r.emoji === emoji);
            reactions = [...next.slice(0, i), { emoji, who: [], leaving: true }, ...next.slice(i)];
          }
          change = { id: m.id, emoji, kind: was ? 'pop' : 'in', rev: ++this.rev };
          return { ...m, reactions };
        }),
      })),
      change,
    });
    if (gone) {
      this.fxTimers.push(
        setTimeout(() => {
          this.set({
            groups: this.state.groups.map((g) => ({
              ...g,
              messages: g.messages.map((m) => (m.id === messageId ? { ...m, reactions: m.reactions.filter((r) => !(r.emoji === emoji && r.leaving)) } : m)),
            })),
          });
        }, taReducedMotion() ? 0 : 200),
      );
    }
    return added;
  }

  private held: { id: string; until: number } | null = null;

  /** Reading a group clears its unread dot (not within a moment of marking it unread: the same press and the focus that follows it are not reading). */
  read(groupId: string) {
    if (this.held && this.held.id === groupId && Date.now() < this.held.until) return;
    if (!this.state.groups.some((g) => g.id === groupId && g.unread)) return;
    this.set({ groups: this.state.groups.map((g) => (g.id === groupId ? { ...g, unread: false } : g)) });
  }

  markUnread(groupId: string) {
    this.held = { id: groupId, until: Date.now() + 600 };
    this.set({ groups: this.state.groups.map((g) => (g.id === groupId ? { ...g, unread: true } : g)) });
  }

  /** Pins a message to the thread, or unpins it. Returns whether it is pinned now. */
  togglePin(messageId: string): boolean {
    const on = !this.state.pinned.includes(messageId);
    this.set({ pinned: on ? [...this.state.pinned, messageId] : this.state.pinned.filter((id) => id !== messageId) });
    return on;
  }

  groupOf(messageId: string) {
    return this.state.groups.find((g) => g.messages.some((m) => m.id === messageId));
  }

  /** Adds a message to the last group when it is the same sender's, else opens a group. */
  private push(who: string, msg: { text?: string; file?: FeedChatFile }) {
    const groups = [...this.state.groups];
    const last = groups[groups.length - 1];
    const message: FeedChatMessage = { id: this.uid('m'), text: msg.text ?? '', edited: false, file: msg.file, reactions: [] };
    if (last && last.who === who) groups[groups.length - 1] = { ...last, messages: [...last.messages, message] };
    else groups.push({ id: this.uid('g'), who, at: this.now(), unread: false, messages: [message] });
    this.set({ groups, fresh: message.id });
    return message;
  }

  /** Your message (and the files you attached). The "Seen" row of earlier messages goes; the first mentioned person (or the last speaker) answers. */
  send(text: string, files: readonly FeedChatFile[] = [], mentionIds: readonly string[] = []) {
    this.clearTimers();
    this.set({ groups: this.state.groups.map((g) => ({ ...g, seen: undefined })), typing: null });
    const out: string[] = files.map((file) => this.push(FEED_ME, { file }).id);
    let msg: FeedChatMessage | undefined;
    if (text) {
      msg = this.push(FEED_ME, { text });
      out.push(msg.id);
    }
    out.forEach((id) => this.sim.start(id));
    const who = mentionIds.find((id) => this.people.some((p) => p.id === id)) ?? [...this.state.groups].reverse().find((g) => g.who !== FEED_ME)?.who ?? this.people[0]?.id;
    if (!who) return msg;
    const reduced = taReducedMotion();
    this.timers.push(
      setTimeout(() => {
        const gs = [...this.state.groups];
        for (let i = gs.length - 1; i >= 0; i--) {
          const g = gs[i];
          if (g && g.who === FEED_ME) {
            gs[i] = { ...g, seen: [who] };
            break;
          }
        }
        this.set({ groups: gs, typing: who });
        this.timers.push(
          setTimeout(() => {
            this.set({ typing: null });
            this.push(who, { text: this.replies[Math.floor(Math.random() * this.replies.length)] ?? '' });
          }, reduced ? 600 : 1700),
        );
      }, 800),
    );
    return msg;
  }

  private clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  dispose() {
    this.sim.dispose();
    this.clearTimers();
    this.fxTimers.forEach(clearTimeout);
    this.fxTimers = [];
  }
}
