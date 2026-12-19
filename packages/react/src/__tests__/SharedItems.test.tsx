import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cwd } from 'node:process';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FlatButton } from '../components/FlatButton';
import { IconBase } from '../components/Icon/IconBase';
import { RollText } from '../components/RollText';
import { SavedNote } from '../components/SavedNote';
import { Fold } from '../components/Fold';
import { NarrowDash } from '../components/NarrowDash';
import { Avatar } from '../components/Avatar';
import { AvatarGroup } from '../components/AvatarGroup';
import { IconTile } from '../components/IconTile';
import { Highlight } from '../components/Highlight';
import { EmptyState } from '../components/blocks/state/EmptyState';
import { LiveRegion } from '../components/LiveRegion';
import dashStyles from '@orvain/styles/components/NarrowDash/NarrowDash.module.css';
import avatarStyles from '@orvain/styles/components/Avatar/Avatar.module.css';
import groupStyles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';
import tileStyles from '@orvain/styles/components/IconTile/IconTile.module.css';
import hlStyles from '@orvain/styles/components/Highlight/Highlight.module.css';
import emptyStyles from '@orvain/styles/components/blocks/state/EmptyState/EmptyState.module.css';
import rollStyles from '@orvain/styles/components/RollText/RollText.module.css';
import savedStyles from '@orvain/styles/components/SavedNote/SavedNote.module.css';
import { iconCopy } from '@orvain/icons';
import liveStyles from '@orvain/styles/components/VisuallyHidden/VisuallyHidden.module.css';
import { sharedItems as c } from '../../../../tests/cases/SharedItems';

