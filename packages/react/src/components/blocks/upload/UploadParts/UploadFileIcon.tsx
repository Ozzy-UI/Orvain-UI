import { FileTypeIcon } from '../../../FileTypeIcon';

const RADIUS: Record<number, number> = { 16: 4, 20: 5, 24: 6, 28: 7, 32: 7, 36: 8, 38: 9, 40: 9, 44: 10, 54: 12, 56: 12, 60: 13 };

/** The shared FileTypeIcon at a size, with the radius the upload blocks draw at that size. Internal to the upload blocks. */
export interface UploadFileIconProps {
  name: string;
  size?: number;
  /** Corner radius, px (the set's own for the size by default). */
  radius?: number;
}

export function UploadFileIcon({ name, size = 40, radius }: UploadFileIconProps) {
  return <FileTypeIcon type={name} size={size} radius={radius ?? RADIUS[size] ?? Math.round(size * 0.22)} style={{ display: 'block' }} />;
}
