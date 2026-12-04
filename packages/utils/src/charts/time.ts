import { fmtTrim, measure, type ChartKit } from './kit';
import { type ChartSpec } from './spec';
import type { ChartNode, ChartTipRow, ChartTone } from './scene';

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
const dom = (n: number) => new Date(n * 864e5).getUTCDate();
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const sw = (swatch: ChartTone, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const range = (a: number, b: number) => `${dstr(a)} – ${dstr(b)}`;

/** The marker for "today": a dotted accent drop line with a halo point and a label. */
function todayLine(k: ChartKit, x: number, top: number, bottom: number, labelY: number, labelX = x + 6) {
  const g: ChartNode[] = [];
  k.line(g, x, top, x, bottom, 'dropAcc');
  k.circle(g, x, top, 6, 'acc', { halo: true });
  k.circle(g, x, top, 3, 'acc');
  k.text(g, labelX, labelY, 'Today', { kind: 'vl', strong: true, halo: true });
  k.fg.push({ t: 'g', children: g, fade: true, dl: 700 });
}

/* ====================================================================
 * Gantt
 * ==================================================================== */
export interface GanttData {
  caption: string;
  /** ISO date of today (the progress marker). */
  today: string;
  start: string;
  end: string;
  workstreams: { id: string; name: string }[];
  /** end is the last day of the task. */
  tasks: { id: string; name: string; workstream: string; start: string; end: string; /** How much is done, 0 to 1. Omit to read it from today's date. */ progress?: number | undefined }[];
  /** [task that blocks, task that waits] */
  deps: [string, string][];
  milestones: { name: string; date: string }[];
}

export const gantt: ChartSpec<GanttData> = {
  id: 'gantt',
  name: 'Gantt',
  use: 'Use it for plans: tasks over time, what blocks what, and where today falls.',
  accent: 'blue',
  summary: 'Gantt chart of the Q4 launch plan, 10 tasks across design, engineering and marketing from Sep 1 to Dec 18, with beta on Nov 13 and launch on Dec 15. Today is Nov 8.',
  height: () => 36 + (10 + 1) * 32 + 8,
  legend: () => [
    { key: 'design', label: 'Design 3', tone: 't3', texture: 'none' },
    { key: 'eng', label: 'Engineering 4', tone: 't3', texture: 'none' },
    { key: 'mkt', label: 'Marketing 3', tone: 't3', texture: 'none' },
    { label: 'Done', tone: 't3', texture: 'tick' },
    { label: 'Done so far', tone: 'acc', texture: 'box' },
    { label: 'Still to do', tone: 'acc', texture: 'hatch' },
  ],
  demo: {
    caption: 'Q4 launch plan, 1 Sep to 18 Dec 2026',
    today: '2026-11-08',
    start: '2026-08-31',
    end: '2026-12-22',
    workstreams: [{ id: 'design', name: 'Design' }, { id: 'eng', name: 'Engineering' }, { id: 'mkt', name: 'Marketing' }],
    tasks: [
      { id: 'r', name: 'Research synthesis', workstream: 'design', start: '2026-09-01', end: '2026-09-18' },
      { id: 'wf', name: 'Wireframes', workstream: 'design', start: '2026-09-14', end: '2026-10-02' },
      { id: 'vd', name: 'Visual design', workstream: 'design', start: '2026-09-28', end: '2026-10-23' },
      { id: 'api', name: 'API foundations', workstream: 'eng', start: '2026-09-08', end: '2026-10-09' },
      { id: 'web', name: 'Web app build', workstream: 'eng', start: '2026-10-05', end: '2026-11-20' },
      { id: 'mob', name: 'Mobile app build', workstream: 'eng', start: '2026-10-19', end: '2026-12-04' },
      { id: 'qa', name: 'QA and hardening', workstream: 'eng', start: '2026-11-16', end: '2026-12-11' },
      { id: 'pos', name: 'Positioning', workstream: 'mkt', start: '2026-09-21', end: '2026-10-09' },
      { id: 'site', name: 'Launch site', workstream: 'mkt', start: '2026-11-02', end: '2026-12-04' },
      { id: 'pr', name: 'Press and outreach', workstream: 'mkt', start: '2026-11-30', end: '2026-12-18' },
    ],
    deps: [['r', 'wf'], ['wf', 'vd'], ['vd', 'web'], ['api', 'web'], ['web', 'qa'], ['mob', 'qa'], ['pos', 'site'], ['site', 'pr']],
    milestones: [{ name: 'Beta', date: '2026-11-13' }, { name: 'Launch', date: '2026-12-15' }],
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['Task', 'Workstream', 'Start', 'End'],
    rows: [
      ...d.tasks.map((t) => [t.name, d.workstreams.find((w) => w.id === t.workstream)?.name ?? '', dstr(day(t.start)), dstr(day(t.end))]),
      ...d.milestones.map((m) => [`${m.name} (milestone)`, '', dstr(day(m.date)), dstr(day(m.date))]),
    ],
  }),
  build(k, { w, h, data: d }) {
    const narrow = w < 560;
    const lw = narrow ? 118 : 168;
    const RH = 32;
    const top = 36;
    const start = day(d.start);
    const end = day(d.end);
    const today = day(d.today);
    const tw = w - lw - 10;
    const x = (n: number) => lw + ((n - start) / (end - start)) * tw;
    const tasks = d.tasks.map((t) => ({ ...t, s: day(t.start), e: day(t.end) + 1 }));
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const rows = [{ name: 'Milestones', ws: '', ms: true }, ...tasks.map((t) => ({ name: t.name, ws: t.workstream, ms: false }))];
    k.dim = true;
    rows.forEach((r, i) => {
      const y = top + i * RH;
      k.text(k.bg, 0, y + RH / 2 + 4, r.name, { kind: r.ms ? 'tick' : 'ttl' });
      const sep = i === 0 || (i < rows.length - 1 && rows[i + 1]!.ws !== r.ws);
      if (sep) k.line(k.bg, 0, y + RH, w, y + RH, 'grid');
    });
    k.line(k.bg, 0, top, w, top, 'base');
    // months along the header, weeks as small ticks
    const month = (s: number) => new Date(s * 864e5);
    for (let m = month(start).getUTCMonth() + 1; ; m++) {
      const date = Date.UTC(month(start).getUTCFullYear(), m, 1) / 864e5;
      if (date >= end) break;
      const xx = x(date);
      k.line(k.bg, xx, top, xx, h, 'drop');
      // the month name just left of today gives way to the Today label
      if (!(x(today) - xx >= 0 && x(today) - xx < 40)) k.text(k.bg, xx + 6, 13, MON[((m % 12) + 12) % 12]!, { kind: 'ttl' });
    }
    const pxWeek = (tw / (end - start)) * 7;
    const every = Math.max(1, Math.ceil(26 / pxWeek));
    for (let n = start, i = 0; n < end; n += 7, i++) {
      k.line(k.bg, x(n), top - 3, x(n), top, 'plain', { stroke: 't3', sw: 1 });
      if (i % every === 0) k.text(k.bg, x(n) + 2, 29, String(dom(n)));
    }
    const tick = k.tickPat('t3', 2, 2);
    const hatch = k.hatch('acc', 5, 1.4, 0.07);
    const rowY = (id: string) => top + (1 + tasks.findIndex((t) => t.id === id)) * RH + RH / 2;
    d.deps.forEach(([a, b]) => {
      const A = byId.get(a)!;
      const B = byId.get(b)!;
      const x1 = x(A.e);
      const y1 = rowY(a);
      const x2 = x(B.s);
      const y2 = rowY(b);
      const path = x2 - x1 >= 14 ? `M${x1},${y1}H${x1 + 6}V${y2}H${x2 - 1}` : `M${x1},${y1}H${x1 + 6}V${y2 - RH / 2}H${x2 - 10}V${y2}H${x2 - 1}`;
      k.bg.push({ t: 'path', d: path, stroke: 't3', sw: 1, series: B.workstream, fade: true, dl: 700 });
      k.bg.push({ t: 'path', d: `M${x2 - 1},${y2}l-6,-3.5v7z`, fill: 't3', series: B.workstream, fade: true, dl: 700 });
    });
    tasks.forEach((t, i) => {
      const y = top + (i + 1) * RH + 8;
      const bh = RH - 16;
      const done = t.progress != null ? clamp(t.progress, 0, 1) : clamp((today - t.s) / (t.e - t.s), 0, 1);
      const x0 = x(t.s);
      const bw = Math.max(4, x(t.e) - x0);
      const dx = x0 + bw * done;
      const label = done >= 1 ? 'Done' : done > 0 ? `${Math.round(done * 100)}%` : 'Not started';
      const wsName = d.workstreams.find((q) => q.id === t.workstream)?.name ?? '';
      const after = d.deps.filter((q) => q[1] === t.id).map((q) => row('After', byId.get(q[0])!.name));
      const m = k.mark(t.workstream, {
        title: t.name,
        rows: [sw(done >= 1 ? 't3' : 'acc', wsName, ''), row('Dates', range(t.s, t.e - 1)), row('Duration', `${fmtTrim(((t.e - t.s) / 7).toFixed(1))} weeks`), row('Complete', `${Math.round(done * 100)}%`), ...after],
      }, [x0, y, bw, bh]);
      const bars: ChartNode[] = [];
      if (done >= 1) k.bar(bars, x0, y, x0 + bw, y + bh, 'a', tick, { r: 3 });
      else {
        k.bar(bars, x0, y, x0 + bw, y + bh, 'a', hatch, { r: 4 });
        if (done > 0) k.bar(bars, x0, y, Math.max(x0 + 4, dx), y + bh, 'a', 'acc', { r: 4 });
      }
      m.nodes.push({ t: 'g', children: bars, grow: 'x', dl: i * 45 });
      const outDep = d.deps.some((q) => q[0] === t.id);
      const room = w - (x0 + bw) - 10 > measure(label, 11) + 4;
      const lx = room ? x0 + bw + (outDep ? 12 : 6) : x0 - 6;
      k.text(m.nodes, lx, y + bh / 2 + 4, label, { anchor: room ? 'start' : 'end', strong: done > 0 && done < 1, halo: true, fade: true, dl: 500 + i * 45 });
    });
    /* where milestone names already sit: on a narrow chart (a phone) close
       milestones would write their names over each other ("DesignPublicBeta"),
       so a name that would touch one already drawn is left to its diamond's tip */
    const taken: [number, number][] = [];
    d.milestones.forEach((ms, i) => {
      const cx = x(day(ms.date));
      const cy = top + RH / 2;
      const m = k.mark('milestone', { title: ms.name, rows: [row('Milestone', dstr(day(ms.date))), row('From today', `${Math.round(day(ms.date) - today)} days`)] }, [cx - 8, cy - 8, 16, 16]);
      m.nodes.push({ t: 'path', d: `M${cx},${cy - 6}L${cx + 6},${cy}L${cx},${cy + 6}L${cx - 6},${cy}Z`, fill: 'ink', fade: true, dl: 800 + i * 80 });
      const tw = measure(ms.name, 12, 600);
      const fits = cx + 10 + tw + 4 <= w;
      const span: [number, number] = fits ? [cx - 8, cx + 10 + tw] : [cx - 10 - tw, cx + 8];
      if (!taken.some(([a, b]) => span[0] < b + 6 && span[1] > a - 6)) {
        k.text(m.nodes, fits ? cx + 10 : cx - 10, cy + 4, ms.name, { kind: 'ttl', anchor: fits ? 'start' : 'end', fade: true, dl: 800 + i * 80 });
        taken.push(span);
      } else taken.push([cx - 8, cx + 8]);
      k.line(k.bg, cx, cy + 8, cx, h, 'drop');
    });
    todayLine(k, x(today), top, h, 13);
  },
};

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
    { key: 'rel', label: 'Releases', tone: 't3', texture: 'none' },
    { key: 'cmp', label: 'Campaigns', tone: 't3', texture: 'none' },
    { key: 'inc', label: 'Incidents', tone: 't3', texture: 'none' },
    { key: 'hir', label: 'Hiring', tone: 't3', texture: 'none' },
    { key: 'doc', label: 'Docs', tone: 't3', texture: 'none' },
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
    const lw = narrow ? 0 : 78;
    const LH = 64;
    const top = 38;
    const start = day(d.start);
    const end = day(d.end);
    const today = day(d.today);
    const x = (n: number) => lw + ((n - start) / (end - start)) * (w - lw - 6);
    const li = new Map(d.lanes.map((l, i) => [l.id, i]));
    const hatch = k.hatch('acc', 5, 1.4, 0.07);
    d.lanes.forEach((l, i) => {
      const y = top + i * LH;
      if (narrow) k.text(k.bg, 0, y + 9, l.name);
      else k.text(k.bg, 0, y + LH / 2 + 4, l.name);
      const yy = y + LH / 2 + (narrow ? 6 : 0);
      k.line(k.bg, lw, yy, w, yy, 'track');
    });
    const base = top + d.lanes.length * LH;
    k.line(k.bg, lw, base, w, base, 'base');
    const step = narrow ? 3 : w < 640 ? 2 : 1;
    const y0 = new Date(start * 864e5).getUTCFullYear();
    for (let m = 0; m < 12; m += step) {
      const date = Date.UTC(y0, m, 1) / 864e5;
      k.text(k.bg, x(date), base + 16, MON[m]!);
      k.line(k.bg, x(date), base, x(date), base + 4, 'plain', { stroke: 't2', sw: 1 });
    }
    const tx = x(today);
    k.line(k.bg, tx, top - 6, tx, base, 'drop');
    k.text(k.bg, tx, base + 30, 'Today', { anchor: 'end', kind: 'vl', strong: true });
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
        k.bar(nodes, x0, cy - 5, x1, cy + 5, 'a', planned ? hatch : isL ? 'acc' : 't3', { r: 5, grow: 'x', dl: idx * 30, ring: true });
        if (x1 - x0 > measure(e.name, 11) + 10 && !narrow) k.text(nodes, x0, cy - 11, e.name, { fade: true, dl: 400 + idx * 30 });
      } else {
        const cx = x(e.s);
        bx = [cx - 6, cy - 6, 12, 12];
        k.circle(nodes, cx, cy, 4.5, planned ? hatch : isL ? 'acc' : 'ink', { ring: true, grow: 's', dl: idx * 30 });
      }
      const m = k.mark(e.lane, { title: e.name, rows }, [bx[0] - 6, cy - 12, bx[2] + 12, 24]);
      m.nodes.push(...nodes);
      if (isL) {
        k.circle(k.bg, e.e ? x(e.s) : bx[0] + 6, cy, 7, 'acc', { halo: true });
        const cx = e.e ? x(e.s) : bx[0] + 6;
        const near = cx > w - 34;
        const g: ChartNode[] = [];
        k.text(g, near ? cx + 4 : cx, 12, e.name, { anchor: near ? 'end' : 'middle', kind: 'vlab', halo: true });
        k.text(g, near ? cx + 4 : cx, 26, dstr(e.s), { anchor: near ? 'end' : 'middle', halo: true });
        k.line(g, cx, 32, cx, cy - 8, 'dropAcc');
        k.fg.push({ t: 'g', children: g, fade: true, dl: 700, series: e.lane });
      }
    });
  },
};

export const timeCharts = {
  timeline,
  gantt,
} as const;
