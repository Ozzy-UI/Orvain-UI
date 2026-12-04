import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../components/Checkbox';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';
import { checkboxOptions as c } from '../../../../tests/cases/CheckboxOptions';
import { axe } from './utils';

describe(c.name, () => {
  it(c.size18, () => {
    render(<Checkbox size={18} brand aria-label="Pick" />);
    const root = screen.getByRole('checkbox').parentElement!;
    expect(root).toHaveAttribute('data-size', '18');
    expect(root.querySelector(`.${styles.glyph18}`)).not.toBeNull();
    expect(root.querySelector(`.${styles.iconCheck}`)).toBeNull();
  });

  it(c.decorative, () => {
    const { container } = render(<Checkbox decorative size={18} brand checked disabled readOnly />);
    expect(container.querySelector('input')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveAttribute('data-decorative', 'true');
    expect(root).toHaveAttribute('data-checked', 'true');
    expect(root).toHaveAttribute('data-disabled', 'true');
    expect(root).toHaveAttribute('data-readonly', 'true');
    expect(root).not.toHaveAttribute('tabindex');
  });

  it(c.decorativeMixed, () => {
    const { container } = render(<Checkbox decorative checked indeterminate />);
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('data-indeterminate', 'true');
    expect(root).not.toHaveAttribute('data-checked');
  });

  it(c.decorative16, () => {
    render(
      <div role="listbox" aria-label="Pick">
        <div role="option" aria-selected="true" tabIndex={-1}>
          <Checkbox decorative brand checked />
          One
        </div>
      </div>,
    );
    const root = screen.getByRole('option').firstElementChild!;
    expect(root).toHaveAttribute('data-decorative', 'true');
    expect(root).not.toHaveAttribute('data-size');
    expect(root).toHaveAttribute('data-checked', 'true');
    expect(root.querySelector(`.${styles.iconCheck}`)).not.toBeNull();
  });

  it(c.readOnly, async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox readOnly aria-label="Locked" defaultChecked onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-readonly', 'true');
    expect(box).not.toBeDisabled();
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it(c.hitArea, () => {
    render(<Checkbox hitArea="large" size={18} aria-label="Select row" indeterminate />);
    const root = screen.getByRole('checkbox').parentElement!;
    expect(root).toHaveAttribute('data-hit-area', 'large');
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  });

  it(c.label, async () => {
    render(<Checkbox label="Email me" />);
    const box = screen.getByRole('checkbox', { name: 'Email me' });
    await userEvent.click(screen.getByText('Email me'));
    expect(box).toBeChecked();
  });

  it(c.description, () => {
    render(<Checkbox label="Digest" description="Once a week" aria-describedby="extra" />);
    const box = screen.getByRole('checkbox', { name: 'Digest' });
    const ids = box.getAttribute('aria-describedby')!.split(' ');
    expect(ids[0]).toBe('extra');
    expect(document.getElementById(ids[1]!)).toHaveTextContent('Once a week');
  });

  it(c.labelPlacement, () => {
    const { container } = render(<Checkbox label="Left" labelPlacement="start" />);
    expect(container.firstElementChild).toHaveAttribute('data-label-placement', 'start');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div role="group" aria-label="Options">
        <Checkbox size={18} aria-label="Eighteen" defaultChecked />
        <Checkbox hitArea="large" aria-label="Row" />
        <Checkbox readOnly aria-label="Locked" defaultChecked />
        <Checkbox label="Labelled" description="With a description" />
        <div role="checkbox" aria-checked="true" tabIndex={0} aria-label="Row with mark">
          <Checkbox decorative size={18} brand checked />
        </div>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
