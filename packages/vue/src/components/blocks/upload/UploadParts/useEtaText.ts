import { enDataUpload, type UploadEta } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** Turns the time left into words ("9 s left", "1 min 5 s left", "Almost done"). */
export function useEtaText(): (eta: UploadEta) => string {
  const t = useMessages(enDataUpload);
  return (eta) => {
    if (eta.kind === 'none') return '';
    if (eta.kind === 'almost') return t('data.upload.almostDone');
    if (eta.kind === 'seconds') return t('data.upload.secondsLeft', { seconds: eta.seconds });
    return eta.seconds ? t('data.upload.minutesSecondsLeft', { minutes: eta.minutes, seconds: eta.seconds }) : t('data.upload.minutesLeft', { minutes: eta.minutes });
  };
}
