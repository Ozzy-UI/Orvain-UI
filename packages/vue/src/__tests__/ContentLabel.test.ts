import { render, fireEvent } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ContentLabel from '../components/ContentLabel/ContentLabel.vue';
import { iconPopoverRowMore } from '@orvain/icons';
import text from '@orvain/styles/components/Text/Text.module.css';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

describe('ContentLabel', () => {
  it('draws the label and description with Text', () => {
    const { getAllByText, getByText } = render(ContentLabel, { props: { label: 'Label', description: 'A long description' } });
    for (const value of ['Label', 'A long description']) expect(getAllByText(value)[0]!.classList.contains(text.root!)).toBe(true);
    expect(getByText('A long description').classList.contains(styles.description!)).toBe(true);
  });
  it('leaves the description line out when it is empty', () => {
    const { container } = render(ContentLabel, { props: { label: 'Label', description: '' } });
    expect(container.querySelector(`.${styles.description}`)).toBeNull();
  });
  it.each(['brand', 'company'] as const)('puts a %s leading visual in the square slot', (type) => {
    const { container, getByTestId } = render(ContentLabel, {
      props: { type, label: 'Label' },
      slots: { leadingVisual: '<span data-testid="custom">Custom</span>' },
    });
    expect(getByTestId('custom').parentElement).toHaveClass(styles.plainVisual!);
    expect(container.firstElementChild).toHaveAttribute('data-type', type);
  });
  it('only the interactive row takes the row look', async () => {
    const { container, rerender } = render(ContentLabel, { props: { label: 'Label' } });
    expect(container.firstElementChild).not.toHaveClass(styles.interactive!);
    await rerender({ label: 'Label', interactive: true });
    expect(container.firstElementChild).toHaveClass(styles.interactive!);
  });
  it('reports the action that was pressed', async () => {
    const { getByRole, emitted } = render(ContentLabel, {
      props: { interactive: true, label: 'Label', actions: [{ id: 'more', icon: iconPopoverRowMore, label: 'More' }] },
    });
    await fireEvent.click(getByRole('button', { name: 'More' }));
    expect(emitted().action).toEqual([['more']]);
  });
});
