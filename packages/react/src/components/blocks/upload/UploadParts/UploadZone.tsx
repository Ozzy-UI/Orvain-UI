import type { DragEvent } from 'react';
import type { IconDefinition } from '@orvain/icons';
import { Badge } from '../../../Badge';
import { FileDropZone } from '../../../FileDropZone';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadZoneProps {
  /** Text before the "browse" link: "Drop files here or". */
  label: string;
  /** The link word: "browse". */
  link: string;
  /** What it reads while files hover it ("Drop 3 files to upload"). */
  overLabel: string;
  over: boolean;
  /** The limits stated as chips before anything is chosen. */
  limits?: readonly string[];
  /** One line of limits under the label (the compact zone). */
  hint?: string;
  compact?: boolean;
  icon?: IconDefinition;
  /** File extensions the picker offers ("pdf", "png"). */
  accept: readonly string[];
  multiple: boolean;
  /** Files picked in the device dialog (dropped files arrive through `handlers`). */
  onFiles: (files: File[]) => void;
  /** The drag handlers of the intake. */
  handlers: Record<string, (e: DragEvent) => void>;
  describedBy?: string;
  className?: string;
}

/** The drop target of the upload blocks: the base File Drop Zone in its soft look, with the block's words and limits. Internal. */
export function UploadZone({ label, link, overLabel, over, limits, hint, compact, icon, accept, multiple, onFiles, handlers, describedBy, className }: UploadZoneProps) {
  return (
    <FileDropZone
      layout={compact ? 'row' : 'stack'}
      dragOver={over}
      dropTarget={false}
      accept={accept.map((a) => `.${a}`).join(',')}
      multiple={multiple}
      onFilesSelected={onFiles}
      describedBy={describedBy}
      className={className}
      icon={icon ? <IconBase icon={icon} size={compact ? 20 : 22} /> : undefined}
      label={
        over ? (
          overLabel
        ) : (
          <>
            {label} <span className={styles.zoneLink}>{link}</span>
          </>
        )
      }
      caption={
        compact ? (
          hint
        ) : limits?.length ? (
          <span className={styles.lims}>
            {limits.map((l) => (
              <Badge key={l} intent="neutral" appearance="lighterOutline" size="xs" pill>
                {l}
              </Badge>
            ))}
          </span>
        ) : undefined
      }
      {...handlers}
    />
  );
}
