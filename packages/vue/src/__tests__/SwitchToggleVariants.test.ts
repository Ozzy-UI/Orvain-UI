import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Switch from '../components/Switch/Switch.vue';
import { switchToggleLabel as lbl } from '../../../../tests/cases/SwitchToggleVariants';
import { axe } from './utils';

describe(lbl.name, () => {
  it(lbl.role, () => {
    render(Switch, { props: { labelLayout: 'beside', label: 'Notifications', description: 'Email me on new comments' } });
    const sw = screen.getByRole('switch', { name: 'Notifications' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(sw).toHaveAccessibleDescription('Email me on new comments');
  });

  it(lbl.titleClick, async () => {
    const { emitted } = render(Switch, { props: { labelLayout: 'beside', label: 'Notifications' } });
    await userEvent.click(screen.getByText('Notifications'));
    expect(emitted('update:checked')).toEqual([[true]]);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it(lbl.readOnly, async () => {
    const { emitted } = render(Switch, {
      props: { label: 'Notifications', readOnly: true, defaultChecked: true },
    });
    const sw = screen.getByRole('switch');
    expect(sw).not.toBeDisabled();
    expect(sw).toHaveAttribute('aria-readonly', 'true');
    await userEvent.click(sw);
    await userEvent.click(screen.getByText('Notifications'));
    expect(emitted('update:checked')).toBeUndefined();
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it(lbl.disabled, () => {
    render(Switch, {
      props: { label: 'Notifications', description: 'More', linkLabel: 'Learn more', disabled: true },
    });
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(screen.queryByText('Learn more')).toBeNull();
  });

  it(lbl.disabledRoot, async () => {
    const { container, rerender } = render(Switch, {
      props: { label: 'Notifications', description: 'More', disabled: true },
    });
    expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
    await rerender({ disabled: false, readOnly: true });
    expect(container.firstElementChild).not.toHaveAttribute('aria-disabled');
  });

  it(lbl.link, async () => {
    const { unmount } = render(Switch, {
      props: { label: 'A', description: 'd', linkLabel: 'Docs', linkHref: '/docs' },
    });
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    unmount();
    const { emitted } = render(Switch, { props: { labelLayout: 'beside', label: 'A', description: 'd', linkLabel: 'Docs' } });
    await userEvent.click(screen.getByRole('button', { name: 'Docs' }));
    expect(emitted('linkClick')).toHaveLength(1);
  });

  it(lbl.axe, async () => {
    const { container } = render(Switch, {
      props: { label: 'Notifications', subLabel: '(Optional)', badge: 'New', description: 'd', linkLabel: 'Docs' },
    });
    expect(await axe(container)).toHaveNoViolations();
  });
});

