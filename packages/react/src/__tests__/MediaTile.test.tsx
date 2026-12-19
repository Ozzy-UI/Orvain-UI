import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MediaTile } from '../components/MediaTile';
import styles from '@orvain/styles/components/MediaTile/MediaTile.module.css';
import { mediaTile as c } from '../../../../tests/cases/MediaTile';
import { axe } from './utils';

const has = (el: Element, key: keyof typeof styles) => el.classList.contains(styles[key] as string);
const PHOTO = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

describe(c.name, () => {
  it(c.element, () => {
    const { container, rerender } = render(<MediaTile label="Slack" href="/apps/slack" />);
    const link = screen.getByRole('link', { name: 'Slack' });
    expect(link.getAttribute('href')).toBe('/apps/slack');
    expect(has(link, 'interactive')).toBe(true);

    rerender(<MediaTile label="Slack" onClick={() => {}} />);
    expect(screen.getByRole('button', { name: 'Slack' }).getAttribute('type')).toBe('button');

    rerender(<MediaTile label="Slack" as="button" />);
    expect(screen.getByRole('button', { name: 'Slack' })).not.toBeNull();

    rerender(<MediaTile label="Slack" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('DIV');
    expect(has(root, 'interactive')).toBe(false);
  });

  it(c.picture, () => {
    const { container } = render(<MediaTile src={PHOTO} alt="Ridge at first light" ratio="16 / 9" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: 'Ridge at first light' });
    expect(has(button, 'picture')).toBe(true);
    expect(button.style.getPropertyValue('--media-tile-ratio')).toBe('16 / 9');
    const frame = container.querySelector(`.${styles.frame}`) as HTMLElement;
    expect(frame.querySelector('img')?.getAttribute('src')).toBe(PHOTO);
    expect(container.querySelector(`.${styles.caption}`)).toBeNull();
  });

  it(c.mark, () => {
    const { container } = render(
      <MediaTile label="WhatsApp" media={<i data-testid="mark" />} overlay={<i data-testid="tick" />} overlayPlacement="bottomEnd" onClick={() => {}} />,
    );
    const media = container.querySelector(`.${styles.media}`) as HTMLElement;
    expect(media.contains(screen.getByTestId('mark'))).toBe(true);
    expect(container.querySelector(`.${styles.frame}`)).toBeNull();
    const overlay = screen.getByTestId('tick').parentElement as HTMLElement;
    expect(has(overlay, 'overlay')).toBe(true);
    expect(has(overlay, 'overlayBottomEnd')).toBe(true);
    expect(media.contains(overlay)).toBe(true);

    const framed = render(<MediaTile label="The meadow" framed media={<i data-testid="sprite" />} />).container;
    expect((framed.querySelector(`.${styles.frame}`) as HTMLElement).contains(screen.getByTestId('sprite'))).toBe(true);
    expect(has(framed.firstElementChild as Element, 'picture')).toBe(true);
  });

  it(c.caption, () => {
    const { container } = render(<MediaTile src={PHOTO} kicker="Chapter 4" label="Out into the sun" meta="4 · 0:47" onClick={() => {}} />);
    const caption = container.querySelector(`.${styles.caption}`) as HTMLElement;
    expect(Array.from(caption.children).map((x) => x.textContent)).toEqual(['Chapter 4', 'Out into the sun', '4 · 0:47']);
    expect(has(caption.children[0] as Element, 'kicker')).toBe(true);
    expect(has(caption.children[2] as Element, 'meta')).toBe(true);
    expect(screen.getByRole('button').textContent).toContain('Out into the sun');
    // `wrap`: the name is not cut to one line (it loses the truncate class).
    const cut = (caption.children[1] as Element).classList.length;
    const wrapped = render(<MediaTile label="Out into the sun" wrap />).container.querySelector(`.${styles.caption}`) as HTMLElement;
    expect((wrapped.children[0] as Element).classList.length).toBe(cut - 1);
  });

  it(c.variants, () => {
    const plain = render(<MediaTile label="Slack" />).container.firstElementChild as HTMLElement;
    expect(has(plain, 'root')).toBe(true);
    expect(has(plain, 'plain')).toBe(true);
    for (const k of ['row', 'alignCenter', 'card', 'glass', 'sizeLg', 'fill', 'selected', 'current', 'loading', 'disabled'] as const) expect(has(plain, k)).toBe(false);

    const row = render(<MediaTile label="Northwind" layout="row" align="center" surface="card" size="lg" />).container.firstElementChild as HTMLElement;
    for (const k of ['row', 'alignCenter', 'card', 'sizeLg'] as const) expect(has(row, k)).toBe(true);
    expect(has(row, 'plain')).toBe(false);

    const glass = render(<MediaTile src={PHOTO} label="Next" surface="glass" fill />).container.firstElementChild as HTMLElement;
    expect(has(glass, 'glass')).toBe(true);
    expect(has(glass, 'fill')).toBe(true);
    // the glass surface composes the shared glass recipe, one level stronger when picked
    expect(has(glass, 'onGlass')).toBe(true);
    expect(has(glass, 'onGlassStrong')).toBe(false);
    const picked = render(<MediaTile src={PHOTO} label="Next" surface="glass" selected />).container.firstElementChild as HTMLElement;
    expect(has(picked, 'onGlassStrong')).toBe(true);

    const shared = render(<MediaTile label="Slack" surface="card" sharedHighlight />).container.firstElementChild as HTMLElement;
    expect(shared.hasAttribute('data-shared-highlight')).toBe(true);
  });

  it(c.states, () => {
    const { rerender } = render(<MediaTile label="Take 2" onClick={() => {}} />);
    const button = () => screen.getByRole('button', { name: 'Take 2' });
    expect(button().hasAttribute('aria-pressed')).toBe(false);
    expect(button().hasAttribute('aria-current')).toBe(false);
    expect(button().hasAttribute('aria-busy')).toBe(false);

    rerender(<MediaTile label="Take 2" onClick={() => {}} selected={false} />);
    expect(button().getAttribute('aria-pressed')).toBe('false');

    rerender(<MediaTile label="Take 2" onClick={() => {}} selected current loading />);
    expect(button().getAttribute('aria-pressed')).toBe('true');
    expect(button().getAttribute('aria-current')).toBe('true');
    expect(button().getAttribute('aria-busy')).toBe('true');
    for (const k of ['selected', 'current', 'loading'] as const) expect(has(button(), k)).toBe(true);
  });

  it(c.press, async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<MediaTile label="The meadow" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'The meadow' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<MediaTile label="The meadow" onClick={onClick} disabled />);
    const button = screen.getByRole('button', { name: 'The meadow' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(has(button, 'disabled')).toBe(true);
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();

    rerender(<MediaTile label="The meadow" href="/chapters/1" onClick={onClick} disabled />);
    const link = screen.getByText('The meadow').closest('a') as HTMLAnchorElement;
    expect(link.hasAttribute('href')).toBe(false);
    expect(link.getAttribute('aria-disabled')).toBe('true');
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.passThrough, () => {
    render(<MediaTile label="Slack" onClick={() => {}} className="mine" aria-label="Open Slack" data-go="slack" />);
    const button = screen.getByRole('button', { name: 'Open Slack' });
    expect(button.classList.contains('mine')).toBe(true);
    expect(button.getAttribute('data-go')).toBe('slack');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <MediaTile src={PHOTO} alt="Ridge at first light" onClick={() => {}} selected />
        <MediaTile src={PHOTO} kicker="Chapter 4" label="Out into the sun" meta="4 · 0:47" surface="card" current onClick={() => {}} />
        <MediaTile label="Slack" media={<i />} href="/apps/slack" align="center" size="sm" />
        <MediaTile label="Northwind" layout="row" size="lg" disabled onClick={() => {}} />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
