import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MegaMenuPanel from '../components/MegaMenuPanel/MegaMenuPanel.vue';

describe('MegaMenuPanel', () => {
  it('names each list by its column title and emits select after the row', async () => {
    const onRow = vi.fn();
    const { emitted } = render(MegaMenuPanel, {
      props: {
        columns: [
          { title: 'Why teams switch', links: [{ label: 'Migrations', href: '#migrations', onSelect: onRow }] },
          { links: [{ label: 'Case studies', href: '#cases' }] },
        ],
        footer: { label: 'Want the tour?', links: [{ label: 'Watch now', href: '#tour' }] },
      },
    });
    expect(screen.getByRole('list', { name: 'Why teams switch' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Watch now' })).toBeTruthy();
    await userEvent.click(screen.getByRole('link', { name: /Migrations/ }));
    expect(onRow).toHaveBeenCalledOnce();
    const selects = emitted('select') as unknown[][] | undefined;
    expect(selects?.[0]?.[0]).toMatchObject({ label: 'Migrations' });
  });
});
