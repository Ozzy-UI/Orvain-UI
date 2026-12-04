import { render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import Pagination from '../components/Pagination/Pagination.vue';
import { paginationNav as pn } from '../../../../tests/cases/Pagination';

describe(pn.name, () => {
  it(pn.defaultNames, () => {
    render(Pagination, { props: { page: 2, pageCount: 5 } });
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveTextContent('Previous');
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveTextContent('Next');
  });

  it(pn.customNames, () => {
    render(Pagination, { props: { page: 2, pageCount: 5, previousLabel: 'Back', nextLabel: 'More results' } });
    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'More results' })).toBeEnabled();
  });

  it(pn.itemAriaLabel, () => {
    const getItemAriaLabel = (kind: string, page: number) => `${kind} ${page}`;
    render(Pagination, { props: { page: 2, pageCount: 5, previousLabel: 'Back', getItemAriaLabel } });
    expect(screen.getByRole('button', { name: 'previous 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'next 3' })).toBeInTheDocument();
  });
  it(pn.counter, async () => {
    const { container, rerender } = render(Pagination, { props: { variant: 'counter', page: 3, pageCount: 6 } });
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('SPAN');
    expect(root).toHaveTextContent('3 of 6');
    expect(root.querySelector('b')).toHaveTextContent('3');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('navigation')).toBeNull();
    await rerender({ variant: 'counter', pageCount: 6, range: { from: 1, to: 3, total: 6 } });
    expect(container.firstElementChild).toHaveTextContent('1–3 of 6');
  });
});
