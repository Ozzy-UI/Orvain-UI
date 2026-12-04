import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageComposer } from '../components/MessageComposer';
import styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';
import { textArea2 as c } from '../../../../tests/cases/MessageComposer';
import { cls } from './utils';

describe(c.name, () => {
  it(c.submitOnEnter, async () => {
    const onSubmit = vi.fn();
    render(<MessageComposer aria-label="Message" submitOnEnter={false} onSubmit={onSubmit} />);
    const box = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(box, 'one{Enter}two');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box).toHaveValue('one\ntwo');
  });

  it(c.mentionsShared, () => {
    const { container } = render(<MessageComposer aria-label="Message" mentions={['Ann']} defaultValue="Hi @Ann" />);
    const mention = container.querySelector(`.${cls(styles, 'mention')}`)!;
    expect(mention).toHaveTextContent('@Ann');
    expect(mention.parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(mention.parentElement).toHaveClass(cls(styles, 'mentionMirror'));
  });
});
