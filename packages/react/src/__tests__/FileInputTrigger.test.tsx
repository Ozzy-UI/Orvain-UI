import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FileInputTrigger, type FileInputTriggerHandle } from '../components/FileInputTrigger';
import { FlatButton } from '../components/FlatButton';
import { fileInputTrigger as c } from '../../../../tests/cases/FileInputTrigger';
import { axe } from './utils';

const png = new File(['x'], 'photo.png', { type: 'image/png' });
const pdf = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
const input = (root: HTMLElement) => root.querySelector('input[type="file"]') as HTMLInputElement;

describe(c.name, () => {
  it(c.hidden, () => {
    const { container } = render(
      <FileInputTrigger>{({ open }) => <FlatButton label="Upload" onClick={open} />}</FileInputTrigger>,
    );
    expect(screen.getByRole('button', { name: 'Upload' })).toBeInTheDocument();
    expect(input(container)).toHaveAttribute('tabindex', '-1');
    expect(input(container)).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByLabelText(/./, { selector: 'input[type="file"]' })).toBeNull();
  });

  it(c.attrs, () => {
    const { container } = render(
      <FileInputTrigger accept="image/*" multiple name="photos" disabled>
        {() => null}
      </FileInputTrigger>,
    );
    const el = input(container);
    expect(el).toHaveAttribute('accept', 'image/*');
    expect(el).toHaveAttribute('name', 'photos');
    expect(el.multiple).toBe(true);
    expect(el).toBeDisabled();
  });

  it(c.open, () => {
    const onFiles = vi.fn();
    const ref = createRef<FileInputTriggerHandle>();
    const { container } = render(
      <FileInputTrigger ref={ref} onFiles={onFiles}>
        {({ open }) => <FlatButton label="Upload" onClick={open} />}
      </FileInputTrigger>,
    );
    const click = vi.spyOn(input(container), 'click');
    fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(click).toHaveBeenCalledTimes(1);
    ref.current?.open();
    expect(click).toHaveBeenCalledTimes(2);
    fireEvent.change(input(container), { target: { files: [png] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
  });

  it(c.keyboard, async () => {
    const { container } = render(
      <FileInputTrigger>{({ open }) => <FlatButton label="Upload" onClick={open} />}</FileInputTrigger>,
    );
    const click = vi.spyOn(input(container), 'click');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(click).toHaveBeenCalledTimes(2);
  });

  it(c.disabled, () => {
    const onFiles = vi.fn();
    const { container } = render(
      <FileInputTrigger disabled onFiles={onFiles}>
        {({ open, dropProps }) => (
          <div data-testid="zone" {...dropProps}>
            <FlatButton label="Upload" onClick={open} />
          </div>
        )}
      </FileInputTrigger>,
    );
    const click = vi.spyOn(input(container), 'click');
    fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(click).not.toHaveBeenCalled();
    fireEvent.drop(screen.getByTestId('zone'), { dataTransfer: { files: [png] } });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it(c.drop, () => {
    const onFiles = vi.fn();
    const { rerender } = render(
      <FileInputTrigger accept="image/*" onFiles={onFiles}>
        {({ dropProps }) => <div data-testid="zone" {...dropProps} />}
      </FileInputTrigger>,
    );
    const zone = screen.getByTestId('zone');
    const over = createEvent.dragOver(zone, { dataTransfer: { files: [], dropEffect: 'none' } });
    fireEvent(zone, over);
    expect(over.defaultPrevented).toBe(true);
    fireEvent.drop(zone, { dataTransfer: { files: [pdf, png, png] } });
    expect(onFiles).toHaveBeenLastCalledWith([png]);
    fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
    rerender(
      <FileInputTrigger accept="image/*" multiple onFiles={onFiles}>
        {({ dropProps }) => <div data-testid="zone" {...dropProps} />}
      </FileInputTrigger>,
    );
    fireEvent.drop(screen.getByTestId('zone'), { dataTransfer: { files: [png, pdf, png] } });
    expect(onFiles).toHaveBeenLastCalledWith([png, png]);
  });

  it(c.axe, async () => {
    const { container } = render(
      <FileInputTrigger accept=".pdf">{({ open }) => <FlatButton label="Upload" onClick={open} />}</FileInputTrigger>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
