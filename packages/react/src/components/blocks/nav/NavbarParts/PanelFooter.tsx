import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { FlatButton } from '../../../FlatButton';
import { Ic } from './Ic';
import { KbdKey } from '../../../KbdKey';
import { MegaMenuFooterBar } from '../../../MegaMenuPanel';

/** The panel footer: the compact MegaMenuFooterBar strip with the quiet links. */
export function PanelFooter() {
  const { content } = useNavbarEnv();
  const f = content.panels.footer;
  return (
    <MegaMenuFooterBar size="sm" className={styles.pfoot2}>
      <FlatButton pill variant="quiet" size="2xs" rightIcon={false} data-pl data-go={f.changelog} swapLeftIcon={<Ic n="clock" size={14} />}>
        {f.changelog}
      </FlatButton>
      <FlatButton pill variant="quiet" size="2xs" leftIcon={false} rightIcon={false} data-pl data-go={f.status}>
        {f.status}
      </FlatButton>
      <span className={styles.sp} />
      <FlatButton
        variant="quiet"
        size="2xs"
        rightIcon={false}
        data-pl
        data-go={f.docs}
        swapLeftIcon={<Ic n="book" size={14} />}
        trailing={
          <span className={styles.kseq} aria-hidden="true">
            <KbdKey size="2xs" className={styles.kbd}>⌘</KbdKey>
            <KbdKey size="2xs" className={styles.kbd}>K</KbdKey>
          </span>
        }
      >
        {f.docs}
      </FlatButton>
    </MegaMenuFooterBar>
  );
}
