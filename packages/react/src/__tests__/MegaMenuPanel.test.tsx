import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MegaMenuPanel } from '../components/MegaMenuPanel';

describe('MegaMenuPanel', () => {
  it('names each list by its column title and calls onSelect after the row', async () => {
    const onRow = vi.fn();
    const onSelect = vi.fn();
    render(
      <MegaMenuPanel
        columns={[
          { title: 'Why teams switch', links: [{ label: 'Migrations', href: '#migrations', onSelect: onRow }] },
          { links: [{ label: 'Case studies', href: '#cases' }] },
        ]}
        footer={{ label: 'Want the tour?', links: [{ label: 'Watch now', href: '#tour' }] }}
        onSelect={onSelect}
      />,
    );
    expect(screen.getByRole('list', { name: 'Why teams switch' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Watch now' })).toBeTruthy();
    await userEvent.click(screen.getByRole('link', { name: /Migrations/ }));
    expect(onRow).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ label: 'Migrations' }));
  });
});
