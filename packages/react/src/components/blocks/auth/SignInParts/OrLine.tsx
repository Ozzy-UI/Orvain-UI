import { ContentDivider } from '../../../ContentDivider';
import { useT, styles } from './shell';

export function OrLine() {
  const t = useT();
  return (
    <ContentDivider type="centerLabelDivider" className={styles.or}>
      {t('data.signIn.or')}
    </ContentDivider>
  );
}
