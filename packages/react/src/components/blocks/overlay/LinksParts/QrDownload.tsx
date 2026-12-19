import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { qrEncode, qrToPngBlob } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { iconCheck, iconDownload } from './icons';
import { styles } from './styles';
const DWELL_1000_MS = 1000;
const SAVED_MS = 1800;

export interface QrDownloadProps {
  /** What the code opens. */
  value: string;
  idle: string;
  done: string;
  /** The file name, without its extension. */
  filename: string;
}

/** Downloads the code as a PNG; the button says "Saved" for a moment. */
export function QrDownload({ value, idle, done, filename }: QrDownloadProps) {
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = async () => {
    const blob = await qrToPngBlob(qrEncode(value, 'M'));
    if (blob) {
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${filename}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), DWELL_1000_MS);
    }
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), SAVED_MS);
  };
  return (
    <FlatButton variant="soft" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} swapLeftIcon={<IconBase icon={saved ? iconCheck : iconDownload} size={15} />} className={clsx(saved && styles.btnOk)} onClick={() => void save()}>
      <span>{saved ? done : idle}</span>
    </FlatButton>
  );
}
