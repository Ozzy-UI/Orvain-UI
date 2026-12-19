import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactFormBlock } from '../components/blocks/forms/ContactFormBlock';
import { contactFormBlock as c } from '../../../../tests/cases/ContactFormBlock';

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());
const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
const field = (name: RegExp) => screen.getByRole('textbox', { name });

describe(c.name, () => {
  it(c.quiet, async () => {
    const u = user();
    render(<ContactFormBlock sendMs={100} />);
    await u.click(field(/first name/i));
    await u.tab();
    expect(screen.queryByText(/enter your first name/i)).toBeNull();
  });

  it(c.blurTyped, async () => {
    const u = user();
    render(<ContactFormBlock sendMs={100} />);
    await u.type(field(/email address/i), 'jane@');
    await u.tab();
    expect(screen.getByText(/enter an email address like name@company.com/i)).toBeTruthy();
  });

  it(c.summary, async () => {
    const u = user();
    render(<ContactFormBlock sendMs={100} />);
    await u.type(field(/first name/i), 'Jane');
    await u.click(screen.getByRole('button', { name: /send message/i }));
    const alert = screen.getByRole('alert');
    expect(within(alert).getByText(/2 fields need a look/i)).toBeTruthy();
    expect(within(alert).getAllByRole('button')).toHaveLength(2);
    expect((field(/first name/i) as HTMLInputElement).value).toBe('Jane');
  });

  it(c.fixTicks, async () => {
    const u = user();
    render(<ContactFormBlock sendMs={100} />);
    await u.click(screen.getByRole('button', { name: /send message/i }));
    await u.type(field(/first name/i), 'Jane');
    await u.type(field(/last name/i), 'Doe');
    await u.type(field(/email address/i), 'jane@company.com');
    expect(screen.getByRole('alert').textContent).toMatch(/all fields fixed/i);
    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it(c.sendFlow, async () => {
    const u = user();
    const onSend = vi.fn();
    render(<ContactFormBlock sendMs={200} onSend={onSend} />);
    await u.type(field(/first name/i), 'Jane');
    await u.type(field(/last name/i), 'Doe');
    await u.type(field(/email address/i), 'jane@company.com');
    await u.click(screen.getByRole('button', { name: /send message/i }));
    expect(screen.getByRole('button', { name: /send/i }).getAttribute('aria-busy')).toBe('true');
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ first: 'Jane', email: 'jane@company.com' }));
    expect(screen.getByRole('heading', { name: /message sent, jane/i })).toBeTruthy();
    expect(screen.getByText('Received')).toBeTruthy();
  });

  it(c.another, async () => {
    const u = user();
    render(<ContactFormBlock sendMs={100} initialValues={{ first: 'Jane', last: 'Doe', email: 'jane@company.com' }} />);
    await u.click(screen.getByRole('button', { name: /send message/i }));
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    await u.click(screen.getByRole('button', { name: /send another message/i }));
    expect((field(/first name/i) as HTMLInputElement).value).toBe('');
    fireEvent.blur(field(/first name/i));
  });
});
