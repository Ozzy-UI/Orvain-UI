import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropdownMenuItem } from '../components/DropdownMenuItem';
import { dropdownItem as d } from '../../../../tests/cases/FormsGH';
import { axe } from './utils';

describe(d.name, () => {
  it(d.noInfo, () => {
    const { container } = render(<DropdownMenuItem label="Profile" />);
    expect(container.firstElementChild!.tagName).toBe('BUTTON');
    expect(screen.getByRole('menuitemcheckbox', { name: /Profile/ })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem')).toBeNull();
  });

  it(d.info, () => {
    const { container } = render(<DropdownMenuItem label="Profile" type="iconContainer" disabled showInfo />);
    expect(container.firstElementChild).toHaveAttribute('role', 'none');
    expect(screen.getByRole('menuitemcheckbox')).toBeDisabled();
    const info = screen.getByRole('menuitem', { name: 'More information: Profile' });
    expect(info).toBeEnabled();
    info.focus();
    expect(info).toHaveFocus();
  });

  it(d.infoCallback, async () => {
    const onInfo = vi.fn();
    const onClick = vi.fn();
    render(<DropdownMenuItem label="Profile" type="avatar" showInfo onInfo={onInfo} onClick={onClick} />);
    await userEvent.click(screen.getByRole('menuitem', { name: 'More information: Profile' }));
    expect(onInfo).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(d.axe, async () => {
    const { container } = render(
      <div role="menu" aria-label="Accounts">
        <DropdownMenuItem label="Profile" type="iconContainer" disabled showInfo />
        <DropdownMenuItem label="Billing" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
