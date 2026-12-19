/**
 * Data and helpers of the card blocks (Vacation, Job post, Profile stats): the
 * stay, the job and the policy are plain objects, the blocks draw them. Dates
 * are `Date`s; "now" is a prop of the blocks that default to the real clock.
 */

/** "$3,561": a whole-number amount with thousands separators. */
export function formatCardMoney(amount: number, currency = '$'): string {
  return currency + Math.round(amount).toLocaleString('en-US');
}

const CODES: Record<string, string> = { $: 'USD', '€': 'EUR', '£': 'GBP', '¥': 'JPY', '₹': 'INR' };

/** The ISO code of a card's currency sign (`$` is `USD`), for a PriceTag. A code passes through. */
export function cardCurrencyCode(currency = '$'): string {
  return CODES[currency] ?? (/^[A-Z]{3}$/.test(currency) ? currency : 'USD');
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function cardDaysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / 864e5);
}

/** "2 February 2027" (`long`) or "2 Feb 2027" (`short`). */
export function formatCardDate(date: Date, month: 'long' | 'short' = 'short', locale = 'en-GB'): string {
  return date.toLocaleDateString(locale, { day: 'numeric', month, year: 'numeric' });
}

/** The same date `months` months later (the day is kept). */
export function cardAddMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

/** "16 Nov – 24 Dec", or with the year on each end when they differ. */
export function formatCardRange(start: Date, end: Date, locale = 'en-GB'): string {
  const withYear = start.getFullYear() !== end.getFullYear();
  const part = (d: Date) => `${d.getDate()} ${d.toLocaleDateString(locale, { month: 'short' })}${withYear ? ` ${d.getFullYear()}` : ''}`;
  return `${part(start)} – ${part(end)}`;
}

/** A tone for an amenity's icon square. */
export type CardTone = 'ink' | 'brand' | 'success' | 'warning' | 'error' | 'purple';

export interface StayAmenity {
  /** The name of one of the card glyphs ("pool", "wifi", "fire", "tub", "mountain", "parking", "key", "kitchen", "sunset"). */
  glyph: string;
  label: string;
  /** The hue of its square on the back of the flip card. */
  tone?: CardTone;
}

/** A place to stay, as the two vacation blocks draw it. */
export interface VacationStay {
  title: string;
  address: string;
  /** The badge on the photo ("Guest favourite", "Prime pick"). */
  tag: string;
  rating: string;
  reviews: string;
  /** Per night. */
  rate: number;
  /** One-off fees added to the total. */
  fees: number;
  nights: number;
  /** The stay's dates as shown ("18–23 Nov"). */
  dates: string;
  beds: string;
  baths: string;
  area: string;
  currency?: string;
  /** The trip list a save goes to ("Bali trips"). */
  list: string;
  imageSrc: string;
  imageAlt: string;
  /** A short description, shown when the details open. */
  about?: string;
  amenities?: StayAmenity[];
  /** Flip card: the minimum stay line under the price ("2-night minimum"). */
  minimum?: string;
  checkIn?: string;
  checkOut?: string;
  host?: { name: string; note: string };
  /** The full address that the Copy button copies. */
  fullAddress?: string;
}

/** A freelance job post, as the three job post blocks draw it. */
export interface JobPost {
  poster: {
    name: string;
    firstName: string;
    avatarSrc: string;
    email: string;
    /** "Replies in about 2 h". */
    replies?: string;
  };
  company: string;
  /** The field of work ("Product design"). */
  discipline?: string;
  /** "4 min ago". */
  posted: string;
  place: string;
  /** "4 days a week". */
  schedule?: string;
  weeks?: number;
  title: string;
  description: string;
  skills: string[];
  /** The hourly rate. */
  rate: number;
  currency?: string;
  /** What the rate is called ("Hourly"). */
  rateLabel?: string;
  link?: string;
  /** The next free call slot ("Thu 10:00"). */
  nextSlot?: string;
  /** First Monday of the contract, for the rate blocks. */
  start?: Date;
  /** Hours worked in a week. */
  weekHours?: number;
}

/** An insurance policy, as the three profile blocks draw it. */
export interface ProfilePolicy {
  name: string;
  firstName: string;
  avatarSrc: string;
  /** The photo on the wallet card and in the coverage header. */
  photoSrc?: string;
  qrSrc: string;
  qrAlt: string;
  dob: string;
  city: string;
  idNumber: string;
  insuranceType: string;
  /** A short type for the wallet card ("Car insurance"). */
  shortType?: string;
  start: Date;
  end: Date;
}

