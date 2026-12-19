import { describe, expect, it } from 'vitest';
import { MAX_TIME_TRACK_TICKS, timeTrackTicks } from './agent';
import { foldModel, type DayInput } from './calendar/dayView';
import { buildChart, chartSpecs } from './charts/index';
import { MAX_NETWORK_NODES } from './charts/flow';
import { tokenizeCode } from './codeTokenizer';
import { faqInline } from './faq';
import { inpMakePassword, inpNewSlug, inpSecureIndex } from './inputs';
import { fileIconFamily, fileIconMarkup } from './lists/fileIcon';
import { linkEmbedCode } from './popovers/links';
import { parseRichText, richTextDocText } from './richText/model';

describe('faqInline links (F-0fd7202d03)', () => {
  it('keeps http(s), mailto, tel and relative links', () => {
    for (const href of ['https://a.dev/x', 'http://a.dev', 'mailto:a@b.dev', 'tel:+1555', '/docs', '#top', '?q=1']) {
      expect(faqInline(`[go](${href})`)).toEqual([{ text: 'go', href }]);
    }
  });
  it('drops scripting schemes, including control-character tricks', () => {
    for (const href of ['javascript:alert', ' JavaScript:alert', 'java\tscript:alert', 'data:text/html,x', 'vbscript:x']) {
      expect(faqInline(`[go](${href})`)).toEqual([{ text: 'go' }]);
    }
  });
});

describe('timeTrackTicks cap (F-c38656dc27)', () => {
  it('stops at the cap and survives non-finite input', () => {
    expect(timeTrackTicks(0, 1e12, 1e12).length).toBeLessThanOrEqual(MAX_TIME_TRACK_TICKS);
    expect(timeTrackTicks(0, Infinity)).toEqual([]);
    expect(timeTrackTicks(0, 60, 6)).toEqual([0, 10, 20, 30, 40, 50, 60]);
  });
});

describe('day view fold clamps (F-669f72b1fb)', () => {
  it('keeps ticks bounded for events far outside a day', () => {
    const t = ((k: string) => k) as unknown as DayInput['t'];
    const events = [{ id: 'a', title: 'x', date: '2026-01-05', start: 0, end: 5e7, tone: 'blue' }] as unknown as DayInput['events'];
    const m = foldModel({
      events, now: { day: '2026-01-05', minutes: 600 } as DayInput['now'], sel: '2026-01-06', width: 800, query: '', draft: { iso: '2026-01-06', start: -5e7, end: 5e7 },
      weekStartsOn: 1, locale: 'en', daysOff: [], t, unfolded: new Set(),
    } as DayInput);
    for (const r of m.rows) if (r.kind === 'free') expect(r.ticks.length).toBeLessThanOrEqual(24);
  });
});

describe('distribution and flow extents (F-39b3e0e7c2, F-c1b2d51256, F-a4781d7271)', () => {
  it('histogram, violin and ridgeline finish with infinite or huge extents', () => {
    const hist = chartSpecs.histogram.demo;
    expect(() => buildChart('histogram', { uid: 'u', width: 560, data: { ...hist, max: Infinity } })).not.toThrow();
    expect(() => buildChart('histogram', { uid: 'u', width: 560, data: { ...hist, max: 1e12 } })).not.toThrow();
    const vio = chartSpecs.violin.demo;
    expect(() => buildChart('violin', { uid: 'u', width: 560, data: { ...vio, max: 1e12 } })).not.toThrow();
    const rid = chartSpecs.ridgeline.demo;
    expect(() => buildChart('ridgeline', { uid: 'u', width: 560, data: { ...rid, domain: [0, 1e12] } as never })).not.toThrow();
  });
  it('chord ignores negative and non-finite entries', () => {
    const d = chartSpecs.chord.demo;
    const matrix = d.matrix.map((r) => r.map(() => -5));
    matrix[0]![1] = 1e-9;
    matrix[1]![0] = NaN;
    const m = buildChart('chord', { uid: 'u', width: 560, data: { ...d, matrix } });
    expect(JSON.stringify(m.scene).length).toBeLessThan(2_000_000);
  });
  it('network keeps only the first nodes', () => {
    const d = chartSpecs.network.demo;
    const nodes = Array.from({ length: MAX_NETWORK_NODES * 2 }, (_, i) => ({ id: `n${i}`, group: 'edge' }));
    const links = nodes.slice(1).map((n, i) => ({ source: nodes[i]!.id, target: n.id, value: 1 }));
    const m = buildChart('network', { uid: 'u', width: 560, data: { ...d, nodes, links } });
    expect(m.scene).toBeTruthy();
  }, 30000);
});

describe('tokenizer limits (F-732459e037)', () => {
  it('many script tags and deep JSX finish and keep every character', () => {
    const html = '<script>1</script>'.repeat(3000);
    expect(tokenizeCode(html, 'html').flat().map((t) => t.content).join('')).toBe(html);
    const jsx = '{<a>'.repeat(5000);
    expect(tokenizeCode(jsx, 'jsx').flat().map((t) => t.content).join('')).toBe(jsx);
  });
});

describe('rich text limits (F-4d747a1490, F-6b2c0caf43)', () => {
  it('deeply nested markup does not overflow the stack', () => {
    const doc = parseRichText('<span>'.repeat(50000) + 'deep');
    expect(richTextDocText(doc)).toContain('deep');
  });
  it('many raw-text tags parse', () => {
    expect(() => parseRichText('<style>a</style>x'.repeat(3000))).not.toThrow();
  });
});

describe('fileIcon own keys (F-e668e85ae4)', () => {
  it('treats prototype names as unknown files', () => {
    for (const t of ['constructor', '__proto__', 'toString', 'x.hasOwnProperty']) {
      expect(fileIconFamily(t)).toBe('archive');
      expect(fileIconMarkup(t, 40)).toContain('data-type="file"');
    }
    expect(fileIconFamily('report.xlsx')).toBe('sheet');
  });
});

describe('secure random inputs (F-0a316506ee)', () => {
  it('indexes are in range and cover the range', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = inpSecureIndex(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
      seen.add(v);
    }
    expect(seen.size).toBe(7);
  });
  it('passwords and slugs keep their shape and differ run to run', () => {
    const p = inpMakePassword();
    expect(p).toMatch(/^[A-Za-z0-9]{6}-[A-Za-z0-9]{6}-[A-Za-z0-9]{6}$/);
    expect(inpMakePassword()).not.toBe(p);
    expect(inpNewSlug('orvain.dev/s/old', 6)).toMatch(/^orvain\.dev\/s\/[A-Za-z0-9]{6}$/);
  });
  it('a seeded rnd stays deterministic', () => {
    expect(inpMakePassword(() => 0)).toBe(inpMakePassword(() => 0));
  });
});

describe('linkEmbedCode escaping (F-ee71a9a8ef)', () => {
  it('escapes attribute-breaking characters in the url', () => {
    const code = linkEmbedCode('example.com/d/x" onload="alert(1)&a=<b>\'');
    expect(code).toContain('src="https://example.com/embed/x&quot; onload=&quot;alert(1)&amp;a=&lt;b&gt;&#39;"');
    expect(code.match(/"/g)!.length).toBe(8);
  });
});
