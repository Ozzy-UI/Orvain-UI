import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HorizontalTabItem } from '../components/HorizontalTabItem';
import { VerticalTabItem } from '../components/VerticalTabItem';
import { VerticalTabMenu } from '../components/VerticalTabMenu';
import { StepIndicator } from '../components/StepIndicator';
import { stepIndicator as si, tabMenuItem as tmi, tabMenuVertical as tmv } from '../../../../tests/cases/TabMenus';

const items = [{ label: 'Profile' }, { label: 'Security' }, { label: 'Billing', disabled: true }, { label: 'Team' }];

describe.each([
  ['HorizontalTabItem', HorizontalTabItem],
  ['VerticalTabItem', VerticalTabItem],
] as const)(`${tmi.name}: %s`, (_n, Item) => {
  it(tmi.tab, async () => {
    const onClick = vi.fn();
    render(
      <div role="tablist" aria-label="Sections">
        <Item label="Overview" active onClick={onClick} />
        <Item label="Activity" />
      </div>,
    );
    expect(screen.getByRole('tab', { name: /Overview/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Activity/ })).toHaveAttribute('aria-selected', 'false');
    await userEvent.click(screen.getByRole('tab', { name: /Overview/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(tmi.nav, () => {
    render(
      <>
        <Item label="Docs" href="/docs" active />
        <Item label="Blog" nav active={false} />
      </>,
    );
    expect(screen.getByRole('link', { name: /Docs/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.getByRole('button', { name: /Blog/ })).not.toHaveAttribute('aria-current');
  });

  it(tmi.disabledLink, () => {
    render(<Item label="Docs" href="/docs" disabled />);
    const link = screen.getByText('Docs').closest('a')!;
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
  });
});

describe(tmv.name, () => {
  it(tmv.role, () => {
    render(<VerticalTabMenu label="Settings" items={items} defaultValue={1} />);
    const list = screen.getByRole('tablist', { name: 'Settings' });
    expect(list).toHaveAttribute('aria-orientation', 'vertical');
    expect(within(list).getAllByRole('tab')).toHaveLength(4);
    expect(within(list).getByRole('tab', { selected: true })).toHaveAccessibleName(/Security/);
  });

  it(tmv.keyboard, async () => {
    const onValueChange = vi.fn();
    render(<VerticalTabMenu label="Settings" items={items} defaultValue={1} onValueChange={onValueChange} />);
    screen.getByRole('tab', { name: /Security/ }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: /Team/ })).toHaveFocus();
    expect(screen.getByRole('tab', { name: /Team/ })).toHaveAttribute('aria-selected', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: /Profile/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('tab', { name: /Team/ })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: /Profile/ })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: /Team/ })).toHaveFocus();
  });

  it(tmv.click, async () => {
    const onValueChange = vi.fn();
    render(<VerticalTabMenu label="Settings" items={items} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('tab', { name: /Security/ }));
    expect(onValueChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole('tab', { name: /Security/ })).toHaveAttribute('aria-selected', 'true');
  });

  it(tmv.roving, () => {
    render(<VerticalTabMenu label="Settings" items={items} defaultValue={3} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['-1', '-1', '-1', '0']);
  });

  it(tmv.panels, async () => {
    render(<VerticalTabMenu label="Settings" items={items} renderPanel={(i) => <p>Panel {i}</p>} />);
    const tab = screen.getByRole('tab', { name: /Profile/ });
    const panel = screen.getByRole('tabpanel', { name: /Profile/ });
    expect(tab).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveTextContent('Panel 0');
    await userEvent.click(screen.getByRole('tab', { name: /Team/ }));
    expect(screen.getByRole('tabpanel', { name: /Team/ })).toHaveTextContent('Panel 3');
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });

  it(tmv.nav, () => {
    render(
      <VerticalTabMenu
        as="nav"
        label="Docs"
        items={[{ label: 'Intro', href: '/intro' }, { label: 'API', href: '/api' }]}
        defaultValue={1}
      />,
    );
    const nav = screen.getByRole('navigation', { name: 'Docs' });
    expect(within(nav).getByRole('link', { name: /API/ })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: /Intro/ })).not.toHaveAttribute('aria-current');
    expect(screen.queryByRole('tablist')).toBeNull();
  });
});

describe(si.name, () => {
  const steps = [{ label: 'Cart' }, { label: 'Shipping' }, { label: 'Payment' }];

  it(si.list, () => {
    render(<StepIndicator steps={steps} activeStep={1} aria-label="Checkout" />);
    const list = screen.getByRole('list', { name: 'Checkout' });
    const lis = within(list).getAllByRole('listitem');
    expect(lis).toHaveLength(3);
    expect(lis[1]!.querySelector('[aria-current="step"]')).not.toBeNull();
    expect(lis[0]!.querySelector('[aria-current]')).toBeNull();
  });

  it(si.clickable, async () => {
    const onStepClick = vi.fn();
    render(<StepIndicator steps={steps} activeStep={1} completedSteps={[0]} errorSteps={[2]} onStepClick={onStepClick} />);
    expect(screen.getByRole('button', { name: 'Cart, step 1 of 3, completed' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Shipping, step 2 of 3' })).toHaveAttribute('aria-current', 'step');
    await userEvent.click(screen.getByRole('button', { name: 'Payment, step 3 of 3, error' }));
    expect(onStepClick).toHaveBeenCalledWith(2);
  });

  it(si.dotSummary, () => {
    render(<StepIndicator steps={steps} activeStep={2} variant="dot" aria-label="Tour" />);
    expect(screen.getByRole('group', { name: 'Tour' })).toHaveTextContent('Step 3 of 3');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it(si.roving, async () => {
    render(<StepIndicator steps={steps} activeStep={1} variant="dot" onStepClick={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    buttons[1]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[2]).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[0]).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(buttons[2]).toHaveFocus();
    expect(buttons[2]).toHaveAttribute('tabindex', '0');
  });
});
