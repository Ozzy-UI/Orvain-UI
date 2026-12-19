import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { iconUser } from '@orvain/icons';
import { describe, expect, it, vi } from 'vitest';
import { emojiRedHeart, emojiSlightlySmiling } from '@orvain/assets';
import { SegmentedControl } from '../components/SegmentedControl';
import { HorizontalTabMenu } from '../components/HorizontalTabMenu';
import { Tag } from '../components/Tag';
import { ReactionPill } from '../components/ReactionPill';
import { DotPicker } from '../components/DotPicker';
import { StepBullet } from '../components/StepBullet';
import segStyles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import menuStyles from '@orvain/styles/components/HorizontalTabMenu/HorizontalTabMenu.module.css';
import itemStyles from '@orvain/styles/components/HorizontalTabItem/HorizontalTabItem.module.css';
import tagStyles from '@orvain/styles/components/Tag/variants/TagSoft.module.css';
import pillStyles from '@orvain/styles/components/ReactionPill/ReactionPill.module.css';
import dotStyles from '@orvain/styles/components/DotPicker/DotPicker.module.css';
import bulletStyles from '@orvain/styles/components/StepBullet/StepBullet.module.css';
import { selectionNavigation as c } from '../../../../tests/cases/SelectionNavigation';
import { axe, cls } from './utils';

const ITEMS = [
  { value: 'open', label: 'Open', count: 12 },
  { value: 'merged', label: 'Merged', count: 3 },
  { value: 'closed', label: 'Closed', count: 5 },
];

