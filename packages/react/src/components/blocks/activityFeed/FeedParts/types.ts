import type { FeedSeg } from '@orvain/utils';
import type { ListLead } from '../../lists/ListParts/types';

/** One thing that happened in a thread: a person acted, or the system noted a change. */
export interface FeedEventData {
  id: string;
  /** A face (image URL) or an icon square. A square never reads as a person. */
  lead: ListLead;
  /** The sentence: the actor and the objects in ink, the verbs muted. */
  sentence: FeedSeg[];
  /** A second line under it (a quote, "Was …", a time span). */
  line?: FeedSeg[];
  at: Date;
  unread?: boolean;
  /** The first name, for the people of a stack ("Ava, Mia and Tom"). */
  actor?: string;
  /** The actor's face, for the faces of a stack when the lead is an icon square. */
  actorFace?: string;
  /** The channel the event happened in: adds the "Open in #channel" action. */
  channel?: string;
  /** What Copy link copies. */
  link?: string;
  /** Your own event (an ink node on the rail). */
  mine?: boolean;
  /** Your own event that can be taken back for a few seconds (the rail). */
  undoLabel?: string;
  /** The sentence once the event is undone. */
  undone?: FeedSeg[];
}

/** A day of events under an overline. */
export interface FeedDayData {
  label: string;
  events: FeedEventData[];
}

/** A run of changes folded into one stack. */
export interface FeedStackData {
  id: string;
  events: FeedEventData[];
  /** "Renamed the thread, added 2 people and {more} more": `{more}` is the count minus two. */
  summary: string;
}

/** A day of the stacked feed: single events and stacks in order. */
export interface FeedStackDayData {
  label: string;
  entries: ({ event: FeedEventData } | { stack: FeedStackData })[];
}

/** A message around the quoted one (Context peek). */
export interface QuoteContextMessage {
  name: string;
  face: string;
  at: Date;
  text: string;
}

/** A message pulled in from another surface (Slack) and quoted in the feed. */
export interface QuotedEntryData {
  /** Where it came from ("Slack"). */
  source: string;
  /** The channel it was posted in ("#f-insights"). */
  channel: string;
  author: { name: string; face: string; role?: string };
  at: Date;
  text: string;
  /** The link under the quote: a file tile that opens it. */
  tile?: { name: string; type: string; meta?: string };
  /** The phrase the Highlight button marks (Pull quote). */
  highlight?: string;
  /** Where Add to library puts it ("Chart feedback"). */
  libraryName: string;
  /** How many entries the library holds (Pull quote's footer). */
  libraryCount?: number;
  /** What Copy link copies. */
  link?: string;
  /** The message before and the reply after (Context peek). */
  before?: QuoteContextMessage;
  after?: QuoteContextMessage;
}

/** What a feed block shows: its rows (`ready`), Skeleton rows, the empty look, or the could-not-load look with Try again. */
export type FeedBlockState = 'ready' | 'loading' | 'empty' | 'error';
