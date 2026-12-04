import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import CheckboxWithLabel from '../components/CheckboxWithLabel/CheckboxWithLabel.vue';
import Dropdown from '../components/Dropdown/Dropdown.vue';
import { uncontrolled as c } from '../../../../tests/cases/Uncontrolled';

describe(c.name, () => {
  it(c.checkboxLabel, () => {
    render(CheckboxWithLabel, { props: { label: 'Accept', defaultChecked: true } });
    expect(screen.getByRole('checkbox', { name: 'Accept' })).toBeChecked();
  });

  it(c.dropdown, async () => {
    render(Dropdown, { props: { label: 'Fruit' } });
    const trigger = screen.getByRole('button', { name: /Fruit/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

});
