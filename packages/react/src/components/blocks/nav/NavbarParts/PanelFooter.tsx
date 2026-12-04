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
      <span className={styles.flText}>
        <FlatButton pill variant="quiet" size="2xs" bare inherit rightIcon={false} data-pl data-go={f.changelog} swapLeftIcon={<Ic n="clock" size={14} />}>
          {f.changelog}
        </FlatButton>
      </span>
      <span className={styles.flText}>
        <FlatButton pill variant="quiet" size="2xs" bare inherit rightIcon={false} data-pl data-go={f.status} swapLeftIcon={<i className={styles.sdot} aria-hidden="true" />}>
          {f.status}
        </FlatButton>
      </span>
      <span className={styles.sp} />
      <span className={styles.flText}>
        <FlatButton pill
          variant="quiet"
          size="2xs"
          bare
          inherit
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
      </span>
    </MegaMenuFooterBar>
  );
}
