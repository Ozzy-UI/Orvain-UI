import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CodeHeader } from '../components/CodeHeader';
import { codeHeader as c } from '../../../../tests/cases/CodeHeader';

const VIEWS = [{ value: 'code', label: 'Code' }, { value: 'diff', label: 'Diff' }];

describe(c.name, () => {
  it(c.parts, () => {
    const { container } = render(CodeHeader, { props: { fileName: 'Counter.tsx', language: 'TypeScript', additions: 4, deletions: 1 } });
    expect(screen.getAllByText('Counter.tsx')[0]).toBeTruthy();
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByRole('img', { name: '4 lines added, 1 lines removed' })).toBeTruthy();
    expect(container.querySelector('[data-type="Counter.tsx"]')).not.toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(c.copy, async () => {
    const user = userEvent.setup();
    const { emitted } = render(CodeHeader, { props: { fileName: 'a.ts', copy: 'const a = 1;' } });
    await user.click(screen.getByRole('button', { name: /Copy/ }));
    await expect(navigator.clipboard.readText()).resolves.toBe('const a = 1;');
    expect(emitted().copied?.[0]).toEqual(['const a = 1;']);
    expect(screen.getByText('Copied')).toBeTruthy();
  });

  it(c.views, async () => {
    const { emitted, rerender } = render(CodeHeader, { props: { fileName: 'a.ts', views: VIEWS } });
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    await fireEvent.click(screen.getByRole('radio', { name: 'Diff' }));
    expect(emitted().viewChange?.[0]).toEqual(['diff']);
    await rerender({ fileName: 'a.ts', views: VIEWS.slice(0, 1) });
    expect(screen.queryByRole('radio')).toBeNull();
  });
});
