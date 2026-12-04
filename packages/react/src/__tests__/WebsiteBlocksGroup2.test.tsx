import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DropdownMenuItem } from '../components/DropdownMenuItem';
import dropdownStyles from '@orvain/styles/components/DropdownMenuItem/DropdownMenuItem.module.css';
import { websiteBlocksGroup2 as c } from '../../../../tests/cases/WebsiteBlocksGroup2';
import { cls } from './utils';

describe(c.name, () => {
  it(c.dropdownChecked, () => {
    const { container, rerender } = render(<DropdownMenuItem label="Auto" showCheckbox checked />);
    expect(screen.getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'true');
    const box = container.querySelector(`.${cls(dropdownStyles, 'checkboxChecked')}`);
    expect(box).not.toBeNull();
    expect(box!.querySelector('svg')).not.toBeNull();
    rerender(<DropdownMenuItem label="Auto" showCheckbox checked={false} />);
    expect(container.querySelector(`.${cls(dropdownStyles, 'checkboxChecked')}`)).toBeNull();
  });

});
