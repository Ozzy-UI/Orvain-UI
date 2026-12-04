import { forwardRef } from 'react';
import { FileInputTrigger, type FileInputTriggerHandle } from '../../../FileInputTrigger';

export type UploadFileInputHandle = FileInputTriggerHandle;

export interface UploadFileInputProps {
  accept: readonly string[];
  multiple: boolean;
  onPick: (files: File[]) => void;
}

/** The hidden file input behind a picker button; `open()` clicks it. Internal to the upload blocks. */
export const UploadFileInput = forwardRef<UploadFileInputHandle, UploadFileInputProps>(function UploadFileInput({ accept, multiple, onPick }, ref) {
  return (
    <FileInputTrigger ref={ref} accept={accept.map((a) => `.${a}`).join(',')} multiple={multiple} onFiles={onPick}>
      {() => null}
    </FileInputTrigger>
  );
});
