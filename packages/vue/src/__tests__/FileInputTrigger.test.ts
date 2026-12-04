import { createEvent, fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import FileInputTrigger from '../components/FileInputTrigger/FileInputTrigger.vue';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import { fileInputTrigger as c } from '../../../../tests/cases/FileInputTrigger';
import { axe } from './utils';

const png = new File(['x'], 'photo.png', { type: 'image/png' });
const pdf = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
const input = (root: Element) => root.querySelector('input[type="file"]') as HTMLInputElement;

const buttonSlot = ({ open }: { open: () => void }) => h(FlatButton, { label: 'Upload', onClick: open });
// `v-on="dropProps"` in a template; h() takes the same handlers as onDragover / onDrop
const zoneSlot = ({ open, dropProps }: { open: () => void; dropProps: Record<string, unknown> }) =>
  h('div', { 'data-testid': 'zone', onDragover: dropProps.dragover, onDrop: dropProps.drop }, [h(FlatButton, { label: 'Upload', onClick: open })]);

describe(c.name, () => {
  it(c.hidden, () => {
    const { container } = render(FileInputTrigger, { slots: { default: buttonSlot as never } });
    expect(screen.getByRole('button', { name: 'Upload' })).toBeInTheDocument();
    expect(input(container)).toHaveAttribute('tabindex', '-1');
    expect(input(container)).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.attrs, () => {
    const { container } = render(FileInputTrigger, { props: { accept: 'image/*', multiple: true, name: 'photos', disabled: true } });
    const el = input(container);
    expect(el).toHaveAttribute('accept', 'image/*');
    expect(el).toHaveAttribute('name', 'photos');
    expect(el.multiple).toBe(true);
    expect(el).toBeDisabled();
  });

  it(c.open, async () => {
    const trigger = ref<{ open: () => void } | null>(null);
    const onFiles = vi.fn();
    const { container } = render(
      defineComponent(() => () => h(FileInputTrigger, { ref: trigger, onFiles }, { default: buttonSlot as never })),
    );
    const click = vi.spyOn(input(container), 'click');
    await fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(click).toHaveBeenCalledTimes(1);
    trigger.value?.open();
    expect(click).toHaveBeenCalledTimes(2);
    await fireEvent.change(input(container), { target: { files: [png] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
  });

  it(c.keyboard, async () => {
    const { container } = render(FileInputTrigger, { slots: { default: buttonSlot as never } });
    const click = vi.spyOn(input(container), 'click');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(click).toHaveBeenCalledTimes(2);
  });

  it(c.disabled, async () => {
    const onFiles = vi.fn();
    const { container } = render(FileInputTrigger, { props: { disabled: true, onFiles }, slots: { default: zoneSlot as never } });
    const click = vi.spyOn(input(container), 'click');
    await fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(click).not.toHaveBeenCalled();
    await fireEvent.drop(screen.getByTestId('zone'), { dataTransfer: { files: [png] } });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it(c.drop, async () => {
    const onFiles = vi.fn();
    const { rerender } = render(FileInputTrigger, { props: { accept: 'image/*', onFiles }, slots: { default: zoneSlot as never } });
    const zone = screen.getByTestId('zone');
    const over = createEvent.dragOver(zone, { dataTransfer: { files: [], dropEffect: 'none' } });
    await fireEvent(zone, over);
    expect(over.defaultPrevented).toBe(true);
    await fireEvent.drop(zone, { dataTransfer: { files: [pdf, png, png] } });
    expect(onFiles).toHaveBeenLastCalledWith([png]);
    await fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
    await rerender({ multiple: true });
    await fireEvent.drop(screen.getByTestId('zone'), { dataTransfer: { files: [png, pdf, png] } });
    expect(onFiles).toHaveBeenLastCalledWith([png, png]);
  });

  it(c.axe, async () => {
    const { container } = render(FileInputTrigger, { props: { accept: '.pdf' }, slots: { default: buttonSlot as never } });
    expect((await axe(container)).violations).toEqual([]);
  });
});
