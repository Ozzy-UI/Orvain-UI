import { onBeforeUnmount, ref, type Ref } from 'vue';
import { uploadDragHasFiles, uploadIsImage, uploadScreen, type UploadRejected, type UploadRules } from '@orvain/utils';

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
  input?: () => { open: () => void } | null | undefined;
}

/**
 * Picker plus drag and drop with the limits checked up front. Bind
 * `v-on="intake.on"` on whatever takes the drop, call `open()` from the buttons
 * that pick, and give `<UploadFileInput @pick="intake.take">` once. `over` is
 * true while files hover the target, `count` how many.
 */
export function useFileIntake(o: FileIntakeOptions) {
  let depth = 0;
  const urls: string[] = [];
  const over = ref(false);
  const count = ref(0);
  onBeforeUnmount(() => urls.forEach((u) => URL.revokeObjectURL(u)));

  const take = (files: File[]) => {
    if (!files.length) return;
    const r = o.rules();
    const mapped = files.map((file) => ({ name: file.name, size: Math.max(file.size, 40 * 1024), file }));
    const { ok, bad } = uploadScreen(mapped, r);
    if (ok.length) {
      o.onFiles(
        ok.map((f) => {
          const url = uploadIsImage(f.name) ? URL.createObjectURL(f.file) : null;
          if (url) urls.push(url);
          return { name: f.name, size: f.size, file: f.file, url };
        }),
      );
    }
    if (bad.length) o.onRefused?.(bad);
  };

  const on = {
    dragenter: (e: DragEvent) => {
      if (!uploadDragHasFiles(e.dataTransfer?.types)) return;
      e.preventDefault();
      depth++;
      if (depth === 1) {
        count.value = [...(e.dataTransfer?.items ?? [])].filter((i) => i.kind === 'file').length;
        over.value = true;
      }
    },
    dragover: (e: DragEvent) => {
      if (!uploadDragHasFiles(e.dataTransfer?.types)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    },
    dragleave: () => {
      depth = Math.max(0, depth - 1);
      if (!depth) over.value = false;
    },
    drop: (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      depth = 0;
      over.value = false;
      take([...(e.dataTransfer?.files ?? [])]);
    },
  };

  return { open: () => o.input?.()?.open(), take, over: over as Ref<boolean>, count: count as Ref<number>, on };
}
