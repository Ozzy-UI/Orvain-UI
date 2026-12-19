import { measure } from './kit';
import { type ChartSpec } from './spec';
import type { ChartNode, ChartTipRow, ChartTone } from './scene';
import { TEXT_SIZE, stagger } from './constants';
import type { BadgeBox } from './pieces';
import { REVEAL } from './trends';
import { fitText } from './sceneLabels';

/* ---------- dates, in whole days ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (s: string): number => {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d) / 864e5;
};
const dstr = (n: number): string => {
  const d = new Date(n * 864e5);
  return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const sw = (swatch: ChartTone, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const range = (a: number, b: number) => `${dstr(a)} – ${dstr(b)}`;

const clash = (b: BadgeBox, x0: number, x1: number, pad = 6) => x0 < b.x1 + pad && x1 > b.x0 - pad;

/* ====================================================================
 * Event timeline
 * ==================================================================== */
export interface TimelineData {
  caption: string;
  today: string;
  start: string;
  end: string;
  lanes: { id: string; name: string }[];
  /** Point events have no end; end is the last day of a span. */
  events: { lane: string; name: string; start: string; end?: string }[];
}

export const timeline: ChartSpec<TimelineData> = {
  id: 'timeline',
  name: 'Event timeline',
  use: 'Use it for point and span events side by side, like releases, campaigns and incidents.',
  accent: 'blue',
  summary: 'Event timeline for 2026 on five lanes: 7 releases, 4 campaigns, 4 incidents, 4 hires and 4 docs milestones.',
  height: () => 5 * 64 + 40 + 30,
  legend: () => [
    // each lane's key looks like its marks: a dot for the point lanes, a bar for the span lanes
    { key: 'rel', label: 'Releases', tone: 'ink' },
    { key: 'cmp', label: 'Campaigns', tone: 't3', texture: 'box' },
    { key: 'inc', label: 'Incidents', tone: 'ink' },
    { key: 'hir', label: 'Hiring', tone: 'ink' },
    { key: 'doc', label: 'Docs', tone: 't3', texture: 'box' },
    { label: 'Past', tone: 'ink', texture: 'box' },
    { label: 'Latest', tone: 'acc', texture: 'box' },
    { label: 'Planned', tone: 'acc', texture: 'hatch' },
  ],
  demo: {
    caption: 'Events in 2026, by lane',
    today: '2026-11-08',
    start: '2026-01-01',
    end: '2027-01-01',
    lanes: [{ id: 'rel', name: 'Releases' }, { id: 'cmp', name: 'Campaigns' }, { id: 'inc', name: 'Incidents' }, { id: 'hir', name: 'Hiring' }, { id: 'doc', name: 'Docs' }],
    events: [
      { lane: 'rel', name: 'v4.0', start: '2026-01-20' },
      { lane: 'rel', name: 'v4.1', start: '2026-03-03' },
      { lane: 'rel', name: 'v4.2', start: '2026-04-28' },
      { lane: 'rel', name: 'v5.0', start: '2026-06-16' },
      { lane: 'rel', name: 'v5.1', start: '2026-08-11' },
      { lane: 'rel', name: 'v5.2', start: '2026-10-06' },
      { lane: 'rel', name: 'v5.3', start: '2026-11-03' },
      { lane: 'cmp', name: 'Spring promo', start: '2026-03-10', end: '2026-04-07' },
      { lane: 'cmp', name: 'Webinar series', start: '2026-06-01', end: '2026-07-13' },
      { lane: 'cmp', name: 'Conference season', start: '2026-09-08', end: '2026-10-15' },
      { lane: 'cmp', name: 'Black Friday', start: '2026-11-23', end: '2026-12-01' },
      { lane: 'inc', name: 'API latency', start: '2026-02-09', end: '2026-02-11' },
      { lane: 'inc', name: 'Login outage', start: '2026-04-02' },
      { lane: 'inc', name: 'Sync delays', start: '2026-07-21', end: '2026-07-24' },
      { lane: 'inc', name: 'EU region degraded', start: '2026-09-15', end: '2026-09-16' },
      { lane: 'hir', name: 'Head of design', start: '2026-02-02' },
      { lane: 'hir', name: 'Six engineers', start: '2026-05-18' },
      { lane: 'hir', name: 'Support lead', start: '2026-08-03' },
      { lane: 'hir', name: 'Sales lead, EMEA', start: '2026-10-19' },
      { lane: 'doc', name: 'API reference rewrite', start: '2026-03-02', end: '2026-04-10' },
      { lane: 'doc', name: 'Migration guide v5', start: '2026-06-10' },
      { lane: 'doc', name: 'Tutorials refresh', start: '2026-08-17', end: '2026-09-25' },
      { lane: 'doc', name: 'Changelog redesign', start: '2026-11-02' },
    ],
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['Lane', 'Event', 'Start', 'End'],
    rows: d.events.map((e) => [d.lanes.find((l) => l.id === e.lane)?.name ?? e.lane, e.name, dstr(day(e.start)), e.end ? dstr(day(e.end)) : '']),
  }),
  build(k, { w, data: d }) {
    const narrow = w < 460;
    // the lane column fits the longest lane name up to 30% of the chart; a longer name is cut with an ellipsis (full text in its title)
    const lw = narrow ? 0 : Math.max(78, Math.min(w * 0.3, Math.ceil(Math.max(...d.lanes.map((l) => measure(l.name, TEXT_SIZE.tick)))) + 14));
    const LH = 64;
    const top = 38;
    const start = day(d.start);
    const end = day(d.end);
    const today = day(d.today);
    const x = (n: number) => lw + ((n - start) / (end - start)) * (w - lw - 6);
    const li = new Map(d.lanes.map((l, i) => [l.id, i]));
    d.lanes.forEach((l, i) => {
      const y = top + i * LH;
      const cut = fitText(l.name, (narrow ? w : lw) - 10);
      k.piece.axisLabel(k.bg, 0, narrow ? y + 9 : y + LH / 2 + 4, cut.s, { title: cut.title });
      const yy = y + LH / 2 + (narrow ? 6 : 0);
      k.piece.rule(k.bg, { kind: 'grid', x1: lw, y1: yy, x2: w, y2: yy });
    });
    const base = top + d.lanes.length * LH;
    k.piece.rule(k.bg, { kind: 'base', x1: lw, y1: base, x2: w, y2: base });
    const tx = x(today);
    k.piece.rule(k.bg, { kind: 'drop', x1: tx, y1: top - 6, x2: tx, y2: base });
    // the Today badge sits on the month row; a month name that would touch it gives way
    const tg: ChartNode[] = [];
    // centred under the Today line (shifted only to stay inside the chart)
    const probe = k.piece.badge([], tx, base + 14, 'Today', { anchor: 'middle' });
    const px0 = Math.min(Math.max(probe.x0, lw), w - probe.w);
    const tbox = k.piece.badge(tg, px0, base + 14, 'Today', { tone: 'brand', anchor: 'start' });
    k.fg.push({ t: 'g', children: tg, fade: true, dl: REVEAL.late });
    const step = narrow ? 3 : w < 640 ? 2 : 1;
    const y0 = new Date(start * 864e5).getUTCFullYear();
    for (let m = 0; m < 12; m += step) {
      const date = Date.UTC(y0, m, 1) / 864e5;
      const lx = x(date);
      k.piece.rule(k.bg, { kind: 'base', tone: 't2', x1: lx, y1: base, x2: lx, y2: base + 4 });
      if (!clash(tbox, lx, lx + measure(MON[m]!), 4)) k.piece.axisLabel(k.bg, lx, base + 16, MON[m]!);
    }
    const evs = d.events.map((e) => ({ ...e, s: day(e.start), e: e.end ? day(e.end) + 1 : null })).sort((a, b) => a.s - b.s);
    const latest = evs.filter((e) => e.s <= today).reduce((a, b) => (b.s >= a.s ? b : a));
    evs.forEach((e, idx) => {
      const i = li.get(e.lane) ?? 0;
      const cy = top + i * LH + LH / 2 + (narrow ? 6 : 0);
      const planned = e.s > today;
      const isL = e === latest;
      const laneName = d.lanes[i]?.name ?? e.lane;
      const rows: ChartTipRow[] = [sw(planned || isL ? 'acc' : 't3', laneName, planned ? 'Planned' : ''), row(e.e ? 'Dates' : 'Date', e.e ? range(e.s, e.e - 1) : dstr(e.s))];
      if (e.e) rows.push(row('Length', `${Math.round(e.e - e.s)} days`));
      let bx: [number, number, number, number];
      const nodes: ChartNode[] = [];
      if (e.e) {
        const x0 = x(e.s);
        const x1 = Math.max(x(e.e), x0 + 8);
        bx = [x0, cy - 5, x1 - x0, 10];
        k.piece.bar(nodes, x0, cy - 5, x1, cy + 5, { role: 'segment', tone: isL ? 'acc' : 't3', radius: 'tag', state: planned ? 'projected' : undefined, grow: 'x', dl: stagger(idx) });
        if (x1 - x0 > measure(e.name, TEXT_SIZE.tick) + 10 && !narrow) k.piece.axisLabel(nodes, x0, cy - 11, e.name, { fade: true, dl: stagger(idx, { from: REVEAL.forecast }) });
      } else {
        const cx = x(e.s);
        bx = [cx - 6, cy - 6, 12, 12];
        k.piece.point(nodes, cx, cy, { tone: isL ? 'acc' : 'ink', kind: planned ? 'hollow' : 'ring', size: 'lg', state: planned ? 'projected' : undefined, grow: 's', dl: stagger(idx) });
      }
      const m = k.mark(e.lane, { title: e.name, rows }, [bx[0] - 6, cy - 12, bx[2] + 12, 24]);
      m.nodes.push(...nodes);
      if (isL) {
        const cx = e.e ? x(e.s) : bx[0] + 6;
        const near = cx > w - 34;
        const g: ChartNode[] = [];
        k.piece.valueLabel(g, near ? cx + 4 : cx, 12, e.name, { anchor: near ? 'end' : 'middle', halo: true });
        k.piece.axisLabel(g, near ? cx + 4 : cx, 26, dstr(e.s), { anchor: near ? 'end' : 'middle', halo: true });
        // the stem ties the callout to its mark; right beside the Today line it would read as a second line, so the Today line does that job
        if (Math.abs(cx - tx) >= 12) k.piece.rule(g, { kind: 'drop', tone: 'acc', x1: cx, y1: 32, x2: cx, y2: cy - 8 });
        k.fg.push({ t: 'g', children: g, fade: true, dl: REVEAL.late, series: e.lane });
      }
    });
  },
};

export const timeCharts = {
  timeline,
} as const;
