import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { iconChevronDown } from '@orvain/icons';
import {
  MetricComparison,
  MetricFooter,
  MetricKey,
  MetricLegend,
  MetricPeriod,
  MetricShell,
  MetricState,
  MetricTile,
  MetricValue,
} from '../components/MetricParts';
import * as parts from '../components/MetricParts';
import { metricParts as c } from '../../../../tests/cases/MetricParts';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';
import badgeStyles from '@orvain/styles/components/Badge/Badge.module.css';
import { axe, cls } from './utils';

const periods = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
];

describe(c.name, () => {
  it(c.shell, () => {
    const { container, rerender } = render(
      <MetricShell title="Revenue" icon={iconChevronDown} accent="purple" period={<span>period</span>} footer={<span>footer</span>}>
        <p>body</p>
      </MetricShell>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Revenue' })).toBeInTheDocument();
    expect(screen.getByText('period')).toBeInTheDocument();
    expect(screen.getByText('footer')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.firstElementChild?.tagName).toBe('ARTICLE');
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
    rerender(
      <MetricShell
        title="Revenue"
        headingLevel={2}
        periods={{ label: 'Revenue', options: periods, value: '30d', onValueChange: () => undefined }}
        footerProps={{ updated: '2 min ago', linkLabel: 'View report' }}
      />,
    );
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Revenue period' })).toBeInTheDocument();
    expect(container).toHaveTextContent('Updated 2 min ago');
    expect(screen.getByRole('button', { name: /View report/ })).toBeInTheDocument();
  });

  it(c.shellState, () => {
    const onAction = vi.fn();
    const { container, rerender } = render(
      <MetricShell title="Revenue" state="loading">
        <p>body</p>
      </MetricShell>,
    );
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading Revenue');
    expect(screen.queryByText('body')).toBeNull();
    rerender(
      <MetricShell title="Revenue" state="empty" stateTitle="No data" stateDescription="Try a longer range." stateActionLabel="Show 30 days" onStateAction={onAction}>
        <p>body</p>
      </MetricShell>,
    );
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
    expect(screen.getByText('No data')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show 30 days' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    rerender(<MetricShell title="Revenue" state="error" stateTitle="Couldn’t load" onStateAction={onAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it(c.segmented, () => {
    const onChange = vi.fn();
    render(<MetricPeriod label="Revenue" options={periods} value="30d" onValueChange={onChange} />);
    const group = screen.getByRole('radiogroup', { name: 'Revenue period' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '30d' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: '90d' }));
    expect(onChange).toHaveBeenCalledWith('90d');
  });

  it(c.menu, () => {
    function Harness() {
      const [v, setV] = useState('This week');
      return <MetricPeriod label="Latency" variant="menu" options={['Today', 'This week', 'This month'].map((x) => ({ value: x, label: x }))} value={v} onValueChange={setV} />;
    }
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: /Latency period/ });
    expect(trigger).toHaveTextContent('This week');
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitemcheckbox', { name: 'This week' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'This month' }));
    expect(screen.getByRole('button', { name: /Latency period/ })).toHaveTextContent('This month');
  });

  it(c.value, () => {
    const { container, rerender } = render(<MetricValue value={184} unit="ms" />);
    expect(container).toHaveTextContent('184ms');
    expect(container).toHaveTextContent('184 ms');
    rerender(<MetricValue value={48210} currency="$" />);
    expect(container).toHaveTextContent('$48,210');
    rerender(<MetricValue value={248300} compact currency="$" label="$248,300" />);
    expect(container).toHaveTextContent('$248k');
    expect(container).toHaveTextContent('$248,300');
    rerender(<MetricValue value={1240000} compact size="sm" />);
    expect(container).toHaveTextContent('1.24M');
  });

  it(c.variant, () => {
    const { container, rerender } = render(<MetricValue value={48210} currency="$" />);
    expect(container.firstElementChild).not.toHaveClass(cls(styles, 'stat'));
    rerender(<MetricValue value={48210} currency="$" variant="stat" />);
    expect(container.firstElementChild).toHaveClass(cls(styles, 'value'), cls(styles, 'stat'));
    rerender(<MetricValue value={2.1} unit="days" variant="display" size="inherit" decimals={1} count />);
    expect(container.firstElementChild).toHaveClass(cls(styles, 'display'));
    expect(container.firstElementChild).not.toHaveClass(cls(styles, 'sizeL'));
    expect(container).toHaveTextContent('2.1 days');
  });

  it(c.roll, () => {
    const { container, rerender } = render(<MetricValue value={12604} roll />);
    const strips = () => [...container.querySelectorAll('span[style*="--digit"]')] as HTMLElement[];
    expect(strips()).toHaveLength(5);
    expect(strips()[0]!.style.getPropertyValue('--digit')).toBe('1');
    rerender(<MetricValue value={12906} roll />);
    expect(strips()[2]!.style.getPropertyValue('--digit')).toBe('9');
    expect(container).toHaveTextContent('12,906');
  });

  it(c.comparison, () => {
    const { container, rerender } = render(<MetricComparison change={12.4}>vs last month</MetricComparison>);
    expect(container).toHaveTextContent('+12.4%');
    expect(container).toHaveTextContent('up 12.4%, better');
    expect(container).toHaveTextContent('vs last month');
    rerender(<MetricComparison change={8.2} invert>vs yesterday</MetricComparison>);
    expect(container).toHaveTextContent('up 8.2%, worse');
    rerender(<MetricComparison change={-6.1} invert>vs last month</MetricComparison>);
    expect(container).toHaveTextContent('down 6.1%, better');
    rerender(<MetricComparison change={2.1} neutral>vs last week</MetricComparison>);
    expect(container).toHaveTextContent('up 2.1%');
    expect(container).not.toHaveTextContent('better');
    rerender(<MetricComparison change={0.02}>vs last month</MetricComparison>);
    expect(container).toHaveTextContent('no change');
    expect(container).toHaveTextContent('0.0%');
    rerender(<MetricComparison change={12.4} absolute="+$1,240">vs last month</MetricComparison>);
    expect(container).toHaveTextContent('+$1,240');
  });

  it(c.ringed, () => {
    const { container, rerender } = render(<MetricComparison change={-4.8}>vs last month</MetricComparison>);
    const pill = container.querySelector(`.${cls(styles, 'delta')}`)!;
    expect(pill).toHaveClass(cls(badgeStyles, 'appSoft'), cls(badgeStyles, 'intentError'));
    expect(pill.querySelector(`.${cls(styles, 'deltaGlyph')}`)).not.toBeNull();
    expect(container).toHaveTextContent('down 4.8%, worse');
    rerender(<MetricComparison change={12.4} bare>vs last month</MetricComparison>);
    const bare = container.querySelector(`.${cls(styles, 'delta')}`)!;
    expect(bare).toHaveClass(cls(badgeStyles, 'appPlain'), cls(badgeStyles, 'intentSuccess'), cls(styles, 'deltaBare'));
  });

  it(c.text, () => {
    const { container } = render(
      <MetricComparison>
        Target <b>99.9%</b> · 0.12% under
      </MetricComparison>,
    );
    expect(container).toHaveTextContent('Target 99.9% · 0.12% under');
    expect(container.querySelector('b')).toHaveTextContent('99.9%');
    expect(container).not.toHaveTextContent('%,');
  });

  it(c.key, () => {
    const { container, rerender } = render(
      <MetricKey value={<MetricValue value={48210} currency="$" />} comparison={<MetricComparison change={12.4}>vs last month</MetricComparison>} facts={[{ label: 'P95', value: '0.4s' }, { label: 'P99', value: '3.6s' }]} />,
    );
    expect(container).toHaveTextContent('$48,210');
    expect(container).toHaveTextContent('vs last month');
    expect(container.querySelector('dl')).not.toBeNull();
    expect(container.querySelectorAll('dt')).toHaveLength(2);
    expect(container).toHaveTextContent('P99');
    expect(container).toHaveTextContent('3.6s');
    rerender(<MetricKey value={<MetricValue value={1} />} comparison={null} />);
    expect(container.querySelector('dl')).toBeNull();
  });

  it(c.tile, () => {
    const { container, rerender } = render(
      <MetricTile title="Revenue" icon={iconChevronDown} value={<MetricValue value={48210} currency="$" size="md" />} comparison={<MetricComparison change={12.4}>vs last month</MetricComparison>} chart={<i data-testid="chart" />} />,
    );
    expect(container.firstElementChild?.tagName).toBe('ARTICLE');
    expect(screen.getByRole('heading', { level: 3, name: 'Revenue' })).toBeInTheDocument();
    expect(screen.getByTestId('chart')).toBeInTheDocument();
    rerender(
      <MetricTile framed={false} title="Revenue" value={<MetricValue value={48210} currency="$" size="md" />} comparison={<MetricComparison change={12.4}>vs last month</MetricComparison>} />,
    );
    expect(container.querySelector('article')).toBeNull();
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByRole('group', { name: 'Revenue' })).toHaveClass(cls(styles, 'tileBare'));
    expect(container).toHaveTextContent('$48,210');
  });

  it(c.legend, () => {
    const onToggle = vi.fn();
    const items = [
      { key: 'files', label: 'Files', value: '842 GB', share: '59%', tone: 'orange' as const },
      { key: 'backups', label: 'Backups', value: '412 GB', share: '29%', tone: 'orange' as const, texture: 'hatch' as const },
      { key: 'logs', label: 'Logs', value: '166 GB', share: '12%', texture: 'tick' as const },
    ];
    const { container, rerender } = render(<MetricLegend items={items} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(container).toHaveTextContent('Backups412 GB29%');
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<MetricLegend items={items} hidden={new Set(['logs'])} onToggle={onToggle} />);
    expect(screen.getByRole('button', { name: /Files/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Logs/ })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: /Logs/ }));
    expect(onToggle).toHaveBeenCalledWith('logs');
  });

  it(c.removed, () => {
    expect('MetricMeta' in parts).toBe(false);
    expect('MetricKey' in parts).toBe(true);
    expect('MetricTile' in parts).toBe(true);
  });

  it(c.footer, () => {
    const onLink = vi.fn();
    const { container, rerender } = render(<MetricFooter updated="2 min ago" dateTime="2026-11-08T09:38" source="Stripe" linkLabel="View report" onLinkClick={onLink} />);
    expect(container).toHaveTextContent('Stripe · Updated 2 min ago');
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-11-08T09:38');
    fireEvent.click(screen.getByRole('button', { name: /View report/ }));
    expect(onLink).toHaveBeenCalledTimes(1);
    rerender(<MetricFooter updated="just now" linkLabel="Open" href="#open" />);
    expect(screen.getByRole('link', { name: /Open/ })).toHaveAttribute('href', '#open');
    rerender(<MetricFooter updated="just now" />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it(c.states, () => {
    const onAction = vi.fn();
    const { rerender } = render(<MetricState state="loading" label="Revenue" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading Revenue');
    expect(document.querySelectorAll('[data-shape]').length).toBeGreaterThan(0);
    rerender(<MetricState state="empty" label="Revenue" title="No data for this period" description="Try a longer range." actionLabel="Show last 30 days" onAction={onAction} />);
    expect(screen.getByText('No data for this period')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show last 30 days' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    rerender(<MetricState state="error" label="Revenue" title="Couldn’t load revenue" onAction={onAction} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load revenue');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it(c.axe, async () => {
    const { container } = render(
      <MetricShell title="Revenue" icon={iconChevronDown} period={<MetricPeriod label="Revenue" options={periods} value="30d" onValueChange={() => undefined} />} footer={<MetricFooter updated="2 min ago" linkLabel="View report" />}>
        <MetricKey value={<MetricValue value={48210} currency="$" />} comparison={<MetricComparison change={12.4}>vs previous 30 days</MetricComparison>} facts={[{ label: 'Orders', value: '1,284' }]} />
        <MetricLegend items={[{ key: 'a', label: 'Organic', value: '18k', share: '55%', tone: 'blue' }]} />
      </MetricShell>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
