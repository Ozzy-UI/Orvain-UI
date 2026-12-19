import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DiffStat } from '../components/DiffStat';
import { diffStat as c } from '../../../../tests/cases/DiffStat';

describe(c.name, () => {
  it(c.renders, () => {
    render(<DiffStat additions={12} deletions={3} />);
    const stat = screen.getByRole('img', { name: '12 lines added, 3 lines removed' });
    expect(stat.textContent).toBe('+12−3');
  });

  it(c.label, () => {
    render(<DiffStat additions={1} deletions={0} label="One line added" className="mine" />);
    expect(screen.getByRole('img', { name: 'One line added' }).classList.contains('mine')).toBe(true);
  });
});