describe(c.name, () => {
  it(c.segmentedSize36, () => {
    render(<SegmentedControl aria-label="Status" size="36" items={ITEMS} />);
    expect(screen.getByRole('radiogroup')).toHaveClass(cls(segStyles, 'scale36'));
  });

  it(c.segmentedDot, () => {
    render(
      <SegmentedControl
        aria-label="Status"
        size="36"
        items={[
          { value: 'open', label: 'Open', dot: 'success' },
          { value: 'merged', label: 'Merged', dot: true },
          { value: 'closed', label: 'Closed' },
        ]}
      />,
    );
    const open = screen.getByRole('radio', { name: 'Open' });
    const dot = open.querySelector(`.${cls(segStyles, 'itemDot')}`);
    expect(dot).toHaveClass(cls(segStyles, 'dotSuccess'));
    expect(dot).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('radio', { name: 'Merged' }).querySelector(`.${cls(segStyles, 'itemDot')}`)).not.toBeNull();
    expect(screen.getByRole('radio', { name: 'Closed' }).querySelector(`.${cls(segStyles, 'itemDot')}`)).toBeNull();
  });

  it(c.segmentedRoll, () => {
    const { rerender } = render(<SegmentedControl aria-label="Status" items={ITEMS} rollCount />);
    const open = screen.getByRole('radio', { name: /Open/ });
    expect(within(open).getByText('12')).toBeInTheDocument();
    // each digit is a strip of 0 to 9, aria-hidden
    expect(open.querySelectorAll('[aria-hidden="true"] > span > span').length).toBeGreaterThan(0);
    rerender(<SegmentedControl aria-label="Status" items={[{ ...ITEMS[0]!, count: 13 }, ...ITEMS.slice(1)]} rollCount />);
    expect(within(screen.getByRole('radio', { name: /Open/ })).getByText('13')).toBeInTheDocument();
  });

  it(c.segmentedKeys, async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<SegmentedControl aria-label="Status" size="36" items={ITEMS} onValueChange={onValueChange} />);
    screen.getByRole('radio', { name: /Open/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenLastCalledWith('merged', expect.anything());
    expect(screen.getByRole('radio', { name: /Merged/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: /Merged/ })).toHaveFocus();
  });

  it(c.tabsLook, () => {
    const { rerender } = render(<HorizontalTabMenu aria-label="Sections" items={['One', 'Two']} appearance="underline" />);
    const tab = () => screen.getByRole('tab', { name: 'One' });
    expect(screen.getByRole('tablist')).toHaveClass(cls(menuStyles, 'listUnderline'));
    expect(tab()).toHaveClass(cls(itemStyles, 'appearanceUnderline'));
    rerender(<HorizontalTabMenu aria-label="Sections" items={['One', 'Two']} appearance="pill" />);
    expect(tab()).toHaveClass(cls(itemStyles, 'appearancePill'));
    expect(screen.getByRole('tablist')).toHaveClass(cls(menuStyles, 'listPill'));
    expect(tab()).toHaveAttribute('aria-selected', 'true');
    expect(tab().querySelector('[data-tab-indicator]')).not.toBeNull();
  });

  it(c.tabsDot, () => {
    render(
      <HorizontalTabMenu
        aria-label="Sections"
        appearance="underline"
        items={[
          { label: 'Message', dot: true },
          { label: 'Subject', dot: false },
          { label: 'Footer' },
        ]}
      />,
    );
    const dotOf = (name: string) => screen.getByRole('tab', { name }).querySelector(`.${cls(itemStyles, 'dot')}`);
    expect(dotOf('Message')).toHaveClass(cls(itemStyles, 'dotOn'));
    expect(dotOf('Subject')).not.toBeNull();
    expect(dotOf('Subject')).not.toHaveClass(cls(itemStyles, 'dotOn'));
    expect(dotOf('Footer')).toBeNull();
  });

  it(c.tabsIds, () => {
    render(
      <HorizontalTabMenu
        aria-label="Sections"
        appearance="underline"
        items={[
          { label: 'Message', id: 'tab-message', panelId: 'shared-panel' },
          { label: 'Subject', id: 'tab-subject', panelId: 'shared-panel' },
        ]}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Message' })).toHaveAttribute('id', 'tab-message');
    expect(screen.getByRole('tab', { name: 'Message' })).toHaveAttribute('aria-controls', 'shared-panel');
    expect(screen.getByRole('tab', { name: 'Subject' })).toHaveAttribute('aria-controls', 'shared-panel');
  });

  it(c.tabsKeys, async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<HorizontalTabMenu aria-label="Sections" appearance="pill" items={['One', 'Two', 'Three']} onValueChange={onValueChange} />);
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it(c.tagTone, () => {
    const { container, rerender } = render(<Tag variant="soft">Design</Tag>);
    const root = () => container.firstElementChild!;
    expect(root()).not.toHaveClass(cls(tagStyles, 'toned'));
    rerender(<Tag variant="soft" tone="success">Design</Tag>);
    expect(root()).toHaveClass(cls(tagStyles, 'toneSuccess'), cls(tagStyles, 'toned'));
    for (const tone of ['brand', 'warning', 'error', 'ink'] as const) {
      rerender(<Tag variant="soft" tone={tone}>Design</Tag>);
      expect(root()).toHaveClass(cls(tagStyles, `tone${tone[0]!.toUpperCase()}${tone.slice(1)}`));
    }
  });

  it(c.tagRadio, async () => {
    const user = userEvent.setup();
    const Chip = () => {
      const [on, setOn] = useState(false);
      return (
        <div role="radiogroup" aria-label="Team">
          <Tag variant="soft" selectionMode="radio" selected={on} onSelectedChange={setOn}>Design</Tag>
        </div>
      );
    };
    render(<Chip />);
    const radio = screen.getByRole('radio', { name: 'Design' });
    expect(radio).toHaveAttribute('aria-checked', 'false');
    expect(radio).not.toHaveAttribute('aria-pressed');
    await user.click(radio);
    expect(radio).toHaveAttribute('aria-checked', 'true');
    radio.focus();
    await user.keyboard(' ');
    expect(radio).toHaveAttribute('aria-checked', 'false');
  });

  it(c.tagMenuItemRadio, () => {
    render(
      <div role="menu" aria-label="Status">
        <Tag variant="soft" selectionMode="menuitemradio" selected>Open</Tag>
      </div>,
    );
    expect(screen.getByRole('menuitemradio', { name: 'Open' })).toHaveAttribute('aria-checked', 'true');
  });

  it(c.reactionRoll, () => {
    const { rerender } = render(<ReactionPill asset={emojiRedHeart} label="red heart" count={9} rollCount />);
    const pill = screen.getByRole('button');
    expect(pill).toHaveAccessibleName(/9 reacted with red heart/);
    expect(pill.querySelector('[aria-hidden="true"] > span > span')).not.toBeNull();
    rerender(<ReactionPill asset={emojiRedHeart} label="red heart" count={10} rollCount />);
    expect(screen.getByRole('button')).toHaveAccessibleName(/10 reacted with red heart/);
    rerender(<ReactionPill asset={emojiRedHeart} label="red heart" count={11} rollCount />);
  });

  it(c.reactionMotion, () => {
    const onLeft = vi.fn();
    const { rerender } = render(<ReactionPill asset={emojiRedHeart} label="red heart" count={1} enter />);
    expect(screen.getByRole('button')).toHaveClass(cls(pillStyles, 'enter'));
    rerender(<ReactionPill asset={emojiRedHeart} label="red heart" count={1} leaving onLeft={onLeft} />);
    expect(screen.getByRole('button')).toHaveClass(cls(pillStyles, 'leave'));
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it(c.reactionFaces, async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(
      <ReactionPill
        asset={emojiRedHeart}
        faces={[emojiRedHeart, emojiSlightlySmiling]}
        label="reactions"
        count={12}
        pressed
        aria-label="12 reactions"
        onClick={onClick}
      />,
    );
    const pill = screen.getByRole('button', { name: '12 reactions' });
    expect(pill).toHaveAttribute('aria-expanded', 'false');
    expect(pill).not.toHaveAttribute('aria-pressed');
    expect(pill).toHaveClass(cls(pillStyles, 'stacked'), cls(pillStyles, 'mine'));
    expect(container.querySelectorAll(`.${cls(pillStyles, 'faces')} > i`)).toHaveLength(2);
    await user.click(pill);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.dotRender, () => {
    render(<DotPicker aria-label="Slides" labels={['One', 'Two', 'Three']} value={1} onPick={() => {}} />);
    const group = screen.getByRole('group', { name: 'Slides' });
    expect(group).toHaveClass(cls(dotStyles, 'root'));
    const dots = within(group).getAllByRole('button');
    expect(dots.map((d) => d.getAttribute('aria-label'))).toEqual(['One', 'Two', 'Three']);
    expect(dots.map((d) => d.getAttribute('aria-current'))).toEqual(['false', 'true', 'false']);
  });

  it(c.dotSpan, () => {
    render(<DotPicker aria-label="Slides" labels={['One', 'Two', 'Three', 'Four']} value={1} span={2} onPick={() => {}} />);
    expect(screen.getAllByRole('button').map((d) => d.getAttribute('aria-current'))).toEqual(['false', 'true', 'true', 'false']);
  });

  it(c.dotReadOnly, () => {
    render(<DotPicker aria-label="Step 2 of 3" readOnly shape="pill" labels={['', '', '']} value={1} />);
    const img = screen.getByRole('img', { name: 'Step 2 of 3' });
    expect(img).toHaveClass(cls(dotStyles, 'pill'), cls(dotStyles, 'readOnly'));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(Array.from(img.children).map((d) => d.hasAttribute('data-current'))).toEqual([false, true, false]);
  });

  it(c.dotPick, async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<DotPicker aria-label="Slides" labels={['One', 'Two', 'Three']} value={0} onPick={onPick} />);
    await user.click(screen.getByRole('button', { name: 'Three' }));
    expect(onPick).toHaveBeenLastCalledWith(2);
    screen.getByRole('button', { name: 'Two' }).focus();
    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenLastCalledWith(1);
  });

  it(c.dotKeys, async () => {
    const user = userEvent.setup();
    render(<DotPicker aria-label="Slides" labels={['One', 'Two', 'Three']} value={0} onPick={() => {}} />);
    screen.getByRole('button', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Three' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'One' })).toHaveFocus();
    // vertical: up and down
    render(<DotPicker aria-label="Vertical" orientation="vertical" labels={['A', 'B']} value={0} onPick={() => {}} />);
    screen.getByRole('button', { name: 'A' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'B' })).toHaveFocus();
  });

  it(c.dotBar, () => {
    render(<DotPicker aria-label="Reel" shape="bar" labels={['One', 'Two', 'Three']} value={1} seen={[0]} progress={0.4} onPick={() => {}} />);
    const [one, two, three] = screen.getAllByRole('button');
    expect(one).toHaveClass(cls(dotStyles, 'seen'));
    expect(two).toHaveClass(cls(dotStyles, 'progress'));
    expect(two!.style.getPropertyValue('--dp-progress')).toBe('0.4');
    expect(three).not.toHaveClass(cls(dotStyles, 'seen'));
  });

  it(c.dotStretch, () => {
    const { rerender } = render(<DotPicker aria-label="Photos" shape="bar" stretch labels={['One', 'Two']} value={0} onPick={() => {}} />);
    expect(screen.getByRole('group', { name: 'Photos' })).toHaveClass(cls(dotStyles, 'stretch'));
    rerender(<DotPicker aria-label="Photos" stretch labels={['One', 'Two']} value={0} onPick={() => {}} />);
    expect(screen.getByRole('group', { name: 'Photos' })).not.toHaveClass(cls(dotStyles, 'stretch'));
  });

  it(c.stepBullet, () => {
    const { rerender } = render(<StepBullet number={2} aria-label="2 of 4: Profile" />);
    expect(screen.getByRole('button')).toHaveTextContent('2');
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-current');
    rerender(<StepBullet number={2} state="current" aria-label="2 of 4: Profile" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button')).toHaveClass(cls(bulletStyles, 'current'));
    rerender(<StepBullet number={2} state="done" aria-label="Profile, completed (step 2 of 4)" />);
    expect(screen.getByRole('button')).toHaveClass(cls(bulletStyles, 'done'));
    expect(screen.getByRole('button').querySelector('svg')).not.toBeNull();
  });

  it(c.stepParts, () => {
    const { container, rerender } = render(<StepBullet number={3} state="error" size="sm" aria-label="3: Pay" />);
    const bullet = screen.getByRole('button');
    expect(bullet).toHaveClass(cls(bulletStyles, 'error'));
    expect(bullet).toHaveClass(cls(bulletStyles, 'sm'));
    expect(bullet.querySelectorAll('svg').length).toBe(2);
    rerender(<StepBullet number={3} icon={iconUser} aria-label="3: Pay" />);
    expect(screen.getByRole('button').querySelectorAll('svg').length).toBe(3);
    expect(screen.getByRole('button')).not.toHaveTextContent('3');
    rerender(<StepBullet as="span" number={3} state="current" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.firstElementChild!.tagName).toBe('SPAN');
    expect(container.firstElementChild).toHaveAttribute('aria-current', 'step');
  });

  it(c.stepClick, async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<StepBullet number={1} aria-label="Step 1" onClick={onClick} />);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<StepBullet number={1} aria-label="Step 1" onClick={onClick} disabled />);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <SegmentedControl aria-label="Status" size="36" rollCount items={[{ value: 'a', label: 'Open', dot: 'success', count: 3 }, { value: 'b', label: 'Closed' }]} />
        <HorizontalTabMenu aria-label="Sections" appearance="pill" items={[{ label: 'One', dot: true }, 'Two']} />
        <Tag variant="soft" tone="success">Approved</Tag>
        <ReactionPill asset={emojiRedHeart} label="red heart" count={3} rollCount />
        <DotPicker aria-label="Slides" labels={['One', 'Two']} value={0} onPick={() => {}} />
        <StepBullet number={1} aria-label="Step 1" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
