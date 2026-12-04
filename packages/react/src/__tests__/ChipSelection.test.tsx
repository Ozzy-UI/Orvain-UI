import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tag } from '../components/Tag';
import tagStyles from '@orvain/styles/components/Tag/variants/TagSoft.module.css';
import { chipSelection as c } from '../../../../tests/cases/ChipSelection';
import { cls } from './utils';

describe('Chip selection', () => {
  it(c.tone, () => {
    render(
      <>
        <Tag selected selectedTone="inverse">Live</Tag>
        <Tag selected>Draft</Tag>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Live' })).toHaveClass(cls(tagStyles, 'selectedInverse'), cls(tagStyles, 'selected'));
    expect(screen.getByRole('button', { name: 'Draft' })).not.toHaveClass(cls(tagStyles, 'selectedInverse'));
  });

  it(c.indicator, () => {
    const { container, rerender } = render(<Tag selected={false} showCheck leading={<i data-testid="own" />}>Year 10</Tag>);
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(container.querySelector(`.${cls(tagStyles, 'check')}`)).toBeNull();
    rerender(<Tag selected showCheck leading={<i data-testid="own" />}>Year 10</Tag>);
    expect(screen.queryByTestId('own')).toBeNull();
    expect(container.querySelector(`.${cls(tagStyles, 'check')} svg`)).not.toBeNull();
  });

});
