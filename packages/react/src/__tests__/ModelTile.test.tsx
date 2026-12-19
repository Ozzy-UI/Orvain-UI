import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ModelTile } from '../components/ModelTile';
import styles from '@orvain/styles/components/ModelTile/ModelTile.module.css';
import markStyles from '@orvain/styles/components/AiMark/AiMark.module.css';
import logoStyles from '@orvain/styles/components/Asset/LogoTile.module.css';
import { modelTile as c } from '../../../../tests/cases/ModelTile';
import { axe, cls } from './utils';

const root = (container: HTMLElement) => container.querySelector(`.${cls(styles, 'root')}`) as HTMLElement;

describe(c.name, () => {
  it(c.decorative, () => {
    const { container } = render(<ModelTile model="gpt" />);
    const tile = root(container);
    expect(tile).toHaveAttribute('aria-hidden', 'true');
    expect(tile).not.toHaveAttribute('role');
    expect(tile).not.toHaveAttribute('aria-label');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it(c.labelled, () => {
    render(<ModelTile model="claude" label="Opus 4.8" />);
    const tile = screen.getByRole('img', { name: 'Opus 4.8' });
    expect(tile).toHaveClass(cls(styles, 'root'));
    expect(tile).not.toHaveAttribute('aria-hidden');
  });

  it(c.provider, () => {
    for (const model of ['gpt', 'claude', 'gemini'] as const) {
      const { container, unmount } = render(<ModelTile model={model} />);
      const tile = root(container);
      expect(tile).toHaveAttribute('data-model', model);
      const logo = tile.querySelector(`.${cls(logoStyles, 'tile')}`);
      expect(logo).not.toBeNull();
      expect(logo).toHaveAttribute('data-size', 'fill');
      expect(tile.querySelector(`.${cls(styles, 'auto')}`)).toBeNull();
      unmount();
    }
  });

  it(c.auto, () => {
    const { container } = render(<ModelTile model="auto" />);
    const tile = root(container);
    const square = tile.querySelector(`.${cls(styles, 'auto')}`);
    expect(square).toHaveClass(cls(markStyles, 'star'));
    expect(square?.querySelector('svg')).not.toBeNull();
    expect(square).toHaveAttribute('data-appearance', 'star');
    expect(tile.querySelector(`.${cls(logoStyles, 'tile')}`)).toBeNull();
  });

  it(c.sizes, () => {
    expect(root(render(<ModelTile model="auto" />).container)).toHaveClass(cls(styles, 'sizeLg'));
    const map = { xs: 'sizeXs', sm: 'sizeSm', md: 'sizeMd', lg: 'sizeLg' } as const;
    for (const [size, key] of Object.entries(map)) {
      const { container, unmount } = render(<ModelTile model="gemini" size={size as keyof typeof map} />);
      expect(root(container)).toHaveClass(cls(styles, key));
      unmount();
    }
  });

  it(c.passThrough, () => {
    const { container } = render(<ModelTile model="gpt" className="mine" title="GPT-5.3" />);
    const tile = root(container);
    expect(tile).toHaveClass('mine');
    expect(tile).toHaveAttribute('title', 'GPT-5.3');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <ModelTile model="auto" />
        <ModelTile model="gpt" size="md" />
        <ModelTile model="claude" size="xs" label="Opus 4.8" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
