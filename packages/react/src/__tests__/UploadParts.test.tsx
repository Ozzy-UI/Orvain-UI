import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FileDropZone } from '../components/FileDropZone';
import { FileTypeIcon } from '../components/FileTypeIcon';
import { fileDropZone as fdz, fileTypeIcon as fti } from '../../../../tests/cases/UploadParts';

const pdf = new File(['a'], 'a.pdf', { type: 'application/pdf' });
const png = new File(['b'], 'b.png', { type: 'image/png' });
const fileInput = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type="file"]')!;

afterEach(() => vi.restoreAllMocks());

describe(fdz.name, () => {
  it(fdz.input, async () => {
    const onFilesSelected = vi.fn();
    const { container } = render(
      <FileDropZone multiple accept=".pdf,.png" caption="PDF or PNG, up to 25 MB" onFilesSelected={onFilesSelected} />,
    );
    const input = fileInput(container);
    expect(input).toHaveAttribute('accept', '.pdf,.png');
    expect(input).toHaveAccessibleDescription('PDF or PNG, up to 25 MB');
    await userEvent.upload(input, [pdf, png]);
    expect(onFilesSelected).toHaveBeenCalledWith([pdf, png]);
  });

  it(fdz.drop, () => {
    const onFilesSelected = vi.fn();
    const { container, rerender } = render(<FileDropZone onFilesSelected={onFilesSelected} />);
    const zone = container.querySelector('label')!;
    fireEvent.drop(zone, { dataTransfer: { files: [pdf, png] } });
    expect(onFilesSelected).toHaveBeenLastCalledWith([pdf]);
    rerender(<FileDropZone multiple onFilesSelected={onFilesSelected} />);
    fireEvent.drop(zone, { dataTransfer: { files: [pdf, png] } });
    expect(onFilesSelected).toHaveBeenLastCalledWith([pdf, png]);
  });

  it(fdz.dragState, () => {
    const { container } = render(<FileDropZone />);
    const zone = container.querySelector('label')!;
    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).toHaveAttribute('data-dragover', 'true');
    fireEvent.dragLeave(zone, { relatedTarget: document.body });
    expect(zone).not.toHaveAttribute('data-dragover');
  });

  it(fdz.disabled, () => {
    const onFilesSelected = vi.fn();
    const { container } = render(<FileDropZone disabled onFilesSelected={onFilesSelected} />);
    expect(fileInput(container)).toBeDisabled();
    fireEvent.drop(container.querySelector('label')!, { dataTransfer: { files: [pdf] } });
    expect(onFilesSelected).not.toHaveBeenCalled();
  });

  it(fdz.looks, () => {
    const { container, rerender } = render(<FileDropZone layout="row" />);
    const zone = container.querySelector('label')!;
    expect(zone).toHaveAttribute('data-layout', 'row');
    rerender(<FileDropZone layout="tile" dragOver />);
    expect(zone).toHaveAttribute('data-layout', 'tile');
    expect(zone).toHaveAttribute('data-dragover', 'true');
    rerender(<FileDropZone layout="slot" />);
    expect(zone).toHaveAttribute('data-layout', 'slot');
    expect(zone).not.toHaveAttribute('data-dragover');
  });

  it(fdz.noDrop, () => {
    const onFilesSelected = vi.fn();
    const onDrop = vi.fn();
    const { container } = render(<FileDropZone dropTarget={false} onDrop={onDrop} onFilesSelected={onFilesSelected} />);
    const zone = container.querySelector('label')!;
    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).not.toHaveAttribute('data-dragover');
    fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(onFilesSelected).not.toHaveBeenCalled();
  });
});

describe(fti.name, () => {
  it(fti.decorative, () => {
    const { container } = render(
      <>
        <FileTypeIcon type="ZIP" />
        <FileTypeIcon type="MP3" />
      </>,
    );
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.querySelectorAll(':scope > [aria-hidden="true"]')).toHaveLength(2);
  });

  it(fti.named, () => {
    render(
      <>
        <FileTypeIcon type="PDF" aria-label="PDF document" />
        <FileTypeIcon type="XLS" aria-label="Spreadsheet" />
      </>,
    );
    expect(screen.getByRole('img', { name: 'PDF document' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Spreadsheet' })).toBeInTheDocument();
  });
});
