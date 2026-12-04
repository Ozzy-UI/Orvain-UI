import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { iconCopy } from '@orvain/icons';
import { IconButton } from '../components/IconButton';
import { FlatButton } from '../components/FlatButton';
import { SavedNote } from '../components/SavedNote';
import ibStyles from '@orvain/styles/components/IconButton/IconButton.module.css';
import fbStyles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import savedStyles from '@orvain/styles/components/SavedNote/SavedNote.module.css';
import { copyAndSaved as c } from '../../../../tests/cases/CopyAndSaved';

function mockClipboard() {
  const writeText = vi.fn(() => Promise.resolve());
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

describe(c.name, () => {
  afterEach(() => vi.useRealTimers());

  it(c.iconButtonCopy, () => {
    vi.useFakeTimers();
    const writeText = mockClipboard();
    const onCopied = vi.fn();
    render(<IconButton icon={iconCopy} copy="a1b2c3" aria-label="Copy commit" onCopied={onCopied} />);
    const button = screen.getByRole('button', { name: 'Copy commit' });
    fireEvent.click(button);
    expect(writeText).toHaveBeenCalledWith('a1b2c3');
    expect(onCopied).toHaveBeenCalledWith('a1b2c3');
    expect(button.classList.contains(ibStyles.done as string)).toBe(true);
    expect(screen.getByRole('status').textContent).toBe('Copied');
    act(() => void vi.advanceTimersByTime(1700));
    expect(button.classList.contains(ibStyles.done as string)).toBe(false);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it(c.iconButtonCopyTip, () => {
    mockClipboard();
    let n = 0;
    const { container } = render(<IconButton icon={iconCopy} copy={() => `v${++n}`} copyTip copyAnnounce={false} copiedLabel={(v) => `${v} copied`} aria-label="Copy" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(container.querySelector(`.${ibStyles.copyTip}`)?.textContent).toBe('v1 copied');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it(c.flatButtonCopy, () => {
    vi.useFakeTimers();
    mockClipboard();
    const onClick = vi.fn();
    render(
      <FlatButton variant="soft" size="xs" rightIcon={false} copy="https://orvain.dev" doneLabel="Copied" onClick={onClick}>
        Copy link
      </FlatButton>,
    );
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
    expect(button.classList.contains(fbStyles.done as string)).toBe(true);
    expect(screen.getByText('Copied')).not.toHaveAttribute('aria-hidden');
    act(() => void vi.advanceTimersByTime(1700));
    expect(screen.getByText('Copied')).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.flatButtonCopyRight, () => {
    mockClipboard();
    const { container } = render(
      <FlatButton variant="tertiary" size="2xs" leftIcon={false} swapRightIcon={<i data-glyph="copy" />} copy="1Z999" aria-label="Copy tracking number">
        1Z999
      </FlatButton>,
    );
    expect(container.querySelector('[data-glyph="copy"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Copy tracking number' }));
    expect(container.querySelector('[data-glyph="copy"]')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('Copied');
  });

  it(c.savedNoteSaving, () => {
    const { container, rerender } = render(<SavedNote saving label="Saved" savingLabel="Saving…" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(savedStyles.saving as string)).toBe(true);
    expect(root.querySelector(`.${savedStyles.mark}`)).not.toBeNull();
    expect(root.textContent).toBe('Saving…');
    rerender(<SavedNote label="Saved" savingLabel="Saving…" />);
    expect(container.querySelector(`.${savedStyles.mark}`)).toBeNull();
    expect(container.textContent).toBe('Saved');
  });

  it(c.savedNoteDot, () => {
    const onUndo = vi.fn();
    const { container } = render(<SavedNote variant="dot" live label="Saved" action={<button onClick={onUndo}>Undo</button>} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(savedStyles.dot as string)).toBe(true);
    expect(root.querySelector(`.${savedStyles.mark}`)).not.toBeNull();
    expect(root.querySelector('[aria-live="polite"]')?.textContent).toBe('Saved');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
  });
});
