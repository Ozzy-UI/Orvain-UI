import { fileIconFamily, type FileIconFamily } from '@orvain/utils';
import styles from '@orvain/styles/components/FileTypeIcon/FileTypeIcon.module.css';

/** The class per colour family. Internal. */
export const FAMILY: Record<FileIconFamily, string | undefined> = {
  pdf: styles.fiPdf,
  doc: styles.fiDoc,
  sheet: styles.fiSheet,
  slides: styles.fiSlides,
  image: styles.fiImage,
  audio: styles.fiAudio,
  video: styles.fiVideo,
  archive: styles.fiArchive,
  design: styles.fiDesign,
  slate: styles.fiSlate,
  code: styles.fiCode,
};

/** The class that sets a file type's hue (`--fi-top`, `--fi-base`…), so a
 *  part next to the icon can take its colour. */
export function fileTypeIconFamilyClass(type: string): string | undefined {
  return FAMILY[fileIconFamily(type)];
}