/** A renewal the coverage block offers. */
export interface ProfileRenewalPlan {
  key: string;
  months: number;
  price: number;
}

/* ───────────── Apartments ───────────── */

/** One photo of the gallery card. `zoom` and `origin` crop into a picture to show a detail of it. */
export interface ApartmentPhoto {
  src: string;
  alt: string;
  /** Names the room ("Living room"); it is the slide's label and the caption. */
  caption: string;
  zoom?: number;
  /** The point the zoom grows from, as CSS ("30% 72%"). */
  origin?: string;
}

/** A flat to rent, as the two rental blocks draw it. */
export interface ApartmentRental {
  title: string;
  /** The district, under the title. */
  area: string;
  description: string;
  beds: number;
  baths: number;
  /** The floor area in m², as shown ("84" or "1,240"). */
  size: string;
  /** The tag on the photo ("Available now"). */
  badge: string;
  /** Monthly rent. */
  rent: number;
  currency?: string;
  imageSrc: string;
  imageAlt: string;
  /** Where the title leads. The card is clickable as a whole (a stretched link). */
  href?: string;
  /** Gallery card: the rooms, in order. */
  photos?: ApartmentPhoto[];
  /** Gallery card: when it is free ("1 Dec"). */
  freeFrom?: string;
}

export interface ApartmentAgent {
  name: string;
  agency: string;
  avatarSrc?: string;
  href?: string;
}

/** A home for sale, as the two sale blocks draw it. */
export interface ApartmentSale {
  price: number;
  currency?: string;
  city: string;
  street: string;
  beds: number;
  baths: number;
  size: string;
  badge: string;
  imageSrc: string;
  imageAlt: string;
  href?: string;
  agent: ApartmentAgent;
  /** "2 days ago". */
  posted: string;
}

/** The terms the monthly estimate uses. Defaults: 6.1 % fixed over 30 years, tax 1.1 %, insurance 0.12 % (at least 140 a year-twelfth). */
export interface MortgageTerms {
  rate?: number;
  years?: number;
  taxRate?: number;
  insuranceRate?: number;
  insuranceFloor?: number;
}

export interface MortgageEstimate {
  /** Principal and interest, per month. */
  principal: number;
  tax: number;
  insurance: number;
  total: number;
  /** The down payment itself. */
  down: number;
}

/** What owning `price` costs each month with `downPercent` put down. */
export function estimateMonthly(price: number, downPercent: number, terms: MortgageTerms = {}): MortgageEstimate {
  const { rate = 0.061, years = 30, taxRate = 0.011, insuranceRate = 0.0012, insuranceFloor = 140 } = terms;
  const loan = price * (1 - downPercent / 100);
  const r = rate / 12;
  const n = years * 12;
  const principal = (loan * r) / (1 - Math.pow(1 + r, -n));
  const tax = (price * taxRate) / 12;
  const insurance = Math.max(insuranceFloor, (price * insuranceRate) / 12);
  return { principal, tax, insurance, total: principal + tax + insurance, down: (price * downPercent) / 100 };
}

/* ───────────── Recipe ───────────── */

export interface RecipeIngredient {
  name: string;
  /** The amount for one serving; the card multiplies it. */
  per: number;
  unit?: string;
}

export interface RecipeStep {
  title: string;
  text: string;
  /** A step that needs a timer, in seconds. */
  seconds?: number;
}

/** A dish, as the two recipe blocks draw it. */
export interface RecipeDish {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  /** "Breakfast". */
  course: string;
  /** Calories per serving, as shown ("420"). */
  kcal: string;
  /** Cooking time in minutes. */
  minutes: number;
  /** The servings the recipe is written for. */
  serves: number;
  level: string;
  /** The tag on the photo ("Spicy"). */
  badge: string;
  /** The first ingredient tags. */
  tags: string[];
  /** The rest, behind "+N more". */
  moreTags?: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  /** The most servings the stepper allows. Defaults to 12. */
  maxServes?: number;
}

/** "20 min", "2 h 15 min". */
export function formatCardDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

/** An ingredient's amount for `servings`: grams to the nearest 5, anything else to the nearest half ("½", "1½", "2"). */
export function recipeQuantity(per: number, unit: string | undefined, servings: number): string {
  let v = per * servings;
  v = unit === 'g' ? Math.round(v / 5) * 5 : Math.round(v * 2) / 2;
  const whole = Math.floor(v);
  const half = v - whole === 0.5 ? '½' : '';
  const num = (whole ? whole.toLocaleString('en-US') : half ? '' : '0') + half;
  return unit ? `${num} ${unit}` : num;
}

