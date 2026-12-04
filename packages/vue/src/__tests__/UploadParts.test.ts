import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { h } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FileDropZone from '../components/FileDropZone/FileDropZone.vue';
import FileTypeIcon from '../components/FileTypeIcon/FileTypeIcon.vue';
import { fileDropZone as fdz, fileTypeIcon as fti } from '../../../../tests/cases/UploadParts';

const pdf = new File(['a'], 'a.pdf', { type: 'application/pdf' });
const png = new File(['b'], 'b.png', { type: 'image/png' });
const fileInput = (container: Element) => container.querySelector<HTMLInputElement>('input[type="file"]')!;

afterEach(() => vi.restoreAllMocks());

describe(fdz.name, () => {
  it(fdz.input, async () => {
    const { container, emitted } = render(FileDropZone, {
      props: { multiple: true, accept: '.pdf,.png', caption: 'PDF or PNG, up to 25 MB' },
    });
    const input = fileInput(container);
    expect(input).toHaveAttribute('accept', '.pdf,.png');
    expect(input).toHaveAccessibleDescription('PDF or PNG, up to 25 MB');
    await userEvent.upload(input, [pdf, png]);
    expect(emitted('filesSelected')).toEqual([[[pdf, png]]]);
  });

  it(fdz.drop, async () => {
    const { container, emitted, rerender } = render(FileDropZone);
    const zone = container.querySelector('label')!;
    await fireEvent.drop(zone, { dataTransfer: { files: [pdf, png] } });
    expect(emitted('filesSelected')!.at(-1)).toEqual([[pdf]]);
    await rerender({ multiple: true });
    await fireEvent.drop(zone, { dataTransfer: { files: [pdf, png] } });
    expect(emitted('filesSelected')!.at(-1)).toEqual([[pdf, png]]);
  });

  it(fdz.dragState, async () => {
    const { container } = render(FileDropZone);
    const zone = container.querySelector('label')!;
    await fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).toHaveAttribute('data-dragover', 'true');
    await fireEvent.dragLeave(zone, { relatedTarget: document.body });
    expect(zone).not.toHaveAttribute('data-dragover');
  });

  it(fdz.disabled, async () => {
    const { container, emitted } = render(FileDropZone, { props: { disabled: true } });
    expect(fileInput(container)).toBeDisabled();
    await fireEvent.drop(container.querySelector('label')!, { dataTransfer: { files: [pdf] } });
    expect(emitted('filesSelected')).toBeUndefined();
  });

  it(fdz.looks, async () => {
    const { container, rerender } = render(FileDropZone, { props: { layout: 'row' } });
    const zone = container.querySelector('label')!;
    expect(zone).toHaveAttribute('data-layout', 'row');
    await rerender({ layout: 'tile', dragOver: true });
    expect(zone).toHaveAttribute('data-layout', 'tile');
    expect(zone).toHaveAttribute('data-dragover', 'true');
    await rerender({ layout: 'slot', dragOver: undefined });
    expect(zone).toHaveAttribute('data-layout', 'slot');
    expect(zone).not.toHaveAttribute('data-dragover');
  });

  it(fdz.noDrop, async () => {
    const onDrop = vi.fn();
    const { container, emitted } = render(FileDropZone, { props: { dropTarget: false }, attrs: { onDrop } });
    const zone = container.querySelector('label')!;
    await fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).not.toHaveAttribute('data-dragover');
    await fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(emitted('filesSelected')).toBeUndefined();
  });
});

describe(fti.name, () => {
  it(fti.decorative, () => {
    const { container } = render({
      render: () => h('div', [h(FileTypeIcon, { type: 'ZIP' }), h(FileTypeIcon, { type: 'MP3' })]),
    });
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.firstElementChild!.querySelectorAll(':scope > [aria-hidden="true"]')).toHaveLength(2);
  });

  it(fti.named, () => {
    render({
      render: () =>
        h('div', [
          h(FileTypeIcon, { type: 'PDF', 'aria-label': 'PDF document' }),
          h(FileTypeIcon, { type: 'XLS', 'aria-label': 'Spreadsheet' }),
        ]),
    });
    expect(screen.getByRole('img', { name: 'PDF document' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Spreadsheet' })).toBeInTheDocument();
  });
});
