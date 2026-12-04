import { enDataUpload, uploadFormatBytes, type UploadRejected } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** Words for one refusal ("PDF isn't accepted", "30 MB is over the 25 MB limit"). */
export function useRefusalText(): (r: UploadRejected) => string {
  const t = useMessages(enDataUpload);
  return (r) => {
    const x = r.reason;
    if (x.kind === 'type') return x.ext ? t('data.upload.notAccepted', { type: x.ext.toUpperCase() }) : t('data.upload.typeNotAccepted');
    if (x.kind === 'size') return t('data.upload.overLimit', { size: uploadFormatBytes(x.size), max: uploadFormatBytes(x.max) });
    if (x.kind === 'count') return x.slots ? t('data.upload.slotsFull', { count: x.max }) : t('data.upload.filesFull', { count: x.max });
    return t('data.upload.noRoom', { left: uploadFormatBytes(x.left) });
  };
}
