import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { iconCheck } from '@orvain/icons';
import { LoadMoreRow, NowMarker, TimelineRow, TimeStamp } from '../components/blocks/data/TimelineParts';
import stampStyles from '@orvain/styles/components/blocks/data/TimelineParts/TimeStamp.module.css';
import nowStyles from '@orvain/styles/components/blocks/data/TimelineParts/NowMarker.module.css';
import lineStyles from '@orvain/styles/components/blocks/data/TimelineConnectorLine/TimelineConnectorLine.module.css';
import withLineStyles from '@orvain/styles/components/blocks/data/TimelineIconWithLine/TimelineIconWithLine.module.css';
import {
  loadMoreRow as lm,
  nowMarker as nm,
  timelineRow as tr,
  timeStamp as ts,
} from '../../../../tests/cases/TimelineRows';
import { axe, cls } from './utils';

describe(ts.name, () => {
  it(ts.time, () => {
    render(<TimeStamp dateTime="14:05">2:05 PM</TimeStamp>);
    const time = screen.getByText('2:05 PM').closest('time')!;
    expect(time).toHaveAttribute('datetime', '14:05');
    expect(time.querySelector('[data-intent="neutral"]')).not.toBeNull();
  });

  it(ts.tones, () => {
    const { container, rerender } = render(<TimeStamp>9:00</TimeStamp>);
    const badge = () => container.querySelector('time')!.firstElementChild!;
    expect(badge()).not.toHaveClass(cls(stampStyles, 'live'), cls(stampStyles, 'late'));
    rerender(<TimeStamp tone="live">9:00</TimeStamp>);
    expect(badge()).toHaveClass(cls(stampStyles, 'live'));
    rerender(<TimeStamp tone="late">9:00</TimeStamp>);
    expect(badge()).toHaveClass(cls(stampStyles, 'late'));
    expect(badge()).not.toHaveClass(cls(stampStyles, 'live'));
  });
});

describe(nm.name, () => {
  it(nm.label, () => {
    const { container } = render(<NowMarker time="2:05 PM" dateTime="14:05" />);
    expect(screen.getByText('Now · 2:05 PM').closest('time')).toHaveAttribute('datetime', '14:05');
    expect(container.querySelector(`.${cls(lineStyles, 'horizontal')}`)).not.toBeNull();
  });

  it(nm.custom, () => {
    render(<NowMarker label="Today" trailing={<span>4 still open</span>} />);
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('4 still open')).toBeInTheDocument();
  });

  it(nm.vertical, () => {
    const { container } = render(<NowMarker axis="vertical" trailing={<span>4 still open</span>} />);
    expect(container.firstElementChild).toHaveClass(cls(nowStyles, 'vertical'));
    expect(container.querySelector(`.${cls(lineStyles, 'horizontal')}`)).toBeNull();
    expect(screen.queryByText('4 still open')).toBeNull();
  });
});

describe(lm.name, () => {
  it(lm.labels, () => {
    const { rerender } = render(<LoadMoreRow />);
    expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument();
    rerender(<LoadMoreRow count={4} />);
    expect(screen.getByRole('button', { name: 'Show 4 more' })).toBeInTheDocument();
    rerender(<LoadMoreRow count={4} label="Older" />);
    expect(screen.getByRole('button', { name: 'Older' })).toBeInTheDocument();
  });

  it(lm.click, () => {
    const onClick = vi.fn();
    render(<LoadMoreRow onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(lm.loading, () => {
    const onClick = vi.fn();
    render(<LoadMoreRow loading onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe(tr.name, () => {
  const bars = (el: Element) => [...el.querySelectorAll(`.${cls(withLineStyles, 'bar')}`)];

  it(tr.anatomy, () => {
    const { container } = render(
      <TimelineRow time="9:00" state="success" icon={iconCheck} statusLabel="Done" trailing={<b>Badge</b>}>
        Picked up
      </TimelineRow>,
    );
    expect(screen.getByText('9:00').closest('time')).not.toBeNull();
    expect(screen.getByRole('img', { name: 'Done' })).toBeInTheDocument();
    expect(screen.getByText('Picked up')).toBeInTheDocument();
    expect(screen.getByText('Badge')).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it(tr.rail, () => {
    const { container, rerender } = render(<TimelineRow>Row</TimelineRow>);
    expect(bars(container)).toHaveLength(1);
    expect(bars(container)[0]).not.toHaveClass(cls(lineStyles, 'dashed'));
    rerender(<TimelineRow futureRail>Row</TimelineRow>);
    expect(bars(container)[0]).toHaveClass(cls(lineStyles, 'dashed'));
    rerender(<TimelineRow last>Row</TimelineRow>);
    expect(bars(container)).toHaveLength(0);
  });

  it(tr.current, () => {
    const { container, rerender } = render(<TimelineRow state="active">Now</TimelineRow>);
    expect(container.firstElementChild).toHaveAttribute('aria-current', 'step');
    rerender(<TimelineRow>Later</TimelineRow>);
    expect(container.firstElementChild).not.toHaveAttribute('aria-current');
  });

  it(tr.plain, () => {
    const { container } = render(<TimelineRow>Row</TimelineRow>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.firstElementChild).not.toHaveAttribute('tabindex');
  });

  it(tr.interactive, () => {
    const onClick = vi.fn();
    const { rerender } = render(<TimelineRow onClick={onClick}>Row</TimelineRow>);
    const row = screen.getByRole('button');
    expect(row).toHaveAttribute('tabindex', '0');
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: ' ' });
    fireEvent.keyDown(row, { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(row).not.toHaveAttribute('aria-expanded');
    rerender(<TimelineRow onClick={onClick} expanded>Row</TimelineRow>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    rerender(<TimelineRow onClick={onClick} expanded={false}>Row</TimelineRow>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it(tr.axe, async () => {
    const { container } = render(
      <div>
        <TimelineRow time="9:00" state="success" icon={iconCheck}>Picked up</TimelineRow>
        <TimelineRow state="active" onClick={() => {}}>On the way</TimelineRow>
        <TimelineRow last futureRail>Delivered</TimelineRow>
        <NowMarker time="2:05 PM" />
        <LoadMoreRow count={3} />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
