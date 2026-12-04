import { render, screen } from '@testing-library/vue';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { Tag } from '../components/Tag';
import tagStyles from '@orvain/styles/components/Tag/variants/TagSoft.module.css';
import { chipSelection as c } from '../../../../tests/cases/ChipSelection';
import { cls } from './utils';

describe('Chip selection', () => {
  it(c.tone, () => {
    render({
      render: () => [
        h(Tag, { selected: true, selectedTone: 'inverse' }, () => 'Live'),
        h(Tag, { selected: true }, () => 'Draft'),
      ],
    });
    expect(screen.getByRole('button', { name: 'Live' })).toHaveClass(cls(tagStyles, 'selectedInverse'), cls(tagStyles, 'selected'));
    expect(screen.getByRole('button', { name: 'Draft' })).not.toHaveClass(cls(tagStyles, 'selectedInverse'));
  });

  it(c.indicator, async () => {
    const { container, rerender } = render(Tag, {
      props: { selected: false, showCheck: true },
      slots: { default: () => 'Year 10', leading: () => h('i', { 'data-testid': 'own' }) },
    });
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(container.querySelector(`.${cls(tagStyles, 'check')}`)).toBeNull();
    await rerender({ selected: true, showCheck: true });
    expect(screen.queryByTestId('own')).toBeNull();
    expect(container.querySelector(`.${cls(tagStyles, 'check')} svg`)).not.toBeNull();
  });

});
