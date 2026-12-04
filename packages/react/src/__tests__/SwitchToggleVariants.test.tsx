import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SwitchWithLabel } from '../components/SwitchWithLabel';
import { switchToggleLabel as lbl } from '../../../../tests/cases/SwitchToggleVariants';
import { axe } from './utils';

describe(lbl.name, () => {
  it(lbl.role, () => {
    render(<SwitchWithLabel label="Notifications" description="Email me on new comments" />);
    const sw = screen.getByRole('switch', { name: 'Notifications' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(sw).toHaveAccessibleDescription('Email me on new comments');
  });

  it(lbl.titleClick, async () => {
    const onChange = vi.fn();
    render(<SwitchWithLabel label="Notifications" onCheckedChange={onChange} />);
    await userEvent.click(screen.getByText('Notifications'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it(lbl.readOnly, async () => {
    const onChange = vi.fn();
    render(<SwitchWithLabel label="Notifications" readOnly defaultChecked onCheckedChange={onChange} />);
    const sw = screen.getByRole('switch');
    expect(sw).not.toBeDisabled();
    expect(sw).toHaveAttribute('aria-readonly', 'true');
    await userEvent.click(sw);
    await userEvent.click(screen.getByText('Notifications'));
    expect(onChange).not.toHaveBeenCalled();
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it(lbl.disabled, () => {
    render(<SwitchWithLabel label="Notifications" description="More" linkLabel="Learn more" disabled />);
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(screen.queryByText('Learn more')).toBeNull();
  });

  it(lbl.disabledRoot, () => {
    const { container, rerender } = render(<SwitchWithLabel label="Notifications" description="More" disabled />);
    expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
    rerender(<SwitchWithLabel label="Notifications" description="More" readOnly />);
    expect(container.firstElementChild).not.toHaveAttribute('aria-disabled');
  });

  it(lbl.link, async () => {
    const onLinkClick = vi.fn();
    const { unmount } = render(<SwitchWithLabel label="A" description="d" linkLabel="Docs" linkHref="/docs" />);
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    unmount();
    render(<SwitchWithLabel label="A" description="d" linkLabel="Docs" onLinkClick={onLinkClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Docs' }));
    expect(onLinkClick).toHaveBeenCalledTimes(1);
  });

  it(lbl.axe, async () => {
    const { container } = render(
      <SwitchWithLabel label="Notifications" subLabel="(Optional)" badge="New" description="d" linkLabel="Docs" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