describe(c.name, () => {
  it(c.rollTextValue, () => {
    const { container } = render(<RollText value={12} />);
    const el = container.querySelector('span') as HTMLElement;
    expect(el.textContent).toBe('12');
    expect(el.classList.contains(rollStyles.play as string)).toBe(false);
  });

  it(c.rollTextChange, () => {
    const { container, rerender } = render(<RollText value={12} />);
    rerender(<RollText value="3 answers" />);
    const el = container.querySelector('span') as HTMLElement;
    expect(el.textContent).toBe('3 answers');
    expect(el.classList.contains(rollStyles.play as string)).toBe(true);
  });

  it(c.savedNoteLabel, () => {
    vi.useFakeTimers();
    const { container } = render(<SavedNote label="Saved" />);
    expect(container.textContent).toContain('Saved');
    expect(container.querySelector('svg')).not.toBeNull();
    act(() => void vi.advanceTimersByTime(5000));
    expect(container.querySelector(`.${savedStyles.root}`)).not.toBeNull();
    vi.useRealTimers();
  });

  it(c.savedNoteAutoHide, () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: false })); // the fade is real motion here, so the note waits for it
    const { container } = render(<SavedNote label="Saved" autoHide />);
    act(() => void vi.advanceTimersByTime(1600));
    expect(container.querySelector(`.${savedStyles.out}`)).not.toBeNull();
    act(() => void vi.advanceTimersByTime(600));
    expect(container.querySelector(`.${savedStyles.root}`)).toBeNull();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it(c.foldShut, () => {
    const { container } = render(<Fold open={false}>Replies</Fold>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.hasAttribute('data-open')).toBe(false);
    expect(root.hasAttribute('inert')).toBe(true);
    expect(root.textContent).toBe('Replies');
  });

  it(c.foldOpen, () => {
    const { container } = render(
      <Fold open id="more">
        Replies
      </Fold>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.id).toBe('more');
    expect(root.hasAttribute('data-open')).toBe(true);
    expect(root.hasAttribute('inert')).toBe(false);
  });

  it(c.foldAttrs, () => {
    const { container } = render(
      <Fold open={false} className="drawer" role="region" aria-label="Day" data-w="1">
        Replies
      </Fold>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('role')).toBe('region');
    expect(root.getAttribute('aria-label')).toBe('Day');
    expect(root.getAttribute('data-w')).toBe('1');
    expect(root.classList.contains('drawer')).toBe(true);
    expect(root.hasAttribute('inert')).toBe(true);
  });

  it(c.copyButton, () => {
    vi.useFakeTimers();
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    render(
      <FlatButton variant="white" size="3xs" copy="a1b2c3" doneLabel="Copied" aria-label="Copy commit a1b2c3" onCopied={onCopy}>
        a1b2c3
      </FlatButton>,
    );
    const button = screen.getByRole('button', { name: 'Copy commit a1b2c3' });
    fireEvent.click(button);
    expect(writeText).toHaveBeenCalledWith('a1b2c3');
    expect(onCopy).toHaveBeenCalledWith('a1b2c3');
    expect(screen.getByText('Copied')).not.toHaveAttribute('aria-hidden');
    act(() => void vi.advanceTimersByTime(1700));
    expect(screen.getByText('Copied')).toHaveAttribute('aria-hidden', 'true');
    vi.useRealTimers();
  });

  it(c.narrowDashLone, () => {
    const { container } = render(<NarrowDash />);
    const dash = container.querySelector(`.${dashStyles.root}`) as HTMLElement;
    expect(dash.textContent).toBe('–');
    expect(dash.hasAttribute('aria-hidden')).toBe(false);
    expect(container.textContent).toBe('–');
  });

  it(c.narrowDashText, () => {
    const { container } = render(<NarrowDash text="9:00 – 10:30 – 11:00" spaced decorative />);
    const dashes = container.querySelectorAll(`.${dashStyles.root}`);
    expect(dashes).toHaveLength(2);
    dashes.forEach((d) => expect(d).toHaveAttribute('aria-hidden', 'true'));
    expect(container.textContent).toBe('9:00\u2009–\u200910:30\u2009–\u200911:00');
    const plain = render(<NarrowDash text="A–Z" />);
    expect(plain.container.textContent).toBe('A–Z');
  });

  it(c.narrowDashFigures, () => {
    const { container } = render(<NarrowDash text="Mon–Fri, 9:00–18:00, $10k–50k" figures />);
    const dashes = container.querySelectorAll(`.${dashStyles.root}`);
    expect(dashes).toHaveLength(2);
    dashes.forEach((d) => expect(d.hasAttribute('aria-hidden')).toBe(false));
    expect(container.textContent).toBe('Mon–Fri, 9:00–18:00, $10k–50k');
    const spaced = render(<NarrowDash text="9 – 5" figures spaced />);
    expect(spaced.container.textContent).toBe('9\u2009–\u20095');
  });

  it(c.avatarSoft, () => {
    const { container } = render(<Avatar variant="soft" size={32} name="Noah Reed" presence="away" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'soft');
    expect(root.querySelector(`.${avatarStyles.text}`)).toHaveAttribute('data-initials', 'NR');
    expect(root.querySelector(`.${avatarStyles.presence}`)).toHaveAttribute('data-presence', 'away');
    expect(root).toHaveAttribute('aria-label', 'Noah Reed, away');
    const photo = render(<Avatar variant="soft" src="noah.png" initials="NR" />);
    expect(photo.container.querySelector('img')).toHaveAttribute('src', 'noah.png');
    expect(photo.container.querySelector(`.${avatarStyles.text}`)).toBeNull();
  });

  it(c.avatarGroupTight, () => {
    const { container } = render(
      <AvatarGroup variant="tight" size={32} avatars={[{ name: 'Ava' }, { name: 'Noah' }]} max={2} total={11} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(groupStyles.tight as string)).toBe(true);
    const counter = root.querySelector(`.${groupStyles.counter}`) as HTMLElement;
    expect(counter.textContent).toBe('+9');
    // the tuck under the last face lives in the stylesheet (negative z-index on .counter), not inline
    expect(counter.style.zIndex).toBe('');
    expect(readFileSync(join(cwd(), '../styles/src/components/AvatarGroup/AvatarGroup.module.css'), 'utf8')).toMatch(/\.counter \{[^}]*z-index: calc\(var\(--orvain-z-index-raised\) \* -1\)/);
  });

  it(c.avatarGroupPill, () => {
    const people = ['Ava', 'Noah', 'Mia', 'Leo', 'Zoe'].map((name) => ({ name, variant: 'text' as const }));
    const { container } = render(<AvatarGroup variant="pill" avatars={people} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass(groupStyles.pill!);
    expect(root).toHaveAttribute('data-size', '40');
    expect(screen.getByRole('group', { name: '3 people and 2 more' })).toBe(root);
    const items = root.querySelectorAll(`.${groupStyles.pillItem}`);
    expect(items).toHaveLength(3);
    expect((items[0] as HTMLElement).style.zIndex).toBe('3');
    expect(screen.getByRole('img', { name: '2 more' })).toHaveTextContent('+2');
  });

  it(c.avatarPresenceStates, () => {
    const { container, rerender } = render(<Avatar variant="text" name="Noah Reed" presence="busy" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.querySelector(`.${avatarStyles.presence}`)).toHaveAttribute('data-presence', 'busy');
    expect(root).toHaveAttribute('aria-label', 'Noah Reed, busy');
    rerender(<Avatar variant="text" name="Noah Reed" presence="offline" />);
    expect(root.querySelector(`.${avatarStyles.presence}`)).toHaveAttribute('data-presence', 'offline');
    expect(root).toHaveAttribute('aria-label', 'Noah Reed, offline');
  });

  it(c.iconTileLooks, () => {
    const flat = render(
      <IconTile appearance="tone" intent="neutral" size={32} iconSize={16}>
        <svg data-testid="g" />
      </IconTile>,
    );
    const root = flat.container.firstElementChild as HTMLElement;
    expect(root.classList.contains(tileStyles.appearanceTone as string)).toBe(true);
    expect(root.querySelector(`.${tileStyles.content} > svg`)).not.toBeNull();
    const app = render(
      <IconTile appearance="outline" intent="neutral" size={28}>
        <svg />
      </IconTile>,
    );
    const tile = app.container.firstElementChild as HTMLElement;
    expect(tile.classList.contains(tileStyles.appearanceOutline as string)).toBe(true);
    expect(tile.classList.contains(tileStyles.size28 as string)).toBe(true);
    expect(tile).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.highlightStrong, () => {
    const { container } = render(<Highlight tone="strong">Fig</Highlight>);
    const mark = container.querySelector('mark') as HTMLElement;
    expect(mark).toHaveAttribute('data-tone', 'strong');
    expect(mark.classList.contains(hlStyles.toneStrong as string)).toBe(true);
  });

  it(c.emptyStateInline, () => {
    const { container } = render(<EmptyState inline illustration={false} title="No apps" description="Try another word" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(emptyStyles.inline as string)).toBe(true);
    expect(container.querySelector('h3')).toBeNull();
    expect(container.querySelector(`.${emptyStyles.icon}`)).toBeNull();
    expect(screen.getByText('No apps').tagName).toBe('P');
  });

  it(c.emptyStateLine, () => {
    const { container } = render(
      <EmptyState line illustration={false} role="status" hidden title={<>No answers for <b>fig</b>.</>} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(emptyStyles.line as string)).toBe(true);
    expect(root).toHaveAttribute('role', 'status');
    expect(root.hidden).toBe(true);
    expect(container.querySelector('h3')).toBeNull();
    expect(container.querySelector(`.${emptyStyles.icon}`)).toBeNull();
    expect(container.querySelector(`p.${emptyStyles.title} > b`)?.textContent).toBe('fig');
  });

  it(c.copyButtonIntent, () => {
    render(
      <FlatButton copy="pnpm i" doneLabel="Copied" variant="tertiary" intent="inverseOnDark" size="3xs" leftIcon swapLeftIcon={<IconBase icon={iconCopy} size={16} />} rightIcon={false} aria-label="Copy command">
        Copy
      </FlatButton>,
    );
    const btn = screen.getByRole('button', { name: 'Copy command' });
    expect(btn.className).toMatch(/intentInverseOnDark/);
    expect(btn.querySelector('svg')).toHaveAttribute('width', '16');
  });

  it(c.savedNoteChip, () => {
    const onUndo = vi.fn();
    const { container, rerender } = render(
      <SavedNote variant="chip" role="status" label={<>Set to <b>Lisbon</b></>} action={<button onClick={onUndo}>Undo</button>} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(savedStyles.chip as string)).toBe(true);
    expect(root).toHaveAttribute('role', 'status');
    expect(root.querySelector(`.${savedStyles.msg} > b`)?.textContent).toBe('Lisbon');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
    rerender(<SavedNote variant="chip" leaving label="Set" />);
    expect((container.firstElementChild as HTMLElement).classList.contains(savedStyles.leaving as string)).toBe(true);
  });

  it(c.rollTextSettle, () => {
    const { container, rerender } = render(<RollText look="settle" value="$12" />);
    const first = container.querySelector('span') as HTMLElement;
    expect(first.classList.contains(rollStyles.settle as string)).toBe(true);
    rerender(<RollText look="settle" value="$18" />);
    const next = container.querySelector('span') as HTMLElement;
    expect(next.textContent).toBe('$18');
    expect(next).not.toBe(first);
  });

  it(c.liveRegionAtomic, () => {
    const { container } = render(<LiveRegion message="2 files were not added" politeness="assertive" aria-atomic="true" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute('aria-live', 'assertive');
    expect(el).toHaveAttribute('aria-atomic', 'true');
    expect(el.classList.contains(liveStyles.root as string)).toBe(true);
    expect(el.textContent).toBe('2 files were not added');
  });

  it(c.iconTileLit, () => {
    const big = render(
      <IconTile appearance="tone" intent="brand" size={36}>
        <svg data-testid="g" />
      </IconTile>,
    );
    const root = big.container.firstElementChild as HTMLElement;
    expect(root.classList.contains(tileStyles.appearanceTone as string)).toBe(true);
    expect(root.classList.contains(tileStyles.size36 as string)).toBe(true);
    expect(root.querySelector(`.${tileStyles.content} > svg`)).not.toBeNull();
    expect(root).toHaveAttribute('aria-hidden', 'true');
    const small = render(<IconTile appearance="outline" intent="neutral" size={24}><svg /></IconTile>);
    expect((small.container.firstElementChild as HTMLElement).classList.contains(tileStyles.size24 as string)).toBe(true);
  });

  it(c.liveRegionStatus, () => {
    const { container } = render(<LiveRegion role="status" message="3 selected" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute('role', 'status');
    expect(el).toHaveAttribute('aria-live', 'polite');
    expect(el.textContent).toBe('3 selected');
  });

  it(c.avatarGroupRing, () => {
    const { container } = render(
      <AvatarGroup ring counter="text" overlap={6} size={24} avatars={[{ name: 'Ava' }, { name: 'Noah' }]} max={2} total={5} aria-label="5 people" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(groupStyles.ring as string)).toBe(true);
    expect(root.classList.contains(groupStyles.counterText as string)).toBe(true);
    expect(root.style.getPropertyValue('--ag-overlap')).toBe('6px');
    expect(root).toHaveAttribute('aria-label', '5 people');
    expect((root.querySelector(`.${groupStyles.counter}`) as HTMLElement).textContent).toBe('+3');
    const plain = render(<AvatarGroup avatars={[{ name: 'Ava' }]} />);
    const plainRoot = plain.container.firstElementChild as HTMLElement;
    expect(plainRoot.classList.contains(groupStyles.ring as string)).toBe(false);
    expect(plainRoot.style.getPropertyValue('--ag-overlap')).toBe('');
  });

  it(c.avatarTone, () => {
    const { container } = render(<Avatar variant="soft" size={32} initials="A" tone="violet" aria-hidden="true" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-tone', 'violet');
    expect(root.querySelector(`.${avatarStyles.text}`)).toHaveAttribute('data-initials', 'A');
    const plain = render(<Avatar variant="text" name="Ava" />);
    expect(plain.container.firstElementChild).not.toHaveAttribute('data-tone');
  });

  it(c.avatarGroupSpread, () => {
    const { container } = render(<AvatarGroup variant="tight" size={28} spreadOnHover avatars={[{ name: 'Ava' }, { name: 'Noah' }]} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(groupStyles.spread as string)).toBe(true);
    expect(root).toHaveAttribute('data-size', '28');
    expect(root.querySelectorAll('[data-size="28"]')).toHaveLength(2);
    const plain = render(<AvatarGroup avatars={[{ name: 'Ava' }]} />);
    expect((plain.container.firstElementChild as HTMLElement).classList.contains(groupStyles.spread as string)).toBe(false);
  });

  it(c.avatarGroupMotion, async () => {
    const people = [{ id: 'a', name: 'Ava' }, { id: 'n', name: 'Noah' }, { id: 't', name: 'Theo' }];
    const { container, rerender } = render(<AvatarGroup size={24} motion max={2} avatars={people.slice(0, 2)} />);
    const root = container.firstElementChild as HTMLElement;
    const seats = () => [...root.querySelectorAll<HTMLElement>(`.${groupStyles.item as string}`)];
    expect(root.classList.contains(groupStyles.motion as string)).toBe(true);
    expect(seats().some((el) => el.classList.contains(groupStyles.pop as string))).toBe(false);
    // no overflow yet: the counter holds a folded, hidden seat
    const more = root.querySelector('[data-name="More"]') as HTMLElement;
    expect(more).toHaveAttribute('data-state', 'out');
    expect(more).toHaveAttribute('aria-hidden', 'true');
    rerender(<AvatarGroup size={24} motion max={3} nudge={0} avatars={people} />);
    expect(seats().map((el) => el.classList.contains(groupStyles.pop as string))).toEqual([false, false, true]);
    expect(seats()[0]!.classList.contains(groupStyles.nudge as string)).toBe(true);
    rerender(<AvatarGroup size={24} motion max={2} nudge={5} avatars={people} />);
    const shown = root.querySelector('[data-name="More"]') as HTMLElement;
    expect(shown).not.toHaveAttribute('data-state');
    expect(shown).toHaveAttribute('aria-label', '1 more');
    expect(shown.classList.contains(groupStyles.nudge as string)).toBe(true);
    const plain = render(<AvatarGroup size={24} max={2} avatars={people.slice(0, 2)} />);
    expect(plain.container.querySelector('[data-name="More"]')).toBeNull();
    // children keep their own keys: only the child that joins pops
    const kids = (ids: string[]) => (
      <AvatarGroup size={24} motion max={4}>
        {ids.map((id) => (
          <Avatar key={id} name={id} />
        ))}
      </AvatarGroup>
    );
    const slotted = render(kids(['b', 'c']));
    slotted.rerender(kids(['a', 'b', 'c']));
    const kidSeats = [...slotted.container.querySelectorAll<HTMLElement>(`.${groupStyles.item as string}`)];
    expect(kidSeats.map((el) => el.classList.contains(groupStyles.pop as string))).toEqual([true, false, false]);
  });

  it(c.avatarGroupStates, () => {
    const { container } = render(
      <AvatarGroup
        size={24}
        counter="face"
        max={4}
        total={6}
        avatars={[{ name: 'Ava' }, { name: 'Noah', state: 'leaving' }, { name: 'Theo', state: 'empty' }, { name: 'Maya', state: 'out' }]}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(groupStyles.counterFace as string)).toBe(true);
    const seats = [...root.querySelectorAll<HTMLElement>(`.${groupStyles.item as string}`)];
    expect(seats.map((el) => el.getAttribute('data-state'))).toEqual([null, 'leaving', 'empty', 'out']);
    expect(seats[2]!.childElementCount).toBe(0);
    expect(seats[1]!.firstElementChild).not.toHaveAttribute('state');
    // three faces are in (the out one is not counted): 6 - 3
    expect(root.querySelector('[data-name="More"]')).toHaveAttribute('aria-label', '3 more');
    const chip = render(<AvatarGroup size={24} counter="chip" max={1} avatars={[{ name: 'Ava' }, { name: 'Noah' }]} />);
    expect((chip.container.firstElementChild as HTMLElement).classList.contains(groupStyles.counterChip as string)).toBe(true);
  });
});
