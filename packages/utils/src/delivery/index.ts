/**
 * The delivery tracker engine shared by DeliveryTrackerBlock, DeliveryEtaBlock
 * and DeliveryDayBlock (React and Vue): the order and its events go in as
 * data, and this module turns them plus "now" into the numbers every look
 * draws (progress of the current leg, minutes left, how early it arrived).
 * Times are minutes after midnight on the delivery day.
 */

/** One update on the order. */
export interface DeliveryEvent {
  id: string;
  title: string;
  place?: string;
  /** Minutes after midnight, today. Leave out for an update from an earlier day. */
  at?: number;
  /** Earlier days: the day in words, e.g. "Thu 5 Nov". */
  day?: string;
  /** Earlier days: a short form for a narrow column, e.g. "Thu 5". */
  dayShort?: string;
  /** Earlier days: the clock time, e.g. "16:05". */
  time?: string;
  /**
   * `out` is the update that starts the route (the current leg runs from it to the
   * arrival); `update` is a minor update on the route; `delivered` is the end.
   */
  kind?: 'out' | 'update' | 'delivered';
  /** Shown as a step in the stepped look (DeliveryTrackerBlock). Default false. */
  step?: boolean;
  /** Listed in the update feed (DeliveryEtaBlock). Default true. */
  feed?: boolean;
}

/** A line of the delivery notes. */
export interface DeliveryNote {
  text: string;
  /** Glyph in front of the line. Default `note`. */
  kind?: 'signature' | 'door' | 'note';
}

export interface DeliveryDriver {
  name: string;
  /** Default `delivery.driver` ("Driver"). */
  role?: string;
  /** Two letters in the avatar. Defaults to the name's initials. */
  initials?: string;
  /** Avatar image. */
  src?: string;
}

export interface DeliveryOrder {
  /** "Order #20418" */
  title: string;
  /** "3 items" */
  items: string;
  seller?: string;
  /** Tracking number; the copy button copies it. */
  tracking: string;
  /** "PostNL · Standard" */
  carrier?: string;
  /** Where it is going: "Oudegracht 112, Utrecht". */
  destination: string;
  /** The delivery window, minutes after midnight. */
  windowStart: number;
  windowEnd: number;
  /** Chronological: earlier days first, then today. A `delivered` event ends the journey. */
  events: DeliveryEvent[];
  /** Expected arrival now (minutes after midnight). */
  eta?: number;
  /** The arrival first promised: "8 min early" is measured from it. Defaults to `eta`. */
  plannedEta?: number;
  /** Stops before this one. */
  stopsAway?: number;
  /** The street the vehicle is on. */
  street?: string;
  /** "Van 12" */
  vehicle?: string;
  driver?: DeliveryDriver;
  /** Delivery notes. The last line is the one Edit changes. */
  notes?: DeliveryNote[];
}

export interface DeliveryView {
  delivered: boolean;
  /** When the route started (the `out` event), or undefined before it did. */
  outAt?: number | undefined;
  eta: number;
  deliveredAt?: number | undefined;
  /** Minutes until the expected arrival; 0 once delivered. */
  left: number;
  /** How far along the current leg: 0 to 1, 1 when delivered. */
  progress: number;
  stopsAway: number;
  /** Minutes the delivery beat the planned arrival by (0 when not early). */
  earlyBy: number;
  /** The newest event. */
  latest?: DeliveryEvent | undefined;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Minutes after midnight of a date (local time). */
export const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** 692 -> "11:32". */
export function formatClock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** 680, 720 -> "11:20–12:00". */
export const formatWindow = (start: number, end: number) => `${formatClock(start)}–${formatClock(end)}`;

/** "Sanne Kok" -> "SK". */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '')).toUpperCase();
}

/** Today's updates (they have a time of day). */
export const todayEvents = (order: DeliveryOrder) => order.events.filter((e) => e.at != null);
/** Updates from earlier days. */
export const earlierEvents = (order: DeliveryOrder) => order.events.filter((e) => e.at == null);

/** The numbers every look draws, from the order and the time of day. */
export function deliveryView(order: DeliveryOrder, now: number): DeliveryView {
  const out = order.events.find((e) => e.kind === 'out');
  const done = order.events.find((e) => e.kind === 'delivered');
  const delivered = done != null;
  const eta = order.eta ?? done?.at ?? order.windowEnd;
  const outAt = out?.at;
  const progress = delivered ? 1 : outAt == null ? 0 : eta <= outAt ? 1 : clamp((now - outAt) / (eta - outAt), 0, 1);
  const planned = order.plannedEta ?? eta;
  return {
    delivered,
    outAt,
    eta,
    deliveredAt: done?.at,
    left: delivered ? 0 : Math.max(0, Math.ceil(eta - now)),
    progress,
    stopsAway: order.stopsAway ?? 0,
    earlyBy: delivered && done?.at != null ? Math.max(0, planned - done.at) : 0,
    latest: order.events[order.events.length - 1],
  };
}