/** "24:13" from seconds. */
export function formatCardClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* ───────────── Flight ───────────── */

export interface FlightEnd {
  code: string;
  city: string;
  time: string;
}

/** One flight of a journey. */
export interface FlightLeg {
  number: string;
  cls: string;
  /** "Fri 13 Nov". */
  date: string;
  from: FlightEnd;
  to: FlightEnd;
  duration: string;
  gate: string;
  seat: string;
  boards: string;
  terminal: string;
  /** Boarding starts in this many minutes. Without it, check-in has not opened. */
  minutesToBoard?: number;
  /** When check-in opens, for a leg that is not open yet ("Sat 14 Nov"). */
  checkInOpens?: string;
}

export interface FlightSeat {
  id: string;
  /** "Window", "Middle", "Aisle". */
  kind: string;
  taken?: boolean;
}

/** What the live card needs beyond the leg: the gate that changes, the arrival and the belt. */
export interface FlightLive {
  newGate: string;
  /** The landing time as shown ("15:36"). */
  arrival: string;
  /** "4" min early. */
  earlyMinutes: number;
  belt: string;
  group: string;
  /** Seconds on the clock at the start of boarding, of boarding closing, and of the flight. */
  boardsIn: number;
  closesIn: number;
  landsIn: number;
}

/** A journey, as the three flight blocks draw it. */
export interface FlightTrip {
  airline: string;
  passenger: string;
  reference: string;
  legs: FlightLeg[];
  /** Boarding pass card: the seats offered for the first leg. */
  seats?: FlightSeat[];
  group?: string;
  zone?: string;
  live?: FlightLive;
}

export type FlightPhase = 'before' | 'boarding' | 'air' | 'landed';
export const FLIGHT_PHASES: readonly FlightPhase[] = ['before', 'boarding', 'air', 'landed'];

/** A repeatable 21 x 21 pattern for the pass's code, seeded by `seed`; it is decoration, not a real barcode. */
export function boardingCodeMatrix(seed: string): boolean[][] {
  const N = 21;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296;
  const g: boolean[][] = Array.from({ length: N }, () => Array<boolean>(N).fill(false));
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y)) g[y]![x] = rnd() > 0.52;
  const finder = (x: number, y: number) => {
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) g[y + i]![x + j] = i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5);
  };
  finder(0, 0);
  finder(N - 7, 0);
  finder(0, N - 7);
  return g;
}

/** The matrix as one SVG path (`M x y h1 v1 h-1 z` per dark cell). */
export function boardingCodePath(matrix: boolean[][]): string {
  let d = '';
  matrix.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
  return d;
}

/** The live card's route arc: a quadratic curve in a 320 x 78 box (viewBox "0 6 320 78"). */
export const FLIGHT_ARC_PATH = 'M10 74 Q160 -26 310 74';

const ARC_SAMPLES = (() => {
  const pts: { x: number; y: number; len: number }[] = [];
  let len = 0;
  let last: { x: number; y: number } | null = null;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const x = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 160 + t * t * 310;
    const y = (1 - t) * (1 - t) * 74 + 2 * (1 - t) * t * -26 + t * t * 74;
    if (last) len += Math.hypot(x - last.x, y - last.y);
    pts.push({ x, y, len });
    last = { x, y };
  }
  return pts;
})();

/** Where the plane is after `progress` (0 to 1) of the arc's length, and which way it points (degrees). */
export function flightArcPoint(progress: number): { x: number; y: number; angle: number } {
  const total = ARC_SAMPLES[ARC_SAMPLES.length - 1]!.len;
  const at = (p: number) => {
    const want = Math.max(0, Math.min(1, p)) * total;
    let i = 1;
    while (i < ARC_SAMPLES.length - 1 && ARC_SAMPLES[i]!.len < want) i++;
    const a = ARC_SAMPLES[i - 1]!;
    const b = ARC_SAMPLES[i]!;
    const k = b.len === a.len ? 0 : (want - a.len) / (b.len - a.len);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  };
  const p = at(progress);
  const before = at(progress - 0.01);
  const after = at(progress + 0.01);
  return { x: p.x, y: p.y, angle: (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI };
}
