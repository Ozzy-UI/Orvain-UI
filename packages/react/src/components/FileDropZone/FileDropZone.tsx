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
import { iconPlus, iconUploadCloud } from '@orvain/icons';
import styles from '@orvain/styles/components/FileDropZone/FileDropZone.module.css';

/* `HTMLLabelElement` is not in the shared ESLint browser globals. */
type LabelElement = ElementRef<'label'>;

/**
 * Shape of the zone (code only). `stack`: icon over the text (the Figma zone).
 * `row`: a compact zone, icon beside the text. `tile`: one dashed line the size
 * of a File Tile ("Add files"). `slot`: a dashed square with a plus ("Add photo").
 */
export type FileDropZoneLayout = 'stack' | 'row' | 'tile' | 'slot';

export interface FileDropZoneProps
  extends Omit<LabelHTMLAttributes<LabelElement>, 'children' | 'onChange'> {
  /** Shape of the zone. One look (soft): grey fill and a round icon plate; `tile` and `slot` are quiet dashed outlines. */
  layout?: FileDropZoneLayout;
  /** `slot` only: marks the next slot to fill (grey fill, stronger edge). */
  next?: boolean;
  /** Holds the drag-over look, for a zone inside a wider box that takes the drop. */
  dragOver?: boolean;
  /** `false`: the zone only opens the picker and leaves dropped files to the box around it. */
  dropTarget?: boolean;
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
  describedBy?: string | undefined;
  /** Marks the input `aria-invalid`. */
  invalid?: boolean;
  /** Form field name for the native `<input type="file">`. */
  name?: string;
  /** Fired with the files picked from the device dialog or dropped on the zone. */
  onFilesSelected?: (files: File[]) => void;
  /** Overrides forwarded to the default `<Icon>`. */
  iconProps?: Partial<IconProps>;
}

const LAYOUT_CLASS: Record<FileDropZoneLayout, string | undefined> = {
  stack: undefined,
  row:   styles.layoutRow,
  tile:  styles.layoutTile,
  slot:  styles.layoutSlot,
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
      layout = 'stack',
      next = false,
      dragOver: dragOverProp,
      dropTarget = true,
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
      if (disabled || !dropTarget) return;
      e.preventDefault();
      setDragOver(true);
    };

    const handleDragOver = (e: DragEvent<LabelElement>) => {
      onDragOver?.(e);
      if (disabled || !dropTarget) return;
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
      if (disabled || !dropTarget) return;
      e.preventDefault();
      const dropped = Array.from(e.dataTransfer.files);
      const files = multiple ? dropped : dropped.slice(0, 1);
      if (files.length > 0) onFilesSelected?.(files);
    };

    return (
      <label
        ref={ref}
        className={clsx(styles.root, styles.styleSoft, LAYOUT_CLASS[layout], className)}
        data-next={(layout === 'slot' && next) || undefined}
        data-layout={layout}
        data-dragover={(dragOverProp ?? dragOver) || undefined}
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
          {icon ??
            (layout === 'tile' || layout === 'slot' ? (
              <IconBase icon={iconPlus} size={18} {...iconProps} />
            ) : (
              <IconBase icon={iconUploadCloud} size={layout === 'row' ? 20 : 22} {...iconProps} />
            ))}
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
