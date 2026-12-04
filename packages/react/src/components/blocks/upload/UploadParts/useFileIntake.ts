import { useCallback, useEffect, useRef, useState, type DragEvent, type RefObject } from 'react';
import { uploadDragHasFiles, uploadIsImage, uploadScreen, type UploadRejected, type UploadRules } from '@orvain/utils';
import { useLatest } from '../../../../internal/useLatest';

/** A picked or dropped file, ready to become an upload. */
export interface UploadIntakeFile {
  name: string;
  size: number;
  file: File;
  /** Object URL of an image (revoked when the block goes away). */
  url: string | null;
}

export interface FileIntakeOptions {
  /** The limits, read at the moment files arrive (so the room left is current). */
  rules: () => UploadRules;
  onFiles: (files: UploadIntakeFile[]) => void;
  onRefused?: (refused: UploadRejected[]) => void;
  /** The `<UploadFileInput>` the picker buttons open. */
  input?: RefObject<{ open: () => void } | null>;
}

/**
 * Picker plus drag and drop with the limits checked up front. Spread
 * `targetProps` on whatever takes the drop, call `open()` from the buttons
 * that pick, and give `<UploadFileInput onPick={intake.take}>` once. `over` is
 * true while files hover the target, `count` how many.
 */
export function useFileIntake({ rules, onFiles, onRefused, input }: FileIntakeOptions): {
  open: () => void;
  take: (files: File[]) => void;
  over: boolean;
  count: number;
  targetProps: { onDragEnter: (e: DragEvent) => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => void; onDrop: (e: DragEvent) => void };
} {
  const depth = useRef(0);
  const urls = useRef<string[]>([]);
  const [over, setOver] = useState(false);
  const [count, setCount] = useState(0);
  const latest = useLatest({ rules, onFiles, onRefused });
  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const take = useCallback(
    (files: File[]) => {
      if (!files.length) return;
      const { rules: getRules, onFiles: add, onRefused: refuse } = latest.current;
      const mapped = files.map((file) => ({ name: file.name, size: Math.max(file.size, 40 * 1024), file }));
      const { ok, bad } = uploadScreen(mapped, getRules());
      if (ok.length) {
        add(
          ok.map((f) => {
            const url = uploadIsImage(f.name) ? URL.createObjectURL(f.file) : null;
            if (url) urls.current.push(url);
            return { name: f.name, size: f.size, file: f.file, url };
          }),
        );
      }
      if (bad.length) refuse?.(bad);
    },
    [latest],
  );

  const open = useCallback(() => input?.current?.open(), [input]);

  const targetProps = {
    onDragEnter: (e: DragEvent) => {
      if (!uploadDragHasFiles(e.dataTransfer?.types)) return;
      e.preventDefault();
      depth.current++;
      if (depth.current === 1) {
        setCount([...(e.dataTransfer?.items ?? [])].filter((i) => i.kind === 'file').length);
        setOver(true);
      }
    },
    onDragOver: (e: DragEvent) => {
      if (!uploadDragHasFiles(e.dataTransfer?.types)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: () => {
      depth.current = Math.max(0, depth.current - 1);
      if (!depth.current) setOver(false);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      depth.current = 0;
      setOver(false);
      take([...(e.dataTransfer?.files ?? [])]);
    },
  };

  return { open, take, over, count, targetProps };
}
