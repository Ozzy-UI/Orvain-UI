import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FeedRow } from '../components/FeedRow';
import fr from '@orvain/styles/components/FeedRow/FeedRow.module.css';
import pieces from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';
import text from '@orvain/styles/components/Text/Text.module.css';
import { feedRow as c } from '../../../../tests/cases/FeedRow';

const cls = (map: unknown, key: string) => (map as Record<string, string>)[key]!;
const face = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

describe(c.name, () => {
  it(c.anatomy, () => {
    const { container } = render(<FeedRow data-testid="row" face={face} sentence={<><b>Ava</b> renamed the thread</>} sentenceId="s1" line="Was Launch plan" quote="Looks good to me" time={<time dateTime="2026-11-02">2h</time>} />);
    const row = screen.getByTestId('row');
    expect(row.tagName).toBe('DIV');
    expect(row).toHaveClass(cls(fr, 'root'), cls(fr, 'look-plain'));
    expect(container.querySelector(`.${cls(fr, 'lead')} img`)).not.toBeNull();
    const sentence = container.querySelector('#s1')!;
    expect(sentence.tagName).toBe('P');
    expect(sentence).toHaveClass(cls(fr, 'sentence'), cls(text, 'tone-secondary'));
    expect(sentence).toHaveTextContent('Ava renamed the thread');
    expect(container.querySelector(`.${cls(fr, 'line')}`)).toHaveTextContent('Was Launch plan');
    expect(container.querySelector(`.${cls(fr, 'quote')}`)).toHaveTextContent('Looks good to me');
    expect(container.querySelector(`.${cls(pieces, 'time')} time`)).toHaveTextContent('2h');
    expect(container.querySelector('[data-unread-dot]')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('[data-unread-dot]')).toHaveAttribute('data-on', 'false');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(c.unread, () => {
    const { container, rerender } = render(<FeedRow data-testid="row" sentence="Mia joined" unread />);
    const row = screen.getByTestId('row');
    expect(row).toHaveClass(cls(fr, 'unread'));
    expect(row).toHaveAttribute('data-unread', '');
    expect(container.querySelector(`.${cls(fr, 'sentence')}`)).toHaveClass(cls(text, 'tone-primary'));
    expect(container.querySelector('[data-unread-dot]')).toHaveAttribute('data-on', 'true');
    rerender(<FeedRow data-testid="row" sentence="Mia joined" time="2h" />);
    expect(row).not.toHaveClass(cls(fr, 'unread'));
    expect(row).not.toHaveAttribute('data-unread');
    // a read row keeps the dot's room: it only fades out
    expect(container.querySelector('[data-unread-dot]')).toHaveAttribute('data-on', 'false');
  });

  it(c.meta, () => {
    const { container, rerender } = render(<FeedRow sentence="Mia joined" time="2h" />);
    const inline = container.querySelector(`.${cls(fr, 'metaInline')}`)!;
    expect(inline.parentElement).toHaveClass(cls(fr, 'sentence'));
    expect(container.querySelector(`.${cls(fr, 'body')}`)).not.toHaveClass(cls(fr, 'bodyGutter'));
    rerender(<FeedRow sentence="Mia joined" time="2h" meta="corner" />);
    expect(container.querySelector(`.${cls(fr, 'metaInline')}`)).toBeNull();
    const corner = container.querySelector(`.${cls(fr, 'metaCorner')}`)!;
    expect(corner.parentElement).toHaveClass(cls(fr, 'root'));
    expect(corner).toHaveTextContent('2h');
    expect(container.querySelector(`.${cls(fr, 'body')}`)).toHaveClass(cls(fr, 'bodyGutter'));
  });

  it(c.dotButton, () => {
    const onDotClick = vi.fn();
    const { container } = render(<FeedRow sentence="Mia joined" unread meta="corner" dotLabel="Mark as read" dotShortcut="U" onDotClick={onDotClick} />);
    const dot = screen.getByRole('button', { name: 'Mark as read' });
    expect(dot).toHaveAttribute('tabindex', '-1');
    expect(dot).toHaveAttribute('data-act', 'read');
    expect(dot.querySelector('[data-unread-dot]')).not.toBeNull();
    expect(container.querySelectorAll('[data-unread-dot]')).toHaveLength(1);
    fireEvent.click(dot);
    expect(onDotClick).toHaveBeenCalledTimes(1);
  });

  it(c.file, () => {
    const onFileClick = vi.fn();
    const { container, rerender } = render(<FeedRow sentence="Tom shared a file" file={{ name: 'Brief.pdf', type: 'pdf', meta: 'PDF · 2 MB' }} />);
    const tile = container.querySelector(`.${cls(fr, 'fileTile')}`)!;
    expect(tile.tagName).toBe('SPAN');
    expect(tile).toHaveTextContent('Brief.pdf');
    expect(tile).toHaveTextContent('PDF · 2 MB');
    expect(tile).not.toHaveAttribute('data-act');
    rerender(<FeedRow sentence="Tom shared a file" file={{ name: 'Brief.pdf', type: 'pdf' }} onFileClick={onFileClick} />);
    const button = screen.getByRole('button', { name: /Brief\.pdf/ });
    expect(button).toHaveAttribute('tabindex', '-1');
    expect(button).toHaveAttribute('data-act', 'file');
    fireEvent.click(button);
    expect(onFileClick).toHaveBeenCalledTimes(1);
  });

  it(c.actions, () => {
    const { rerender } = render(<FeedRow data-testid="row" sentence="Mia joined" actionsLabel="Actions" actions={<button type="button">Copy link</button>} />);
    const tray = screen.getByRole('group', { name: 'Actions' });
    expect(tray).toHaveClass(cls(pieces, 'actions'), cls(pieces, 'at-corner'));
    expect(tray).not.toHaveAttribute('data-pinned');
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.getByTestId('row')).not.toHaveClass(cls(fr, 'swapMeta'));
    rerender(<FeedRow data-testid="row" sentence="Mia joined" actionsLabel="Actions" actionsAt="gutter" actionsPinned actions={<button type="button">Copy link</button>} />);
    expect(tray).toHaveClass(cls(pieces, 'at-gutter'));
    expect(tray).toHaveAttribute('data-pinned', '');
    rerender(<FeedRow data-testid="row" sentence="Mia joined" actionsLabel="Actions" actionsAt="middle" actions={<button type="button">Copy link</button>} />);
    expect(tray).toHaveClass(cls(pieces, 'at-middle'));
    expect(screen.getByTestId('row')).toHaveClass(cls(fr, 'swapMeta'));
    rerender(<FeedRow data-testid="row" sentence="Mia joined" />);
    expect(screen.queryByRole('group')).toBeNull();
  });

  it(c.looks, () => {
    const { container, rerender } = render(<FeedRow sentence="Mia joined" role="article" tabIndex={0} look="nested" selected compact className="mine" faces={[face, face]} />);
    const row = screen.getByRole('article');
    expect(row).toHaveAttribute('tabindex', '0');
    expect(row).toHaveClass(cls(fr, 'look-nested'), cls(fr, 'selected'), cls(fr, 'compact'), 'mine');
    expect(row).toHaveAttribute('data-selected', '');
    expect(container.querySelectorAll(`.${cls(fr, 'lead')} img`)).toHaveLength(2);
    rerender(<FeedRow sentence="Mia joined" role="article" look="nested" lead={<i data-testid="lead" />} face={face} />);
    expect(row).toHaveClass(cls(fr, 'look-nested'));
    expect(row).not.toHaveClass(cls(fr, 'selected'));
    expect(screen.getByTestId('lead').parentElement).toHaveClass(cls(fr, 'lead'));
    expect(container.querySelector(`.${cls(fr, 'lead')} img`)).toBeNull();
  });
});
