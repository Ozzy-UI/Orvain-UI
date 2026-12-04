import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileTile } from '../components/FileTile';
import styles from '@orvain/styles/components/FileTile/FileTile.module.css';
import { fileTile as c } from '../../../../tests/cases/FileTile';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.staticTile, () => {
    const { container } = render(<FileTile name="Onboarding flow.fig" type="fig" meta="Figma · 4.2 MB" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('SPAN');
    expect(root).toHaveClass(cls(styles, 'root'));
    expect(root).not.toHaveClass(cls(styles, 'interactive'));
    expect(root).toHaveAttribute('data-layout', 'tile');
    expect(root.querySelector('[data-type="fig"]')).not.toBeNull();
    expect(screen.getByText('Onboarding flow.fig')).toHaveClass(cls(styles, 'name'));
    expect(screen.getByText('Figma · 4.2 MB')).toHaveClass(cls(styles, 'meta'));
    expect(root.querySelector(`.${cls(styles, 'tick')}`)).toBeNull();
    expect(root.querySelector(`.${cls(styles, 'trailing')}`)).toBeNull();
  });

  it(c.iconFromName, () => {
    const { container } = render(<FileTile name="Q3 forecast.xlsx" />);
    expect(container.querySelector('[data-type="Q3 forecast.xlsx"]')).not.toBeNull();
    expect(container.querySelector(`.${cls(styles, 'meta')}`)).toBeNull();
  });

  it(c.picture, () => {
    const { container } = render(<FileTile name="Hero banner.png" src="/hero.png" />);
    const img = container.querySelector('img') as HTMLImageElement;
    expect(img).toHaveAttribute('src', '/hero.png');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveClass(cls(styles, 'picture'));
    expect(container.querySelector('[data-type]')).toBeNull();
  });

  it(c.layouts, () => {
    const tile = render(<FileTile name="Brief.pdf" surface="light" />).container.firstElementChild as HTMLElement;
    expect(tile).toHaveClass(cls(styles, 'surfaceLight'));
    expect(tile).not.toHaveClass(cls(styles, 'row'));
    const row = render(<FileTile name="Brief.pdf" layout="row" surface="light" />).container.firstElementChild as HTMLElement;
    expect(row).toHaveClass(cls(styles, 'row'));
    expect(row).not.toHaveClass(cls(styles, 'surfaceLight'));
    expect(row).toHaveAttribute('data-layout', 'row');
  });

  it(c.button, async () => {
    const onClick = vi.fn();
    render(<FileTile name="Brief.pdf" meta="PDF · 1.1 MB" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Brief.pdf PDF · 1.1 MB' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass(cls(styles, 'interactive'));
    expect(button).not.toHaveAttribute('aria-pressed');
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it(c.link, () => {
    render(<FileTile name="Brief.pdf" href="/files/brief.pdf" selected />);
    const link = screen.getByRole('link', { name: 'Brief.pdf' });
    expect(link).toHaveAttribute('href', '/files/brief.pdf');
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).not.toHaveAttribute('aria-pressed');
    expect(link).toHaveClass(cls(styles, 'interactive'), cls(styles, 'selected'));
  });

  it(c.selected, () => {
    const { rerender } = render(<FileTile name="Brief.pdf" onClick={() => {}} selected={false} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveClass(cls(styles, 'selected'));
    rerender(<FileTile name="Brief.pdf" onClick={() => {}} selected />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass(cls(styles, 'selected'));
    expect(button).toHaveAttribute('data-selected');
  });

  it(c.tick, () => {
    const { rerender, container } = render(<FileTile layout="row" name="Contract.pdf" onClick={() => {}} tick={false} />);
    const button = screen.getByRole('button');
    const slot = container.querySelector(`.${cls(styles, 'tick')}`) as HTMLElement;
    expect(slot).not.toBeNull();
    expect(slot.querySelector('svg')).toBeNull();
    expect(button).toHaveAttribute('aria-pressed', 'false');
    rerender(<FileTile layout="row" name="Contract.pdf" onClick={() => {}} tick />);
    expect(slot.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).not.toHaveClass(cls(styles, 'selected'));
  });

  it(c.tickLabel, () => {
    render(<FileTile layout="row" name="Contract.pdf" tick tickLabel="Done" />);
    expect(screen.getByRole('img', { name: 'Done' })).toBeInTheDocument();
  });

  it(c.trailing, () => {
    const { container } = render(<FileTile name="Brief.pdf" trailing={<span data-testid="count">4</span>} />);
    const trailing = container.querySelector(`.${cls(styles, 'trailing')}`) as HTMLElement;
    expect(trailing).toContainElement(screen.getByTestId('count'));
    expect(trailing.previousElementSibling).toHaveClass(cls(styles, 'text'));
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    const { unmount } = render(<FileTile name="Brief.pdf" onClick={onClick} disabled />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass(cls(styles, 'disabled'));
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    unmount();
    const { container } = render(<FileTile name="Brief.pdf" href="/files/brief.pdf" onClick={onClick} disabled />);
    const link = container.querySelector('a') as HTMLAnchorElement;
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.passThrough, () => {
    render(<FileTile name="Brief.pdf" onClick={() => {}} className="mine" data-act="file" tabIndex={-1} aria-label="Open Brief.pdf" />);
    const button = screen.getByRole('button', { name: 'Open Brief.pdf' });
    expect(button).toHaveClass('mine');
    expect(button).toHaveAttribute('data-act', 'file');
    expect(button).toHaveAttribute('tabindex', '-1');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <FileTile name="Onboarding flow.fig" meta="Figma · 4.2 MB" />
        <FileTile layout="row" name="Contract.pdf" onClick={() => {}} tick />
        <FileTile name="Brief.pdf" href="/files/brief.pdf" selected trailing={<span>4</span>} />
        <FileTile name="Old brief.pdf" onClick={() => {}} disabled />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
