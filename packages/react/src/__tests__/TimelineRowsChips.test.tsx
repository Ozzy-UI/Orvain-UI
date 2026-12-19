import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { iconDelete, iconLink } from '@orvain/icons';
import {
  AttachmentList,
  AttachmentRow,
  LinkChip,
  MentionChip,
  PersonByline,
  QuoteBlock,
  TaskRow,
} from '../components/blocks/data/TimelineParts';

describe('LinkChip', () => {
  it('is a button with the label and fires onClick', () => {
    const onClick = vi.fn();
    render(<LinkChip label="Open ticket" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: /Open ticket/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it('is a link with an href', () => {
    render(<LinkChip label="Docs" href="https://example.com" />);
    expect(screen.getByRole('link', { name: /Docs/ }).getAttribute('href')).toBe('https://example.com');
  });
  it('passes aria-expanded for a peek', () => {
    render(<LinkChip label="Peek" aria-expanded={true} aria-controls="p" onClick={() => {}} />);
    expect(screen.getByRole('button').getAttribute('aria-expanded')).toBe('true');
  });
});

describe('MentionChip', () => {
  it('prefixes @ once and is plain text without an action', () => {
    const { container } = render(
      <>
        <MentionChip name="Morgan" />
        <MentionChip name="@Ethan" />
      </>,
    );
    expect(container.textContent).toBe('@Morgan@Ethan');
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('is a button or a link when it acts', () => {
    const onClick = vi.fn();
    render(
      <>
        <MentionChip name="Morgan" onClick={onClick} />
        <MentionChip name="Ethan" href="/u/ethan" />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: '@Morgan' }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: '@Ethan' }).getAttribute('href')).toBe('/u/ethan');
  });
  it('a disabled mention button cannot be pressed', () => {
    const onClick = vi.fn();
    render(<MentionChip name="Morgan" onClick={onClick} disabled />);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('QuoteBlock', () => {
  it('renders text and mentions as chips', () => {
    render(<QuoteBlock parts={['Thanks ', { mention: 'Morgan' }, ' for this']} />);
    const quote = document.querySelector('blockquote')!;
    expect(quote.textContent).toBe('Thanks @Morgan for this');
  });
  it('toggles Show more / Show less with aria-expanded', () => {
    const onExpandedChange = vi.fn();
    render(<QuoteBlock expandable onExpandedChange={onExpandedChange}>Long text</QuoteBlock>);
    const btn = screen.getByRole('button', { name: 'Show more' });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(btn);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Show less' }).getAttribute('aria-expanded')).toBe('true');
  });
  it('has no toggle unless expandable', () => {
    render(<QuoteBlock>Short</QuoteBlock>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('AttachmentRow and AttachmentList', () => {
  it('shows name, size and a spoken done tick', () => {
    render(<AttachmentRow name="brief.pdf" size="2.4 MB" done />);
    expect(screen.getAllByText('brief.pdf')[0]).toBeTruthy();
    expect(screen.getByText('2.4 MB')).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
  });
  it('is a button when it acts and static otherwise', () => {
    const onClick = vi.fn();
    const { rerender } = render(<AttachmentRow name="a.pdf" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
    rerender(<AttachmentRow name="a.pdf" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('the list opens an item by its index, links keep their href', () => {
    const onOpen = vi.fn();
    render(
      <AttachmentList
        aria-label="Files"
        onOpen={onOpen}
        items={[{ name: 'a.pdf' }, { name: 'b.png', href: '/b' }]}
      />,
    );
    const list = screen.getByRole('list', { name: 'Files' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    fireEvent.click(within(list).getByRole('button', { name: /a\.pdf/ }));
    expect(onOpen).toHaveBeenCalledWith({ name: 'a.pdf' }, 0);
    expect(within(list).getByRole('link', { name: /b\.png/ }).getAttribute('href')).toBe('/b');
  });
});

describe('PersonByline', () => {
  it('shows the name, a role tag and the meta', () => {
    render(<PersonByline name="Ethan Cole" initials="EC" role="Owner" meta="2:05 PM" />);
    expect(screen.getByText('Ethan Cole')).toBeTruthy();
    expect(screen.getByText('Owner')).toBeTruthy();
    expect(screen.getByText('2:05 PM')).toBeTruthy();
  });
  it('leaves the role out when there is none', () => {
    render(<PersonByline name="Ethan Cole" initials="EC" />);
    expect(screen.queryByText('Owner')).toBeNull();
  });
});

const MENU = [
  { id: 'link', label: 'Copy link', icon: iconLink },
  { id: 'delete', label: 'Delete task', icon: iconDelete, destructive: true },
];

describe('TaskRow', () => {
  it('ticks through a real checkbox', () => {
    const onDoneChange = vi.fn();
    render(
      <ul>
        <TaskRow title="Send the brief" onDoneChange={onDoneChange} />
      </ul>,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: 'Send the brief' }));
    expect(onDoneChange).toHaveBeenCalledWith(true);
  });
  it('shows the due Badge and the done note only when done', () => {
    const { rerender } = render(<TaskRow title="T" due="Today" dueSoon doneNote="Done 10:30" />);
    expect(screen.getByText('Today')).toBeTruthy();
    expect(screen.queryByText('Done 10:30')).toBeNull();
    rerender(<TaskRow title="T" due="Today" done doneNote="Done 10:30" />);
    expect(screen.getByText('Done 10:30')).toBeTruthy();
  });
  it('subtasks are real checkboxes behind a toggle button', () => {
    const onSubtaskChange = vi.fn();
    render(
      <TaskRow
        title="Ship"
        subtasks={[{ label: 'Draft', done: true }, { label: 'Review' }]}
        onSubtaskChange={onSubtaskChange}
      />,
    );
    const toggle = screen.getByRole('button', { name: '1 of 2 subtasks' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Review' }));
    expect(onSubtaskChange).toHaveBeenCalledWith(1, true);
  });
  it('has no menu button without menu items', () => {
    render(<TaskRow title="T" />);
    expect(screen.queryByRole('button', { name: /More actions/ })).toBeNull();
  });
  it('opens the menu, picks a row and closes', () => {
    const onMenuSelect = vi.fn();
    render(<TaskRow title="Ship" menuItems={MENU} onMenuSelect={onMenuSelect} />);
    const more = screen.getByRole('button', { name: 'More actions for Ship' });
    expect(more.getAttribute('aria-haspopup')).toBe('menu');
    fireEvent.click(more);
    expect(more.getAttribute('aria-expanded')).toBe('true');
    const menu = screen.getByRole('menu', { name: 'Actions for Ship' });
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(2);
    fireEvent.click(within(menu).getByRole('menuitem', { name: /Delete task/ }));
    expect(onMenuSelect).toHaveBeenCalledWith('delete');
    expect(more.getAttribute('aria-expanded')).toBe('false');
  });
  it('arrows move through the menu, Escape closes it and focus goes back', () => {
    render(<TaskRow title="Ship" menuItems={MENU} />);
    const more = screen.getByRole('button', { name: 'More actions for Ship' });
    more.focus();
    fireEvent.keyDown(more, { key: 'ArrowDown' });
    const items = screen.getAllByRole('menuitem');
    expect(document.activeElement).toBe(items[0]);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(items[1]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(more);
  });
  it('a disabled row ticks nothing and opens no menu', () => {
    render(<TaskRow title="Ship" disabled menuItems={MENU} />);
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: /More actions/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});
