import { render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import DropdownMenuItem from '../components/DropdownMenuItem/DropdownMenuItem.vue';
import dropdownStyles from '@orvain/styles/components/DropdownMenuItem/DropdownMenuItem.module.css';
import { websiteBlocksGroup2 as c } from '../../../../tests/cases/WebsiteBlocksGroup2';
import { cls } from './utils';

describe(c.name, () => {
  it(c.dropdownChecked, async () => {
    const { container, rerender } = render(DropdownMenuItem, { props: { label: 'Auto', showCheckbox: true, checked: true } });
    expect(screen.getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'true');
    const box = container.querySelector(`.${cls(dropdownStyles, 'checkboxChecked')}`);
    expect(box).not.toBeNull();
    expect(box!.querySelector('svg')).not.toBeNull();
    await rerender({ label: 'Auto', showCheckbox: true, checked: false });
    expect(container.querySelector(`.${cls(dropdownStyles, 'checkboxChecked')}`)).toBeNull();
  });

});
