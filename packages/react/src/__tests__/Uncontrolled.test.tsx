import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CheckboxWithLabel } from '../components/CheckboxWithLabel';
import { Dropdown } from '../components/Dropdown';
import { uncontrolled as c } from '../../../../tests/cases/Uncontrolled';

describe(c.name, () => {
  it(c.checkboxLabel, () => {
    render(<CheckboxWithLabel label="Accept" defaultChecked />);
    expect(screen.getByRole('checkbox', { name: 'Accept' })).toBeChecked();
  });

  it(c.dropdown, async () => {
    render(<Dropdown label="Fruit" />);
    const trigger = screen.getByRole('button', { name: /Fruit/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

});
