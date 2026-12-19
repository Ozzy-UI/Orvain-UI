import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertMachine, Announcer, QueueMachine, ToasterMachine, DEFAULT_INSIGHT_LABELS } from '@orvain/utils';
import { alertMachines as c } from '../../../../tests/cases/AlertBlocks';

describe(c.name, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it(c.alertTimer, () => {
    const m = new AlertMachine({ kind: 'simple', look: 'refined', status: 'success' });
    expect(m.getSnapshot().total).toBe(6000);
    m.tick(2000);
    expect(m.getSnapshot().secs).toBe(4);
    m.setHover(true);
    expect(m.getSnapshot().paused).toBe(true);
    m.tick(5000);
    expect(m.getSnapshot().secs).toBe(4);
    m.setHover(false);
    m.toggle();
    expect(m.getSnapshot().open).toBe(true);
    expect(m.getSnapshot().paused).toBe(true);
    const e = new AlertMachine({ kind: 'simple', look: 'refined', status: 'error' });
    expect(e.getSnapshot().total).toBe(0);
    m.destroy();
    e.destroy();
  });

  it(c.alertDismiss, () => {
    const onEvent = vi.fn();
    const m = new AlertMachine({ kind: 'simple', look: 'ring', onEvent });
    m.dismiss();
    expect(m.getSnapshot().out).toBe(true);
    vi.advanceTimersByTime(200);
    expect(m.getSnapshot().closed).toBe(true);
    m.showAgain();
    expect(m.getSnapshot().closed).toBe(false);
    expect(onEvent.mock.calls.map((x) => (x[0] as { type: string }).type)).toEqual(['dismiss', 'show-again']);
    m.destroy();
  });

  it(c.alertJob, () => {
    const m = new AlertMachine({ kind: 'actions', look: 'wash', status: 'warning' });
    m.press(false);
    expect(m.getSnapshot().phase).toBe('busy');
    expect(m.getSnapshot().cur).toBe('info');
    m.tick(1400);
    expect(m.getSnapshot().pct).toBe(50);
    m.tick(1500);
    expect(m.getSnapshot().phase).toBe('done');
    expect(m.getSnapshot().cur).toBe('success');
    m.destroy();
  });

  it(c.toasterStack, () => {
    const say = vi.fn();
    const m = new ToasterMachine({ say });
    for (let i = 0; i < 5; i += 1) m.push({ k: 'info', text: `Message ${i}`, dur: 5000 });
    expect(m.getSnapshot().items).toHaveLength(4);
    const first = m.getSnapshot().items[0]!;
    m.update(first, { text: 'Changed' });
    expect(first.rev).toBe(1);
    m.escape(first);
    expect(m.getSnapshot().items).toHaveLength(3);
    expect(m.getSnapshot().leaving).toHaveLength(2);
    vi.advanceTimersByTime(400);
    expect(m.getSnapshot().leaving).toHaveLength(0);
    const err = m.push({ k: 'error', text: 'Failed', dur: 0 });
    m.clock.vis = true;
    m.tick(60_000);
    expect(m.getSnapshot().items).toContain(err);
    expect(say).toHaveBeenCalled();
    m.destroy();
  });

  it(c.announcer, () => {
    const a = new Announcer();
    a.say('Saved');
    expect(a.getSnapshot().polite).toBe('');
    vi.advanceTimersByTime(50);
    expect(a.getSnapshot().polite).toBe('Saved');
    a.destroy();
  });

  it(c.queue, () => {
    const q = new QueueMachine({ labels: DEFAULT_INSIGHT_LABELS, long: false, autoPlay: false });
    expect(q.getSnapshot().items).toHaveLength(4);
    q.go(-1);
    expect(q.getSnapshot().cur).toBe(3);
    q.go(1);
    expect(q.getSnapshot().cur).toBe(0);
    for (let i = 0; i < 4; i += 1) q.dismiss();
    expect(q.getSnapshot().items).toHaveLength(0);
    q.again();
    expect(q.getSnapshot().items).toHaveLength(4);
    q.destroy();
  });
});
