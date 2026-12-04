import { fireEvent, render, screen } from '@testing-library/vue';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { iconChevronDown } from '@orvain/icons';
import { MetricComparison, MetricFooter, MetricLegend, MetricMeta, MetricPeriod, MetricShell, MetricState, MetricValue } from '../components/MetricParts';
import { metricParts as c } from '../../../../tests/cases/MetricParts';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';
import { axe, cls } from './utils';

const periods = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
];

describe(c.name, () => {
  it(c.shell, async () => {
    const { container, rerender } = render(MetricShell, {
      props: { title: 'Revenue', icon: iconChevronDown, accent: 'purple' },
      slots: { period: '<span>period</span>', footer: '<span>footer</span>', default: '<p>body</p>' },
    });
    expect(screen.getByRole('heading', { level: 3, name: 'Revenue' })).toBeInTheDocument();
    expect(screen.getByText('period')).toBeInTheDocument();
    expect(screen.getByText('footer')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
    await rerender({ title: 'Revenue', busy: true, headingLevel: 2 });
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it(c.segmented, async () => {
    const onChange = vi.fn();
    render(MetricPeriod, { props: { label: 'Revenue', options: periods, modelValue: '30d', onValueChange: onChange } });
    expect(screen.getByRole('radiogroup', { name: 'Revenue period' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '30d' })).toBeChecked();
    await fireEvent.click(screen.getByRole('radio', { name: '90d' }));
    expect(onChange).toHaveBeenCalledWith('90d');
  });

  it(c.menu, async () => {
    const Harness = defineComponent({
      setup() {
        const v = ref('This week');
        return () => h(MetricPeriod, { label: 'Latency', variant: 'menu', options: ['Today', 'This week', 'This month'].map((x) => ({ value: x, label: x })), modelValue: v.value, 'onUpdate:modelValue': (n: string) => (v.value = n) });
      },
    });
    render(Harness);
    const trigger = screen.getByRole('button', { name: /Latency period/ });
    expect(trigger).toHaveTextContent('This week');
    await fireEvent.click(trigger);
    expect(screen.getByRole('menuitemcheckbox', { name: 'This week' })).toHaveAttribute('aria-checked', 'true');
    await fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'This month' }));
    expect(screen.getByRole('button', { name: /Latency period/ })).toHaveTextContent('This month');
  });

  it(c.value, async () => {
    const { container, rerender } = render(MetricValue, { props: { value: 184, unit: 'ms' } });
    expect(container).toHaveTextContent('184ms');
    expect(container).toHaveTextContent('184 ms');
    await rerender({ value: 48210, currency: '$' });
    expect(container).toHaveTextContent('$48,210');
    await rerender({ value: 248300, compact: true, currency: '$', label: '$248,300' });
    expect(container).toHaveTextContent('$248k');
    expect(container).toHaveTextContent('$248,300');
    await rerender({ value: 1240000, compact: true, size: 's' });
    expect(container).toHaveTextContent('1.24M');
  });

  it(c.variant, async () => {
    const { container, rerender } = render(MetricValue, { props: { value: 48210, currency: '$' } });
    expect(container.firstElementChild).not.toHaveClass(cls(styles, 'stat'));
    await rerender({ value: 48210, currency: '$', variant: 'stat' });
    expect(container.firstElementChild).toHaveClass(cls(styles, 'value'), cls(styles, 'stat'));
    await rerender({ value: 2.1, unit: 'days', currency: undefined, variant: 'display', size: 'inherit', decimals: 1, count: true });
    expect(container.firstElementChild).toHaveClass(cls(styles, 'display'));
    expect(container.firstElementChild).not.toHaveClass(cls(styles, 'sizeL'));
    expect(container).toHaveTextContent('2.1 days');
  });

  it(c.roll, async () => {
    const { container, rerender } = render(MetricValue, { props: { value: 12604, roll: true } });
    const strips = () => [...container.querySelectorAll('span[style*="translateY"]')] as HTMLElement[];
    expect(strips()).toHaveLength(5);
    expect(strips()[0]!.style.transform).toBe('translateY(-1.1em)');
    await rerender({ value: 12906, roll: true });
    expect(strips()[2]!.style.transform).toBe('translateY(-9.9em)');
    expect(container).toHaveTextContent('12,906');
  });

  it(c.comparison, async () => {
    const { container, rerender } = render(MetricComparison, { props: { change: 12.4 }, slots: { default: 'vs last month' } });
    expect(container).toHaveTextContent('+12.4%');
    expect(container).toHaveTextContent('up 12.4%, better');
    expect(container).toHaveTextContent('vs last month');
    await rerender({ change: 8.2, invert: true });
    expect(container).toHaveTextContent('up 8.2%, worse');
    await rerender({ change: -6.1, invert: true });
    expect(container).toHaveTextContent('down 6.1%, better');
    await rerender({ change: 2.1, neutral: true, invert: false });
    expect(container).toHaveTextContent('up 2.1%');
    expect(container).not.toHaveTextContent('better');
    await rerender({ change: 0.02, neutral: false });
    expect(container).toHaveTextContent('no change');
    expect(container).toHaveTextContent('0.0%');
    await rerender({ change: 12.4, absolute: '+$1,240' });
    expect(container).toHaveTextContent('+$1,240');
  });

  it(c.ringed, async () => {
    const { container, rerender } = render(MetricComparison, { props: { change: 12.4 }, slots: { default: 'vs last month' } });
    expect(container.querySelector(`.${cls(styles, 'deltaRinged')}`)).toBeNull();
    await rerender({ change: -4.8, appearance: 'ringed' });
    const pill = container.querySelector(`.${cls(styles, 'deltaRinged')}`);
    expect(pill).not.toBeNull();
    expect(pill!.querySelector(`.${cls(styles, 'deltaChevron')}`)).not.toBeNull();
    expect(container).toHaveTextContent('down 4.8%, worse');
  });

  it(c.text, () => {
    const { container } = render(MetricComparison, { slots: { default: 'Target <b>99.9%</b> · 0.12% under' } });
    expect(container).toHaveTextContent('Target 99.9% · 0.12% under');
    expect(container.querySelector('b')).toHaveTextContent('99.9%');
  });

  it(c.meta, async () => {
    const onToggle = vi.fn();
    const items = [
      { key: 'files', label: 'Files', value: '842 GB', share: '59%', tone: 'orange' as const, texture: 'solid' as const },
      { key: 'backups', label: 'Backups', value: '412 GB', share: '29%', tone: 'orange' as const, texture: 'hatch' as const },
      { key: 'logs', label: 'Logs', value: '166 GB', share: '12%', texture: 'tick' as const },
    ];
    const meta = render(MetricMeta, { props: { items: [{ label: 'P95', value: '0.4s' }, { label: 'P99', value: '3.6s' }] } });
    expect(meta.container).toHaveTextContent('P99 3.6s');
    const plain = render(MetricLegend, { props: { items } });
    expect(plain.container).toHaveTextContent('Backups412 GB29%');
    expect(plain.container.querySelector('button')).toBeNull();
    plain.unmount();
    render(MetricLegend, { props: { items, hidden: new Set(['logs']), onToggle } });
    expect(screen.getByRole('button', { name: /Files/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Logs/ })).toHaveAttribute('aria-pressed', 'false');
    await fireEvent.click(screen.getByRole('button', { name: /Logs/ }));
    expect(onToggle).toHaveBeenCalledWith('logs');
  });

  it(c.footer, async () => {
    const onLink = vi.fn();
    const { container, rerender } = render(MetricFooter, { props: { updated: '2 min ago', dateTime: '2026-11-08T09:38', source: 'Stripe', linkLabel: 'View report', onLinkClick: onLink } });
    expect(container).toHaveTextContent('Stripe · Updated 2 min ago');
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-11-08T09:38');
    await fireEvent.click(screen.getByRole('button', { name: /View report/ }));
    expect(onLink).toHaveBeenCalledTimes(1);
    await rerender({ updated: 'just now', linkLabel: 'Open', href: '#open', source: undefined });
    expect(screen.getByRole('link', { name: /Open/ })).toHaveAttribute('href', '#open');
    await rerender({ updated: 'just now', linkLabel: undefined });
    expect(screen.queryByRole('link')).toBeNull();
  });

  it(c.states, async () => {
    const onAction = vi.fn();
    const { rerender } = render(MetricState, { props: { state: 'loading', label: 'Revenue' } });
    expect(screen.getByRole('status')).toHaveTextContent('Loading Revenue');
    await rerender({ state: 'empty', label: 'Revenue', title: 'No data for this period', description: 'Try a longer range.', actionLabel: 'Show last 30 days', onAction });
    expect(screen.getByText('No data for this period')).toBeInTheDocument();
    await fireEvent.click(screen.getByRole('button', { name: 'Show last 30 days' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await rerender({ state: 'error', label: 'Revenue', title: 'Couldn’t load revenue', actionLabel: undefined, onAction });
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load revenue');
    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it(c.axe, async () => {
    const Card = defineComponent({
      setup: () => () =>
        h(MetricShell, { title: 'Revenue', icon: iconChevronDown }, {
          period: () => h(MetricPeriod, { label: 'Revenue', options: periods, modelValue: '30d' }),
          default: () => [
            h(MetricValue, { value: 48210, currency: '$' }),
            h(MetricComparison, { change: 12.4 }, () => 'vs previous 30 days'),
            h(MetricMeta, { items: [{ label: 'Orders', value: '1,284' }] }),
            h(MetricLegend, { items: [{ key: 'a', label: 'Organic', value: '18k', share: '55%', tone: 'blue' }] }),
          ],
          footer: () => h(MetricFooter, { updated: '2 min ago', linkLabel: 'View report' }),
        }),
    });
    const { container } = render(Card);
    expect(await axe(container)).toHaveNoViolations();
  });
});
