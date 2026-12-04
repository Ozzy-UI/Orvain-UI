import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import { KanbanCard, kanbanCardDragClasses } from '../components/KanbanCard';
import { KanbanAddRow, KanbanColumn, kanbanColumnDragClasses } from '../components/KanbanColumn';
import kc from '@orvain/styles/components/KanbanCard/KanbanCard.module.css';
import kcol from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';
import { kanbanEngine as c } from '../../../../tests/cases/KanbanEngine';

const more = () => h('button', { type: 'button' }, 'More');

describe(c.name, () => {
  it(c.cardSurface, async () => {
    const { container, rerender } = render(KanbanCard, { props: { cardId: 't1' }, slots: { default: () => 'Write the spec' } });
    const card = container.firstElementChild!;
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass(kc.card!);
    expect(card).not.toHaveClass(kc.radiusLgPlus!);
    expect(card).not.toHaveClass(kc.tinted!);
    expect(card).toHaveAttribute('data-tb-card', 't1');
    expect(card).toHaveTextContent('Write the spec');
    await rerender({ cardId: undefined, radius: 'lgPlus', surface: 'tinted', class: 'mine' });
    expect(card).toHaveClass(kc.radiusLgPlus!, kc.tinted!, 'mine');
    expect(card).not.toHaveAttribute('data-tb-card');
  });

  it(c.cardPadded, async () => {
    const { rerender } = render(KanbanCard, { slots: { default: () => h('p', 'Body') } });
    expect(screen.getByText('Body').parentElement).toHaveClass(kc.card!);
    await rerender({ padded: true });
    expect(screen.getByText('Body').parentElement).toHaveClass(kc.body!);
    expect(screen.getByText('Body').parentElement!.parentElement).toHaveClass(kc.card!);
  });

  it(c.cardStates, async () => {
    const { container, rerender } = render(KanbanCard, { slots: { default: () => 'Card' } });
    const card = container.firstElementChild!;
    for (const state of ['quiet', 'lifted', 'blocked', 'draft']) expect(card).not.toHaveAttribute(`data-${state}`);
    await rerender({ quiet: true, lifted: true, blocked: true, draft: true });
    for (const state of ['quiet', 'lifted', 'blocked', 'draft']) expect(card).toHaveAttribute(`data-${state}`, '');
  });

  it(c.cardActions, () => {
    const plain = render(KanbanCard, { slots: { default: () => 'Card' } });
    expect(screen.queryByRole('group')).toBeNull();
    plain.unmount();
    const top = render(KanbanCard, { props: { actionsLabel: 'Quick actions for #12' }, slots: { default: () => 'Card', actions: more } });
    const group = screen.getByRole('group', { name: 'Quick actions for #12' });
    expect(group).toHaveClass(kc.actions!);
    expect(group).not.toHaveClass(kc.actionsBottom!);
    const grip = top.container.querySelector('[data-tb-grip]')!;
    expect(grip).toHaveClass(kc.grip!);
    expect(grip).toHaveAttribute('aria-hidden', 'true');
    expect(group).toContainElement(screen.getByRole('button', { name: 'More' }));
    top.unmount();
    const bottom = render(KanbanCard, {
      props: { actionsLabel: 'Quick actions', actionsPlacement: 'bottom', grip: false },
      slots: { default: () => 'Card', actions: more },
    });
    expect(screen.getByRole('group', { name: 'Quick actions' })).toHaveClass(kc.actionsBottom!);
    expect(bottom.container.querySelector('[data-tb-grip]')).toBeNull();
  });

  it(c.cardSlots, () => {
    const { container } = render(KanbanCard, {
      slots: {
        default: () => h('p', 'Body'),
        cover: () => h('img', { alt: '', 'data-testid': 'cover' }),
        edge: () => h('i', { 'data-testid': 'edge' }),
      },
    });
    const card = container.firstElementChild!;
    expect(card.firstElementChild).toHaveClass(kc.cover!);
    expect(card.firstElementChild).toContainElement(screen.getByTestId('cover'));
    expect(card.lastElementChild).toHaveClass(kc.edge!);
    expect(card.lastElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(card.lastElementChild).toContainElement(screen.getByTestId('edge'));
  });

  it(c.cardForm, async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    render(KanbanCard, {
      props: { as: 'form', draft: true },
      attrs: { 'aria-label': 'New task', novalidate: '', onSubmit },
      slots: { default: () => h('button', { type: 'submit' }, 'Add') },
    });
    const form = screen.getByRole('form', { name: 'New task' });
    expect(form.tagName).toBe('FORM');
    expect(form).toHaveAttribute('data-draft', '');
    await fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it(c.columnHeading, () => {
    render(KanbanColumn, {
      props: { title: 'In review', titleId: 'col-review', headingLevel: 4, headerClassName: 'mine' },
      slots: {
        glyph: () => h('i', { 'data-testid': 'glyph' }),
        count: () => h('span', { 'data-testid': 'count' }, '3'),
        headerEnd: () => h('button', { type: 'button' }, 'Add task'),
      },
    });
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
    const { container } = render(KanbanColumn, {
      props: { columnId: 'review', title: 'In review', status: 'review', listClassName: 'mine' },
      slots: {
        default: () => [
          h(KanbanCard, { cardId: 'a', role: 'listitem' }, () => 'First'),
          h(KanbanCard, { cardId: 'b', role: 'listitem' }, () => 'Second'),
        ],
      },
    });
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
    const plain = render(KanbanColumn, { props: { title: 'Done' } });
    expect(plain.container.querySelector(`.${kcol.empty}`)).toBeNull();
    plain.unmount();
    const { container } = render(KanbanColumn, {
      props: { title: 'Done', empty: '2 hidden by filters' },
      slots: { emptyAction: () => h('button', { type: 'button' }, 'Show all') },
    });
    const empty = container.querySelector(`.${kcol.empty}`)!;
    expect(empty).toHaveTextContent('2 hidden by filters');
    expect(empty.parentElement).toBe(screen.getByRole('list', { name: 'Done' }));
    expect(screen.getByRole('button', { name: 'Show all' }).parentElement).toHaveClass(kcol.emptyAction!);
  });

  it(c.columnLooks, async () => {
    const { container, rerender } = render(KanbanColumn, { props: { title: 'To do' } });
    const column = container.firstElementChild!;
    expect(column).toHaveClass(kcol.column!);
    for (const look of ['filled', 'outlined', 'divided'] as const) {
      expect(column).not.toHaveClass(kcol[look]!);
      await rerender({ look, cardRadius: 'lgPlus', class: 'mine' });
      expect(column).toHaveClass(kcol[look]!, kcol.radiusLgPlus!, 'mine');
      await rerender({ look: 'plain', cardRadius: 'lg' });
    }
    expect(column).not.toHaveClass(kcol.radiusLgPlus!);
  });

  it(c.columnSlots, () => {
    const { container } = render(KanbanColumn, {
      props: { title: 'To do' },
      slots: {
        default: () => h(KanbanCard, null, () => 'Card'),
        summary: () => h('p', { 'data-testid': 'summary' }, '$12k'),
        top: () => h('div', { 'data-testid': 'top' }),
        footer: () => h('div', { 'data-testid': 'footer' }),
      },
    });
    const parts = Array.from(container.firstElementChild!.children);
    expect(parts.map((el) => el.getAttribute('data-testid') ?? el.tagName.toLowerCase())).toEqual(['header', 'summary', 'top', 'div', 'footer']);
    expect(parts[3]).toHaveAttribute('role', 'list');
  });

  it(c.addRow, async () => {
    const onClick = vi.fn();
    const first = render(KanbanAddRow, { props: { label: 'Add task', columnId: 'todo' }, attrs: { onClick } });
    const row = screen.getByRole('button', { name: 'Add task' });
    expect(row).toHaveClass(kcol.addRow!);
    expect(row).not.toHaveClass(kcol.addRowCenter!);
    expect(row).toHaveAttribute('data-tb-addrow', 'todo');
    await fireEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(1);
    first.unmount();
    render(KanbanAddRow, { props: { label: 'Add deal', align: 'center' }, attrs: { 'aria-label': 'Add deal in Won' } });
    expect(screen.getByRole('button', { name: 'Add deal in Won' })).toHaveClass(kcol.addRowCenter!);
  });

  it(c.dragClasses, () => {
    expect(kanbanCardDragClasses).toEqual({ layer: kc.layer, ghost: kc.ghost, tilt: kc.tilt, small: kc.small, source: kc.source, dragging: kc.dragging });
    expect(kanbanColumnDragClasses).toEqual({ placeholder: kcol.placeholder, over: kcol.over, hot: kcol.hot });
    for (const name of Object.values({ ...kanbanCardDragClasses, ...kanbanColumnDragClasses })) expect(name).toMatch(/\S/);
  });
});
