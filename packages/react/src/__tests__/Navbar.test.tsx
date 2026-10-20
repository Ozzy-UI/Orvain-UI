import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Navbar, type NavbarItem } from '../components/Navbar';
import { navbar as c } from '../../../../tests/cases/Navbar';

const ITEMS: NavbarItem[] = [
  { label: 'Home', href: '#home', secondary: true },
  { label: 'Products', mega: { columns: [{ links: [{ label: 'Blocks', href: '#blocks' }, { label: 'Icons', href: '#icons' }] }] } },
  { label: 'Pricing', href: '#pricing' },
];

/* jsdom has no PointerEvent, so fireEvent.pointerEnter would drop pointerType. */
if (typeof window.PointerEvent === 'undefined') {
  class PointerEventPolyfill extends MouseEvent {
    pointerType: string;
    constructor(type: string, init: ConstructorParameters<typeof MouseEvent>[1] & { pointerType?: string } = {}) {
      super(type, init);
      this.pointerType = init.pointerType ?? '';
    }
  }
  window.PointerEvent = PointerEventPolyfill as unknown as typeof PointerEvent;
}

const panel = () => document.querySelector('[role="region"]') as HTMLElement;

afterEach(() => vi.useRealTimers());

describe(c.name, () => {
  it(c.logoLink, () => {
    render(<Navbar items={ITEMS} brandName="OrvainKit" logoHref="#home" />);
    expect(screen.getByRole('link', { name: 'OrvainKit home' })).toHaveAttribute('href', '#home');
    // The test CSS-module plugin maps class keys to themselves.
    expect(screen.getAllByRole('link', { name: 'Home' })[0]!.closest('li')).toHaveClass('secondary');
  });

  it(c.sheetToggle, async () => {
    render(<Navbar items={ITEMS} actions={[{ label: 'Sign up', variant: 'primary' }]} />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    const sheet = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(sheet).toHaveAttribute('hidden');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName('Close menu');
    expect(sheet).not.toHaveAttribute('hidden');
    await userEvent.keyboard('{Escape}');
    expect(sheet).toHaveAttribute('hidden');
    expect(toggle).toHaveFocus();
  });

  it(c.sheetGroup, async () => {
    render(<Navbar items={ITEMS} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const sheet = document.getElementById(screen.getByRole('button', { name: 'Close menu' }).getAttribute('aria-controls')!)!;
    const group = Array.from(sheet.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Products')!;
    const sub = document.getElementById(group.getAttribute('aria-controls')!)!;
    expect(sub).toHaveAttribute('hidden');
    await userEvent.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    expect(sub).not.toHaveAttribute('hidden');
    expect(sub.querySelectorAll('a')).toHaveLength(2);
  });

  it(c.megaClick, async () => {
    render(<Navbar items={ITEMS} />);
    const trigger = screen.getAllByRole('button', { name: 'Products' })[0]!;
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(panel()).not.toHaveAttribute('hidden');
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it(c.asideMeta, async () => {
    render(<Navbar items={[{ label: 'Stories', mega: { columns: [{ links: [{ label: 'Cases', href: '#cases' }] }], aside: { type: 'subList', heading: 'Customer stories', items: [{ label: 'Northwind', description: 'Migration · 2 weeks', href: '#northwind' }] } } }]} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Stories' })[0]!);
    const row = screen.getByRole('link', { name: /Northwind/ });
    expect(row).toHaveTextContent('Migration · 2 weeks');
  });

  it(c.hoverIntent, () => {
    vi.useFakeTimers();
    render(<Navbar items={ITEMS} />);
    const trigger = screen.getAllByRole('button', { name: 'Products' })[0]!;
    const item = trigger.closest('li')!;
    fireEvent.pointerEnter(item, { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(100));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    act(() => vi.advanceTimersByTime(30));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerLeave(item, { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(250));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    act(() => vi.advanceTimersByTime(60));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
