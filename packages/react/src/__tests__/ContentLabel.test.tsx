import { render, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContentLabel } from '../components/ContentLabel';
import tile from '@orvain/styles/components/IconTile/IconTile.module.css';
import text from '@orvain/styles/components/Text/Text.module.css';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

describe('ContentLabel primitive composition', () => {
  it.each(['md', 'lg'] as const)('uses IconTile and Text at %s', (size) => {
    const { container, getByText } = render(<ContentLabel type="leftIcon" size={size} label="Label" subLabel="Detail" description="A long description" />);
    const leading = container.querySelector('[role="group"]')!.firstElementChild!;
    expect(leading.classList.contains(tile.appearanceOutline!)).toBe(true);
    expect(leading.classList.contains(tile.intentNeutral!)).toBe(true);
    expect(leading.classList.contains(size === 'lg' ? tile.sizeLg! : tile.sizeMd!)).toBe(true);
    for (const value of ['Label', 'Detail', 'A long description']) expect(getByText(value).classList.contains(text.root!)).toBe(true);
    expect(getByText('A long description').classList.contains(styles.description!)).toBe(true);
  });
  it.each(['brand', 'company', 'cardProvider'] as const)('renders library logos and retains %s custom visuals', (type) => {
    const { container, rerender, getByTestId } = render(<ContentLabel type={type} logoName="google" label="Label" description="Description" />);
    expect(container.querySelector(`.${styles.plainVisual} svg`)).not.toBeNull();
    rerender(<ContentLabel type={type} logoName="google" leadingVisual={<span data-testid="custom">Custom</span>} label="Label" description="Description" />);
    expect(getByTestId('custom')).toBeTruthy();
  });
  it('preserves toggle and close behavior through primitives', () => {
    const onToggleChange = vi.fn();
    const onClose = vi.fn();
    const { getByRole, rerender } = render(<ContentLabel label="Label" description="Description" showToggle onToggleChange={onToggleChange} />);
    fireEvent.click(getByRole('switch'));
    expect(onToggleChange).toHaveBeenCalledWith(true);
    rerender(<ContentLabel label="Label" description="Description" card onClose={onClose} />);
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
