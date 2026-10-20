import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from '../components/OtpInput';
import { otpInput as c } from '../../../../tests/cases/OtpInput';
import { axe } from './utils';

const cells = () => screen.getAllByRole('textbox');

describe(c.name, () => {
  it(c.role, () => {
    render(<OtpInput length={4} aria-label="Verification code" />);
    expect(screen.getByRole('group', { name: 'Verification code' })).toBeInTheDocument();
    expect(cells()).toHaveLength(4);
    expect(screen.getByRole('textbox', { name: 'Character 1 of 4' })).toHaveAttribute('autocomplete', 'one-time-code');
    expect(screen.getByRole('textbox', { name: 'Character 4 of 4' })).toBeInTheDocument();
  });

  it(c.typing, async () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(<OtpInput length={4} onValueChange={onChange} onComplete={onComplete} />);
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('12');
    expect(cells()[0]).toHaveValue('1');
    expect(cells()[1]).toHaveValue('2');
    expect(cells()[2]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('12');
    await userEvent.keyboard('34');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it(c.numeric, async () => {
    const { unmount } = render(<OtpInput length={2} />);
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('a');
    expect(cells()[0]).toHaveValue('');
    unmount();
    render(<OtpInput length={2} mode="alphanumeric" />);
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('a');
    expect(cells()[0]).toHaveValue('A');
  });

  it(c.backspace, async () => {
    const onChange = vi.fn();
    render(<OtpInput length={4} defaultValue="12" onValueChange={onChange} />);
    cells()[2]!.focus();
    await userEvent.keyboard('{Backspace}');
    expect(cells()[1]).toHaveValue('');
    expect(cells()[1]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('1');
    await userEvent.keyboard('{Backspace}');
    expect(cells()[0]).toHaveValue('');
    expect(cells()[0]).toHaveFocus();
  });

  it(c.arrows, async () => {
    render(<OtpInput length={4} defaultValue="1234" />);
    cells()[1]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(cells()[2]).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(cells()[0]).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(cells()[3]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(cells()[0]).toHaveFocus();
  });

  it(c.paste, () => {
    const onComplete = vi.fn();
    render(<OtpInput length={4} onComplete={onComplete} />);
    fireEvent.paste(cells()[0]!, { clipboardData: { getData: () => '98-76' } });
    expect(cells().map((el) => (el as HTMLInputElement).value)).toEqual(['9', '8', '7', '6']);
    expect(onComplete).toHaveBeenCalledWith('9876');
  });

  it(c.defaultValue, () => {
    render(<OtpInput length={3} defaultValue="42" />);
    expect(cells().map((el) => (el as HTMLInputElement).value)).toEqual(['4', '2', '']);
  });

  it(c.error, () => {
    render(<OtpInput length={2} error errorMessage="Wrong code" />);
    cells().forEach((el) => expect(el).toHaveAttribute('aria-invalid', 'true'));
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Wrong code');
    expect(cells()[0]).toHaveAccessibleDescription('Wrong code');
  });

  it(c.disabled, () => {
    render(<OtpInput length={3} disabled />);
    cells().forEach((el) => expect(el).toBeDisabled());
  });

  it(c.readOnly, async () => {
    const onChange = vi.fn();
    render(<OtpInput length={2} defaultValue="12" readOnly onValueChange={onChange} />);
    cells()[1]!.focus();
    await userEvent.keyboard('{Backspace}');
    expect(cells()[1]).toHaveValue('2');
    expect(onChange).not.toHaveBeenCalled();
  });

  it(c.axe, async () => {
    const { container } = render(<OtpInput length={4} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
