import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { KanbanCard, kanbanCardDragClasses } from '../components/KanbanCard';
import { KanbanAddRow, KanbanColumn, kanbanColumnDragClasses } from '../components/KanbanColumn';
import kc from '@orvain/styles/components/KanbanCard/KanbanCard.module.css';
import kcol from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';
import { kanbanEngine as c } from '../../../../tests/cases/KanbanEngine';

describe(c.name, () => {
  it(c.cardSurface, () => {
    const { container, rerender } = render(<KanbanCard cardId="t1">Write the spec</KanbanCard>);
    const card = container.firstElementChild!;
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass(kc.card!);
    expect(card).not.toHaveClass(kc.radiusLgPlus!);
    expect(card).not.toHaveClass(kc.tinted!);
    expect(card).toHaveAttribute('data-tb-card', 't1');
    expect(card).toHaveTextContent('Write the spec');
    rerender(
      <KanbanCard radius="lgPlus" surface="tinted" className="mine">
        Write the spec
      </KanbanCard>,
    );
    expect(card).toHaveClass(kc.radiusLgPlus!, kc.tinted!, 'mine');
    expect(card).not.toHaveAttribute('data-tb-card');
  });

  it(c.cardPadded, () => {
    const { rerender } = render(
      <KanbanCard>
        <p>Body</p>
      </KanbanCard>,
    );
    expect(screen.getByText('Body').parentElement).toHaveClass(kc.card!);
    rerender(
      <KanbanCard padded>
        <p>Body</p>
      </KanbanCard>,
    );
    expect(screen.getByText('Body').parentElement).toHaveClass(kc.body!);
    expect(screen.getByText('Body').parentElement!.parentElement).toHaveClass(kc.card!);
  });

  it(c.cardStates, () => {
    const { container, rerender } = render(<KanbanCard>Card</KanbanCard>);
    const card = container.firstElementChild!;
    for (const state of ['quiet', 'lifted', 'blocked', 'draft']) expect(card).not.toHaveAttribute(`data-${state}`);
    rerender(
      <KanbanCard quiet lifted blocked draft>
        Card
      </KanbanCard>,
    );
    for (const state of ['quiet', 'lifted', 'blocked', 'draft']) expect(card).toHaveAttribute(`data-${state}`, '');
  });

  it(c.cardActions, () => {
    const { container, rerender } = render(<KanbanCard>Card</KanbanCard>);
    expect(screen.queryByRole('group')).toBeNull();
    rerender(
      <KanbanCard actions={<button type="button">More</button>} actionsLabel="Quick actions for #12">
        Card
      </KanbanCard>,
    );
    const group = screen.getByRole('group', { name: 'Quick actions for #12' });
    expect(group).toHaveClass(kc.actions!);
    expect(group).not.toHaveClass(kc.actionsBottom!);
    const grip = container.querySelector('[data-tb-grip]')!;
    expect(grip).toHaveClass(kc.grip!);
    expect(grip).toHaveAttribute('aria-hidden', 'true');
    expect(group).toContainElement(screen.getByRole('button', { name: 'More' }));
    rerender(
      <KanbanCard actions={<button type="button">More</button>} actionsLabel="Quick actions" actionsPlacement="bottom" grip={false}>
        Card
      </KanbanCard>,
    );
    expect(screen.getByRole('group', { name: 'Quick actions' })).toHaveClass(kc.actionsBottom!);
    expect(container.querySelector('[data-tb-grip]')).toBeNull();
  });

  it(c.cardSlots, () => {
    const { container } = render(
      <KanbanCard cover={<img alt="" data-testid="cover" />} edge={<i data-testid="edge" />}>
        <p>Body</p>
      </KanbanCard>,
    );
    const card = container.firstElementChild!;
    expect(card.firstElementChild).toHaveClass(kc.cover!);
    expect(card.firstElementChild).toContainElement(screen.getByTestId('cover'));
    expect(card.lastElementChild).toHaveClass(kc.edge!);
    expect(card.lastElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(card.lastElementChild).toContainElement(screen.getByTestId('edge'));
  });

  it(c.cardForm, () => {
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
    render(
      <KanbanCard as="form" draft aria-label="New task" noValidate onSubmit={onSubmit}>
        <button type="submit">Add</button>
      </KanbanCard>,
    );
    const form = screen.getByRole('form', { name: 'New task' });
    expect(form.tagName).toBe('FORM');
    expect(form).toHaveAttribute('data-draft', '');
    fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it(c.columnHeading, () => {
    render(
      <KanbanColumn
        title="In review"
        titleId="col-review"
        headingLevel={4}
        glyph={<i data-testid="glyph" />}
        count={<span data-testid="count">3</span>}
        headerEnd={<button type="button">Add task</button>}
        headerClassName="mine"
      />,
    );
    const column = screen.getByRole('region', { name: 'In review' });
    expect(column.tagName).toBe('SECTION');
    const heading = screen.getByRole('heading', { level: 4, name: 'In review' });
    expect(heading).toHaveAttribute('id', 'col-review');
    expect(heading).toHaveClass(kcol.title!);
    const header = heading.parentElement!;
    expect(header).toHaveClass(kcol.head!, 'mine');
    expect(header.firstElementChild).toBe(screen.getByTestId('glyph'));
    expect(heading.nextElementSibling).toBe(screen.getByTestId('count'));
    expect(header.lastElementChild).toBe(screen.getByRole('button', { name: 'Add task' }));
  });

  it(c.columnList, () => {
    const { container } = render(
      <KanbanColumn columnId="review" title="In review" status="review" listClassName="mine">
        <KanbanCard cardId="a" role="listitem">
          First
        </KanbanCard>
        <KanbanCard cardId="b" role="listitem">
          Second
        </KanbanCard>
      </KanbanColumn>,
    );
    expect(container.firstElementChild).toHaveAttribute('data-tb-col', 'review');
    const list = screen.getByRole('list', { name: 'In review' });
    expect(list).toHaveClass(kcol.list!, 'mine');
    expect(list).toHaveAttribute('data-tb-list', 'review');
    expect(list).toHaveAttribute('data-status', 'review');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    // the drag code looks for the cards as direct children of the list
    expect(list.querySelectorAll(':scope > [data-tb-card]')).toHaveLength(2);
  });

  it(c.columnEmpty, () => {
    const { container, rerender } = render(<KanbanColumn title="Done" />);
    expect(container.querySelector(`.${kcol.empty}`)).toBeNull();
    rerender(<KanbanColumn title="Done" empty="2 hidden by filters" emptyAction={<button type="button">Show all</button>} />);
    const empty = container.querySelector(`.${kcol.empty}`)!;
    expect(empty).toHaveTextContent('2 hidden by filters');
    expect(empty.parentElement).toBe(screen.getByRole('list', { name: 'Done' }));
    expect(screen.getByRole('button', { name: 'Show all' }).parentElement).toHaveClass(kcol.emptyAction!);
  });

  it(c.columnLooks, () => {
    const { container, rerender } = render(<KanbanColumn title="To do" />);
    const column = container.firstElementChild!;
    expect(column).toHaveClass(kcol.column!);
    for (const look of ['filled', 'outlined', 'divided'] as const) {
      expect(column).not.toHaveClass(kcol[look]!);
      rerender(<KanbanColumn title="To do" look={look} cardRadius="lgPlus" className="mine" />);
      expect(column).toHaveClass(kcol[look]!, kcol.radiusLgPlus!, 'mine');
      rerender(<KanbanColumn title="To do" />);
    }
    expect(column).not.toHaveClass(kcol.radiusLgPlus!);
  });

  it(c.columnSlots, () => {
    const { container } = render(
      <KanbanColumn title="To do" summary={<p data-testid="summary">$12k</p>} top={<div data-testid="top" />} footer={<div data-testid="footer" />}>
        <KanbanCard>Card</KanbanCard>
      </KanbanColumn>,
    );
    const parts = Array.from(container.firstElementChild!.children);
    expect(parts.map((el) => el.getAttribute('data-testid') ?? el.tagName.toLowerCase())).toEqual(['header', 'summary', 'top', 'div', 'footer']);
    expect(parts[3]).toHaveAttribute('role', 'list');
  });

  it(c.addRow, () => {
    const onClick = vi.fn();
    const { rerender } = render(<KanbanAddRow label="Add task" columnId="todo" onClick={onClick} />);
    const row = screen.getByRole('button', { name: 'Add task' });
    expect(row).toHaveClass(kcol.addRow!);
    expect(row).not.toHaveClass(kcol.addRowCenter!);
    expect(row).toHaveAttribute('data-tb-addrow', 'todo');
    fireEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<KanbanAddRow label="Add deal" align="center" aria-label="Add deal in Won" />);
    expect(screen.getByRole('button', { name: 'Add deal in Won' })).toHaveClass(kcol.addRowCenter!);
  });

  it(c.dragClasses, () => {
    expect(kanbanCardDragClasses).toEqual({ layer: kc.layer, ghost: kc.ghost, tilt: kc.tilt, small: kc.small, source: kc.source, dragging: kc.dragging });
    expect(kanbanColumnDragClasses).toEqual({ placeholder: kcol.placeholder, over: kcol.over, hot: kcol.hot });
    for (const name of Object.values({ ...kanbanCardDragClasses, ...kanbanColumnDragClasses })) expect(name).toMatch(/\S/);
  });
});
