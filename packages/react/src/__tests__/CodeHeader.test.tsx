import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CodeHeader } from '../components/CodeHeader';
import { codeHeader as c } from '../../../../tests/cases/CodeHeader';

const VIEWS = [{ value: 'code', label: 'Code' }, { value: 'diff', label: 'Diff' }];

describe(c.name, () => {
  it(c.parts, () => {
    const { container } = render(<CodeHeader fileName="Counter.tsx" language="TypeScript" additions={4} deletions={1} />);
    expect(screen.getAllByText('Counter.tsx')[0]).toBeTruthy();
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByRole('img', { name: '4 lines added, 1 lines removed' })).toBeTruthy();
    expect(container.querySelector('[data-type="Counter.tsx"]')).not.toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(c.copy, async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();
    render(<CodeHeader fileName="a.ts" copy="const a = 1;" onCopied={onCopied} />);
    await user.click(screen.getByRole('button', { name: /Copy/ }));
    await expect(navigator.clipboard.readText()).resolves.toBe('const a = 1;');
    expect(onCopied).toHaveBeenCalledWith('const a = 1;');
    expect(screen.getByText('Copied')).toBeTruthy();
  });

  it(c.views, () => {
    const onViewChange = vi.fn();
    const { rerender } = render(<CodeHeader fileName="a.ts" views={VIEWS} onViewChange={onViewChange} />);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    fireEvent.click(screen.getByRole('radio', { name: 'Diff' }));
    expect(onViewChange).toHaveBeenCalledWith('diff');
    rerender(<CodeHeader fileName="a.ts" views={VIEWS.slice(0, 1)} />);
    expect(screen.queryByRole('radio')).toBeNull();
  });
});
