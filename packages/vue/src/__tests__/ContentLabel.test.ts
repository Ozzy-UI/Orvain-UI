import { render, fireEvent } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ContentLabel from '../components/ContentLabel/ContentLabel.vue';
import tile from '@orvain/styles/components/IconTile/IconTile.module.css';
import text from '@orvain/styles/components/Text/Text.module.css';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

describe('ContentLabel primitive composition', () => {
  it.each(['md', 'lg'] as const)('uses IconTile and Text at %s', (size) => {
    const { container, getByText } = render(ContentLabel, { props: { type: 'leftIcon', size, label: 'Label', subLabel: 'Detail', description: 'A long description' } });
    const leading = container.querySelector('[role="group"]')!.firstElementChild!;
    expect(leading.classList.contains(tile.appearanceOutline!)).toBe(true);
    expect(leading.classList.contains(tile.intentNeutral!)).toBe(true);
    expect(leading.classList.contains(size === 'lg' ? tile.sizeLg! : tile.sizeMd!)).toBe(true);
    for (const value of ['Label', 'Detail', 'A long description']) expect(getByText(value).classList.contains(text.root!)).toBe(true);
    expect(getByText('A long description').classList.contains(styles.description!)).toBe(true);
  });
  it.each(['brand', 'company', 'cardProvider'] as const)('renders a library logo for %s', (type) => {
    const { container } = render(ContentLabel, { props: { type, logoName: 'google', label: 'Label', description: 'Description' } });
    expect(container.querySelector(`.${styles.plainVisual} svg`)).not.toBeNull();
  });
  it('preserves toggle and close behavior through primitives', async () => {
    const { getByRole, rerender, emitted } = render(ContentLabel, { props: { label: 'Label', description: 'Description', showToggle: true } });
    await fireEvent.click(getByRole('switch'));
    expect(emitted().toggleChange).toEqual([[true]]);
    await rerender({ card: true });
    await fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(emitted().close).toHaveLength(1);
  });
});
