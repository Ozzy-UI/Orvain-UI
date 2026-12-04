import { iconCheck, iconNoteAdd } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface QuoteSaveProps {
  saved: boolean;
  onToggle: () => void;
}

/** Add to library straddling the quote's bottom edge. Tints on hover only; pressed, the glyph becomes a check and the label reads "Saved to library". */
export function QuoteSave({ saved, onToggle }: QuoteSaveProps) {
  const t = useMessages(enDataActivityFeed);
  return (
    <FlatButton
      variant={saved ? 'secondary' : 'white'}
      intent="brand"
      size="xsm"
      pill
      pressed={saved}
      className={styles.save}
      swapLeftIcon={<IconBase icon={saved ? iconCheck : iconNoteAdd} size={16} />}
      rightIcon={false}
      onClick={onToggle}
    >
      {saved ? t('data.activityFeed.savedToLibrary') : t('data.activityFeed.addToLibrary')}
    </FlatButton>
  );
}
