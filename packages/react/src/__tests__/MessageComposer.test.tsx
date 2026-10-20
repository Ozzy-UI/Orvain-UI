import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageComposer } from '../components/MessageComposer';
import { textArea2 as c } from '../../../../tests/cases/MessageComposer';

describe(c.name, () => {
  it(c.removeTaggedUser, async () => {
    const onRemove = vi.fn();
    render(
      <MessageComposer
       
        taggedUsers={[{ id: 1, name: 'Ann Lee', onRemove }, { id: 2, name: 'Bo Chen' }]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Remove Ann Lee' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it(c.noRemoveWithoutHandler, () => {
    render(<MessageComposer taggedUsers={[{ id: 1, name: 'Ann Lee' }]} />);
    expect(screen.getByText('Ann Lee')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Remove/ })).toBeNull();
  });
});
