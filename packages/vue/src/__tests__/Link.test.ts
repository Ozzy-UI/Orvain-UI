import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import Link from '../components/Link/Link.vue';
import LinkButton from '../components/LinkButton/LinkButton.vue';
import inline from '@orvain/styles/components/InlineLink/InlineLink.module.css';
import standalone from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { link as c } from '../../../../tests/cases/Link';
import { axe, cls } from './utils';

const slot = (text: string) => ({ default: text });
/** Several links side by side in one render. */
const many = (...links: Array<[Record<string, unknown>, string | Record<string, () => unknown>]>) =>
  defineComponent({
    render: () =>
      h(
        'p',
        links.map(([props, content]) =>
          h(Link, props, typeof content === 'string' ? { default: () => content } : content),
        ),
      ),
  });

describe(c.name, () => {
  it(c.inlineDefault, () => {
    render(Link, { props: { href: '#' }, slots: slot('More') });
    const el = screen.getByRole('link', { name: 'More' });
    expect(el).toHaveClass(cls(inline, 'root'), cls(inline, 'size13'), cls(inline, 'toneInk'));
    expect(el).not.toHaveClass(cls(inline, 'underlineHover'));
    expect(el.querySelector('svg')).toBeNull();
  });

  it(c.standaloneDefault, () => {
    render(Link, { props: { variant: 'standalone' }, slots: slot('Learn more') });
    const el = screen.getByRole('button', { name: 'Learn more' });
    expect(el).toHaveClass(cls(standalone, 'button'));
    expect(el).not.toHaveClass(cls(standalone, 'underline'), cls(standalone, 'intentInk'));
    expect(el.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(2);
    expect(el.querySelector(`.${cls(standalone, 'labelText')}`)).toHaveTextContent('Learn more');
  });

  it(c.anchor, () => {
    render(many([{ href: '/docs' }, 'Docs'], [{ variant: 'standalone', leadingIcon: 'none', trailingIcon: 'none' }, 'Act']));
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('button', { name: 'Act' })).toHaveAttribute('type', 'button');
  });

  it(c.tones, () => {
    render(
      many(
        [{ tone: 'inverse' }, 'a'],
        [{ tone: 'error' }, 'b'],
        [{ variant: 'standalone', tone: 'inverse' }, 'c'],
        [{ variant: 'standalone', tone: 'success' }, 'd'],
        [{ variant: 'standalone', tone: 'ink' }, 'e'],
      ),
    );
    const [a, b, s1, s2, s3] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(inline, 'toneInverse'));
    expect(b).toHaveClass(cls(inline, 'toneError'));
    expect(s1).toHaveClass(cls(standalone, 'intentInverseOnDark'));
    expect(s2).toHaveClass(cls(standalone, 'intentSuccess'));
    expect(s3).toHaveClass(cls(standalone, 'intentInk'));
  });

  it(c.underline, () => {
    render(many([{ variant: 'standalone', underline: 'always' }, 'a'], [{ underline: 'hover' }, 'b'], [{ underline: 'dotted' }, 'c']));
    const [a, b, d] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(standalone, 'underline'));
    expect(b).toHaveClass(cls(inline, 'underlineHover'));
    expect(d).toHaveClass(cls(inline, 'underlineDotted'));
  });

  it(c.icons, () => {
    render(
      many(
        [{ leadingIcon: 'arrow', trailingIcon: 'external' }, 'a'],
        [{ variant: 'standalone', leadingIcon: 'none' }, { default: () => 'b', trailingIcon: () => h('svg', { 'data-testid': 'own' }) }],
      ),
    );
    const [a, b] = screen.getAllByRole('button');
    expect(a!.querySelector(`.${cls(inline, 'glyphLeading')}`)).toHaveAttribute('aria-hidden', 'true');
    expect(a!.querySelector(`.${cls(inline, 'glyphExternal')}`)).not.toBeNull();
    expect(b!.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(1);
    expect(screen.getByTestId('own').closest(`.${cls(standalone, 'iconSlot')}`)).not.toBeNull();
  });

  it(c.expanded, async () => {
    const { rerender } = render(Link, {
      props: { variant: 'standalone', tone: 'brand', size: 14, expanded: false },
      attrs: { 'aria-controls': 'p' },
      slots: { default: () => 'What we collect' },
    });
    const b = screen.getByRole('button', { name: 'What we collect' });
    expect(b).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveClass(cls(standalone, 'disclosure'));
    expect(b.querySelectorAll(`.${cls(standalone, 'iconSlot')}`)).toHaveLength(1);
    expect(b.lastElementChild).toHaveClass(cls(standalone, 'iconDisclosure'));
    await rerender({ expanded: true });
    expect(b).toHaveAttribute('aria-expanded', 'true');
    await rerender({ variant: 'inline', expanded: false });
    const i = screen.getByRole('button', { name: 'What we collect' });
    expect(i).toHaveAttribute('aria-expanded', 'false');
    expect(i.querySelector(`.${cls(standalone, 'iconDisclosure')}`)).not.toBeNull();
    await rerender({ variant: 'standalone', expanded: undefined });
    const plain = screen.getByRole('button', { name: 'What we collect' });
    expect(plain).not.toHaveAttribute('aria-expanded');
    expect(plain).not.toHaveClass(cls(standalone, 'disclosure'));
  });

  it(c.sizes, () => {
    render(many([{ size: 16 }, 'a'], [{ variant: 'standalone', size: 13 }, 'b'], [{ variant: 'standalone', size: 16 }, 'c']));
    const [a, b, s16] = screen.getAllByRole('button');
    expect(a).toHaveClass(cls(inline, 'size16'));
    expect(b).toHaveClass(cls(standalone, 'size13'));
    expect(s16!.className.split(' ')).toEqual([cls(standalone, 'button')]);
  });

  it(c.external, () => {
    render(
      many(
        [{ href: 'https://example.com', external: true }, 'Docs'],
        [{ variant: 'standalone', href: 'https://example.com/api', external: true }, 'API'],
      ),
    );
    for (const name of ['Docs (opens in a new tab)', 'API (opens in a new tab)']) {
      const el = screen.getByRole('link', { name });
      expect(el).toHaveAttribute('target', '_blank');
      expect(el).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    render(Link, { props: { variant: 'standalone', href: '/x', disabled: true, onClick }, slots: slot('Gone') });
    const el = screen.getByRole('link');
    expect(el).not.toHaveAttribute('href');
    expect(el).toHaveAttribute('aria-disabled', 'true');
    expect(el).toHaveAttribute('tabindex', '-1');
    await fireEvent.click(el);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.wrappers, () => {
    const { container: a } = render(LinkButton, {
      props: { label: 'Go', intent: 'inverseOnDark', defaultUnderline: true, leftIcon: false },
    });
    const { container: b } = render(Link, {
      props: { variant: 'standalone', tone: 'inverse', underline: 'always', leadingIcon: 'none' },
      slots: slot('Go'),
    });
    expect(a.innerHTML).toBe(b.innerHTML);
  });

  it(c.axe, async () => {
    const { container } = render(
      many(
        [{ href: '/a' }, 'One'],
        [{ href: 'https://x.dev', external: true, tone: 'brand' }, 'Two'],
        [{ variant: 'standalone', leadingIcon: 'none' }, 'Three'],
        [{ variant: 'standalone', href: '/off', disabled: true }, 'Four'],
      ),
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
