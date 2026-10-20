import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ElementRef,
  type LabelHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconUploadArc } from '@orvain/icons';
import styles from '@orvain/styles/components/FileDropZone/FileDropZone.module.css';

/* `HTMLLabelElement` is not in the shared ESLint browser globals. */
type LabelElement = ElementRef<'label'>;

/**
 * Figma "Style" axis on Upload Action Items [1.0] / Type=Single Container
 * (parent frame 5436:46815) — same look as `UploadDropzoneButtons`.
 */
export type FileDropZoneStyle = 'flat' | 'fancy';

export interface FileDropZoneProps
  extends Omit<LabelHTMLAttributes<LabelElement>, 'children' | 'onChange'> {
  /** Figma "Style" axis. */
  styleVariant?: FileDropZoneStyle;
  /** Override the label. Defaults to `Click to <accent>upload</accent> from device`. */
  label?: ReactNode;
  /** Secondary caption, announced as the input's description. */
  caption?: ReactNode;
  /** Override the upload icon. */
  icon?: ReactNode;
  /** Native `accept` filter, e.g. `".pdf,image/*"`. */
  accept?: string;
  /** Allow more than one file. */
  multiple?: boolean;
  /** Disable picking and dropping. */
  disabled?: boolean;
  /** `id` for the native `<input type="file">`, so an external `<label for>` can name it. */
  inputId?: string;
  /** Extra ids (hint, footer) appended to the input's `aria-describedby`. */
  describedBy?: string;
  /** Marks the input `aria-invalid`. */
  invalid?: boolean;
  /** Form field name for the native `<input type="file">`. */
  name?: string;
  /** Fired with the files picked from the device dialog or dropped on the zone. */
  onFilesSelected?: (files: File[]) => void;
  /** Overrides forwarded to the default `<Icon>`. */
  iconProps?: Partial<IconProps>;
}

const STYLE_CLASS: Record<FileDropZoneStyle, string | undefined> = {
  flat:  undefined,
  fancy: styles.styleFancy,
};

/**
 * Figma "Upload DOCS/Field" drop zone. A `<label>` wrapping a visually hidden
 * native `<input type="file">`, so click, Enter and Space open the device
 * dialog, forms receive the files, and the label text names the input.
 * Files can also be dropped anywhere on the zone.
 */
export const FileDropZone = forwardRef<LabelElement, FileDropZoneProps>(
  (
    {
      styleVariant = 'flat',
      label,
      caption,
      icon,
      accept,
      multiple = false,
      disabled = false,
      name,
      inputId,
      describedBy,
      invalid,
      onFilesSelected,
      iconProps,
      className,
      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,
      ...rest
    },
    ref,
  ) => {
    const [dragOver, setDragOver] = useState(false);
    const captionId = useId();
    const hasCaption = caption !== null && caption !== undefined && caption !== '';

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      if (files.length > 0) onFilesSelected?.(files);
      /* Reset so picking the same file again still fires `change`. */
      e.target.value = '';
    };

    const handleDragEnter = (e: DragEvent<LabelElement>) => {
      onDragEnter?.(e);
      if (disabled) return;
      e.preventDefault();
      setDragOver(true);
    };

    const handleDragOver = (e: DragEvent<LabelElement>) => {
      onDragOver?.(e);
      if (disabled) return;
      /* preventDefault marks the zone as a valid drop target. */
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!dragOver) setDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<LabelElement>) => {
      onDragLeave?.(e);
      /* Ignore leave events fired while moving between the zone's children. */
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
      setDragOver(false);
    };

    const handleDrop = (e: DragEvent<LabelElement>) => {
      onDrop?.(e);
      setDragOver(false);
      if (disabled) return;
      e.preventDefault();
      const dropped = Array.from(e.dataTransfer.files);
      const files = multiple ? dropped : dropped.slice(0, 1);
      if (files.length > 0) onFilesSelected?.(files);
    };

    return (
      <label
        ref={ref}
        className={clsx(styles.root, STYLE_CLASS[styleVariant], className)}
        data-style={styleVariant}
        data-dragover={dragOver || undefined}
        data-disabled={disabled || undefined}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        {...rest}
      >
        <input
          type="file"
          className={styles.input}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          name={name}
          id={inputId}
          aria-describedby={[describedBy, hasCaption ? captionId : undefined].filter(Boolean).join(' ') || undefined}
          aria-invalid={invalid || undefined}
          onChange={handleChange}
        />

        <span className={styles.iconSlot} aria-hidden="true">
          {icon ?? <IconBase icon={iconUploadArc} size={28} strokeWidth={0.8} {...iconProps} />}
        </span>

        <span className={styles.text}>
          <span className={styles.label}>
            {label ?? (
              <>
                Click to <span className={styles.labelAccent}>upload</span> from device
              </>
            )}
          </span>
          {hasCaption && (
            <span id={captionId} className={styles.caption}>{caption}</span>
          )}
        </span>
      </label>
    );
  },
);

FileDropZone.displayName = 'FileDropZone';
