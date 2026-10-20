import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import OtpInput from '../components/OtpInput/OtpInput.vue';
import { otpInput as c } from '../../../../tests/cases/OtpInput';
import { axe } from './utils';

const cells = () => screen.getAllByRole('textbox');

describe(c.name, () => {
  it(c.role, () => {
    render(OtpInput, { props: { length: 4 }, attrs: { 'aria-label': 'Verification code' } });
    expect(screen.getByRole('group', { name: 'Verification code' })).toBeInTheDocument();
    expect(cells()).toHaveLength(4);
    expect(screen.getByRole('textbox', { name: 'Character 1 of 4' })).toHaveAttribute('autocomplete', 'one-time-code');
    expect(screen.getByRole('textbox', { name: 'Character 4 of 4' })).toBeInTheDocument();
  });

  it(c.typing, async () => {
    const { emitted } = render(OtpInput, { props: { length: 4 } });
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('12');
    expect(cells()[0]).toHaveValue('1');
    expect(cells()[1]).toHaveValue('2');
    expect(cells()[2]).toHaveFocus();
    expect(emitted('update:modelValue')!.at(-1)).toEqual(['12']);
    await userEvent.keyboard('34');
    expect(emitted('complete')).toEqual([['1234']]);
  });

  it(c.numeric, async () => {
    const { unmount } = render(OtpInput, { props: { length: 2 } });
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('a');
    expect(cells()[0]).toHaveValue('');
    unmount();
    render(OtpInput, { props: { length: 2, mode: 'alphanumeric' } });
    await userEvent.click(cells()[0]!);
    await userEvent.keyboard('a');
    expect(cells()[0]).toHaveValue('A');
  });

  it(c.backspace, async () => {
    const { emitted } = render(OtpInput, { props: { length: 4, modelValue: '12' } });
    cells()[2]!.focus();
    await userEvent.keyboard('{Backspace}');
    expect(cells()[1]).toHaveValue('');
    expect(cells()[1]).toHaveFocus();
    expect(emitted('update:modelValue')!.at(-1)).toEqual(['1']);
    await userEvent.keyboard('{Backspace}');
    expect(cells()[0]).toHaveValue('');
    expect(cells()[0]).toHaveFocus();
  });

  it(c.arrows, async () => {
    render(OtpInput, { props: { length: 4, modelValue: '1234' } });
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

  it(c.paste, async () => {
    const { emitted } = render(OtpInput, { props: { length: 4 } });
    await fireEvent.paste(cells()[0]!, { clipboardData: { getData: () => '98-76' } });
    expect(cells().map((el) => (el as HTMLInputElement).value)).toEqual(['9', '8', '7', '6']);
    expect(emitted('complete')).toEqual([['9876']]);
  });

  it(c.defaultValue, () => {
    render(OtpInput, { props: { length: 3, modelValue: '42' } });
    expect(cells().map((el) => (el as HTMLInputElement).value)).toEqual(['4', '2', '']);
  });

  it(c.error, () => {
    render(OtpInput, { props: { length: 2, error: true, errorMessage: 'Wrong code' } });
    cells().forEach((el) => expect(el).toHaveAttribute('aria-invalid', 'true'));
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Wrong code');
    expect(cells()[0]).toHaveAccessibleDescription('Wrong code');
  });

  it(c.disabled, () => {
    render(OtpInput, { props: { length: 3, disabled: true } });
    cells().forEach((el) => expect(el).toBeDisabled());
  });

  it(c.readOnly, async () => {
    const { emitted } = render(OtpInput, { props: { length: 2, modelValue: '12', readOnly: true } });
    cells()[1]!.focus();
    await userEvent.keyboard('{Backspace}');
    expect(cells()[1]).toHaveValue('2');
    expect(emitted('update:modelValue')).toBeUndefined();
  });

  it(c.axe, async () => {
    const { container } = render(OtpInput, { props: { length: 4 } });
    expect(await axe(container)).toHaveNoViolations();
  });
});
