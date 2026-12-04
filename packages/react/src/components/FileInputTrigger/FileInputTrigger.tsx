import { forwardRef, useImperativeHandle, useRef, type DragEvent, type ReactNode } from 'react';
import { fileMatchesAccept } from '@orvain/utils';
import styles from '@orvain/styles/components/FileInputTrigger/FileInputTrigger.module.css';

export interface FileInputTriggerHandle {
  /** Opens the device file dialog. */
  open: () => void;
}

/** Handlers for a drop target: spread them on the element that should take dropped files. */
export interface FileInputTriggerDropProps {
  onDragOver: (e: DragEvent<HTMLElement>) => void;
  onDrop: (e: DragEvent<HTMLElement>) => void;
}

export interface FileInputTriggerRenderProps {
  /** Opens the device file dialog; call it from the trigger's `onClick`. */
  open: () => void;
  disabled: boolean;
  /** Spread on a drop target to accept dropped files with the same `accept`, `multiple` and `onFiles`. */
  dropProps: FileInputTriggerDropProps;
}

export interface FileInputTriggerProps {
  /** Native `accept` filter, e.g. `".pdf,image/*"`. Applied to the dialog and to dropped files. */
  accept?: string;
  /** Allow more than one file. Without it, only the first dropped file is kept. */
  multiple?: boolean;
  disabled?: boolean;
  /** Form field name for the native input. */
  name?: string;
  /** Fired with the files chosen in the dialog or dropped on a `dropProps` target. */
  onFiles?: (files: File[]) => void;
  /** The trigger: a function that returns a library button (or a drop target) wired to `open` / `dropProps`. */
  children: (api: FileInputTriggerRenderProps) => ReactNode;
}

/**
 * FileInputTrigger — renders your trigger plus a visually hidden
 * `<input type="file">` it opens. The input is out of the accessibility tree
 * and the tab order: the trigger (a button) is the control, so it needs its
 * own accessible name. Use the ref for `open()`.
 */
export const FileInputTrigger = forwardRef<FileInputTriggerHandle, FileInputTriggerProps>(
  ({ accept, multiple = false, disabled = false, name, onFiles, children }, ref) => {
    const input = useRef<HTMLInputElement | null>(null);
    const open = () => {
      if (!disabled) input.current?.click();
    };
    useImperativeHandle(ref, () => ({ open }));

    const dropProps: FileInputTriggerDropProps = {
      onDragOver: (e) => {
        if (disabled) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      },
      onDrop: (e) => {
        if (disabled) return;
        e.preventDefault();
        const accepted = Array.from(e.dataTransfer.files).filter((f) => fileMatchesAccept(f, accept));
        const files = multiple ? accepted : accepted.slice(0, 1);
        if (files.length > 0) onFiles?.(files);
      },
    };

    return (
      <>
        {children({ open, disabled, dropProps })}
        <input
          ref={input}
          type="file"
          className={styles.input}
          tabIndex={-1}
          aria-hidden="true"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          name={name}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (files.length > 0) onFiles?.(files);
          }}
        />
      </>
    );
  },
);
FileInputTrigger.displayName = 'FileInputTrigger';
