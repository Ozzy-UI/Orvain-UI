import { render, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContentLabel } from '../components/ContentLabel';
import { iconPopoverRowMore } from '@orvain/icons';
import text from '@orvain/styles/components/Text/Text.module.css';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

describe('ContentLabel', () => {
  it('draws the label and description with Text', () => {
    const { getAllByText, getByText } = render(<ContentLabel label="Label" description="A long description" />);
    for (const value of ['Label', 'A long description']) expect(getAllByText(value)[0]!.classList.contains(text.root!)).toBe(true);
    expect(getByText('A long description').classList.contains(styles.description!)).toBe(true);
  });
  it('leaves the description line out when it is empty', () => {
    const { container } = render(<ContentLabel label="Label" description="" />);
    expect(container.querySelector(`.${styles.description}`)).toBeNull();
  });
  it.each(['brand', 'company'] as const)('puts a %s leading visual in the square slot', (type) => {
    const { container, getByTestId } = render(<ContentLabel type={type} leadingVisual={<span data-testid="custom">Custom</span>} label="Label" />);
    expect(getByTestId('custom').parentElement).toHaveClass(styles.plainVisual!);
    expect(container.firstElementChild).toHaveAttribute('data-type', type);
  });
  it('only the interactive row takes the row look', () => {
    const { container, rerender } = render(<ContentLabel label="Label" />);
    expect(container.firstElementChild).not.toHaveClass(styles.interactive!);
    rerender(<ContentLabel label="Label" interactive />);
    expect(container.firstElementChild).toHaveClass(styles.interactive!);
  });
  it('reports the action that was pressed', () => {
    const onAction = vi.fn();
    const { getByRole } = render(<ContentLabel interactive label="Label" actions={[{ id: 'more', icon: iconPopoverRowMore, label: 'More' }]} onAction={onAction} />);
    fireEvent.click(getByRole('button', { name: 'More' }));
    expect(onAction).toHaveBeenCalledWith('more');
  });
});
