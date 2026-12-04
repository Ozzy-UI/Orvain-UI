import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Link } from '../components/Link';
import { LinkButton } from '../components/LinkButton';
import inline from '@orvain/styles/components/InlineLink/InlineLink.module.css';
import standalone from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { link as c } from '../../../../tests/cases/Link';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.inlineDefault, () => {
    render(<Link href="#">More</Link>);
    const el = screen.getByRole('link', { name: 'More' });
    expect(el).toHaveClass(cls(inline, 'root'), cls(inline, 'size13'), cls(inline, 'toneInk'));
    expect(el).not.toHaveClass(cls(inline, 'underlineHover'));
    expect(el.querySelector('svg')).toBeNull();
  });

  it(c.standaloneDefault, () => {
    render(<Link variant="standalone">Learn more</Link>);
    const el = screen.getByRole('button', { name: 'Learn more' });
    expect(el).toHaveClass(cls(standalone, 'button'));
    expect(el).not.toHaveClass(cls(standalone, 'underline'), cls(standalone, 'intentInk'));
    expect(el.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(2);
    expect(el.querySelector(`.${cls(standalone, 'labelText')}`)).toHaveTextContent('Learn more');
  });

  it(c.anchor, () => {
    render(
      <>
        <Link href="/docs">Docs</Link>
        <Link variant="standalone" leadingIcon="none" trailingIcon="none">Act</Link>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('button', { name: 'Act' })).toHaveAttribute('type', 'button');
  });

  it(c.tones, () => {
    render(
      <>
        <Link tone="inverse">a</Link>
        <Link tone="error">b</Link>
        <Link variant="standalone" tone="inverse">c</Link>
        <Link variant="standalone" tone="success">d</Link>
        <Link variant="standalone" tone="ink">e</Link>
      </>,
    );
    const [a, b, s1, s2, s3] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(inline, 'toneInverse'));
    expect(b).toHaveClass(cls(inline, 'toneError'));
    expect(s1).toHaveClass(cls(standalone, 'intentInverseOnDark'));
    expect(s2).toHaveClass(cls(standalone, 'intentSuccess'));
    expect(s3).toHaveClass(cls(standalone, 'intentInk'));
  });

  it(c.underline, () => {
    render(
      <>
        <Link variant="standalone" underline="always">a</Link>
        <Link underline="hover">b</Link>
        <Link underline="dotted">c</Link>
      </>,
    );
    const [a, b, d] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(standalone, 'underline'));
    expect(b).toHaveClass(cls(inline, 'underlineHover'));
    expect(d).toHaveClass(cls(inline, 'underlineDotted'));
  });

  it(c.icons, () => {
    render(
      <>
        <Link leadingIcon="arrow" trailingIcon="external">a</Link>
        <Link variant="standalone" leadingIcon="none" trailingIcon={<svg data-testid="own" />}>b</Link>
      </>,
    );
    const [a, b] = screen.getAllByRole('button');
    expect(a!.querySelector(`.${cls(inline, 'glyphLeading')}`)).toHaveAttribute('aria-hidden', 'true');
    expect(a!.querySelector(`.${cls(inline, 'glyphExternal')}`)).not.toBeNull();
    expect(b!.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(1);
    expect(screen.getByTestId('own').closest(`.${cls(standalone, 'iconSlot')}`)).not.toBeNull();
  });

  it(c.expanded, () => {
    const { rerender } = render(<Link variant="standalone" tone="brand" size={14} expanded={false} aria-controls="p">What we collect</Link>);
    const b = screen.getByRole('button', { name: 'What we collect' });
    expect(b).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveClass(cls(standalone, 'disclosure'));
    expect(b.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(1);
    expect(b.lastElementChild).toHaveClass(cls(standalone, 'iconDisclosure'));
    rerender(<Link variant="standalone" tone="brand" size={14} expanded aria-controls="p">What we collect</Link>);
    expect(b).toHaveAttribute('aria-expanded', 'true');
    rerender(<Link expanded={false}>More</Link>);
    const i = screen.getByRole('button', { name: 'More' });
    expect(i).toHaveAttribute('aria-expanded', 'false');
    expect(i.querySelector(`.${cls(standalone, 'iconDisclosure')}`)).not.toBeNull();
    rerender(<Link variant="standalone">Plain</Link>);
    const plain = screen.getByRole('button', { name: 'Plain' });
    expect(plain).not.toHaveAttribute('aria-expanded');
    expect(plain).not.toHaveClass(cls(standalone, 'disclosure'));
  });

  it(c.sizes, () => {
    render(
      <>
        <Link size={16}>a</Link>
        <Link variant="standalone" size={13}>b</Link>
        <Link variant="standalone" size={16}>c</Link>
      </>,
    );
    const [a, b, s16] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(inline, 'size16'));
    expect(b).toHaveClass(cls(standalone, 'size13'));
    expect(s16!.className.split(' ')).toEqual([cls(standalone, 'button')]);
  });

  it(c.external, () => {
    render(
      <>
        <Link href="https://example.com" external>Docs</Link>
        <Link variant="standalone" href="https://example.com/api" external>API</Link>
      </>,
    );
    for (const name of ['Docs (opens in a new tab)', 'API (opens in a new tab)']) {
      const el = screen.getByRole('link', { name });
      expect(el).toHaveAttribute('target', '_blank');
      expect(el).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it(c.disabled, () => {
    const onClick = vi.fn();
    render(<Link variant="standalone" href="/x" disabled onClick={onClick}>Gone</Link>);
    const el = screen.getByRole('link');
    expect(el).not.toHaveAttribute('href');
    expect(el).toHaveAttribute('aria-disabled', 'true');
    expect(el).toHaveAttribute('tabindex', '-1');
    fireEvent.click(el);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.wrappers, () => {
    const { container: a } = render(<LinkButton label="Go" intent="inverseOnDark" defaultUnderline leftIcon={false} />);
    const { container: b } = render(
      <Link variant="standalone" tone="inverse" underline="always" leadingIcon="none">Go</Link>,
    );
    expect(a.innerHTML).toBe(b.innerHTML);
  });

  it(c.axe, async () => {
    const { container } = render(
      <p>
        <Link href="/a">One</Link> <Link href="https://x.dev" external tone="brand">Two</Link>{' '}
        <Link variant="standalone" leadingIcon="none">Three</Link>{' '}
        <Link variant="standalone" href="/off" disabled>Four</Link>
      </p>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
