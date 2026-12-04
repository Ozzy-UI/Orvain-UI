import { useIsClient } from '../../../../internal/useIsClient';
import { useNavbarEnv } from './context';
import { useLeave } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { sheetRows } from '@orvain/utils';
import { clsx } from 'clsx';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Drawer } from '../../overlay/Drawer';
import { BrandMark } from './BrandMark';
import { GlideBox } from './GlideBox';
import { IconButton } from '../../../IconButton';
import { iconCancel01 } from '@orvain/icons';
import { PanelFooter } from './PanelFooter';
import { Row2 } from './Row2';
import { Fold } from '../../../Fold';
import { DisclosureRow } from '../../../DisclosureRow';
import { ListRow } from '../../../ListRow';
import { Text } from '../../../Text';

export type SheetEntry = { type: 'link'; label: string } | { type: 'section'; key: string; label: string; open?: boolean };

export interface NavSheetProps {
  open: boolean;
  entries: SheetEntry[];
  /** The call-to-action strip above the footer. */
  cta?: ReactNode;
  onClose: (restoreFocus: boolean) => void;
  onGo: (label: string) => void;
  /** Clicks inside the sheet that the block handles itself (sign in). */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  sheetId: string;
}

const focusable = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('button, input, a[href]')].filter((b) => b.offsetParent !== null && b.tabIndex !== -1 && !b.hasAttribute('disabled'));

/**
 * The phone layout of a bar: a full-height floating Drawer, contained in the block
 * root, with the same rows in accordion sections, the call to action, then the footer
 * strip. A dialog: focus moves in and is kept in, Escape or the scrim closes it and
 * focus returns to the menu button.
 */
export function NavSheet({ open, entries, cta, onClose, onGo, onClick, sheetId }: NavSheetProps) {
  const { content, t, root } = useNavbarEnv();
  const { mounted, leaving } = useLeave(open, 180);
  const el = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const uid = useId();

  // Each time the sheet opens, its sections start as the entries say.
  useEffect(() => {
    if (!open) return;
    setExpanded(Object.fromEntries(entries.flatMap((e) => (e.type === 'section' ? [[e.key, !!e.open]] : []))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => el.current?.querySelector<HTMLElement>(`.${styles.secH}`)?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const isClient = useIsClient();
  const host = root.current;
  if (!isClient) return null;
  if (!mounted || !host) return null;
  const bar = content.brand;
  return createPortal(
    <Drawer
      contained
      side="bottom"
      appearance="floating"
      showCloseButton={false}
      dismissOnBackdrop={false}
      initialFocus={`.${styles.secH}`}
      open={!leaving}
      id={sheetId}
      aria-label={t('data.navbar.menu')}
      className={styles.fsDrawer}
      onOpenChange={(o) => { if (!o) onClose(true); }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
        e.preventDefault();
        onClose(true);
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keys and clicks of the rows bubble up here */}
      <div
        ref={el}
        data-nav-sheet=""
        className={styles.fs}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose(true);
          } else if (e.key === 'Tab' && el.current) {
            const f = focusable(el.current);
            const a = f[0];
            const z = f[f.length - 1];
            if (a && z && e.shiftKey && document.activeElement === a) {
              e.preventDefault();
              z.focus();
            } else if (a && z && !e.shiftKey && document.activeElement === z) {
              e.preventDefault();
              a.focus();
            }
          }
        }}
        onClick={(e) => {
          const target = e.target as Element;
          if (target.closest('[data-close]')) return onClose(true);
          const go = target.closest<HTMLElement>('[data-go]');
          if (go) {
            onGo(go.dataset.go!);
            return onClose(true);
          }
          onClick?.(e);
        }}
      >
        <div className={styles.fsH}>
          <BrandMark />
          <b>{bar.name}</b>
          <span className={styles.sp} />
          <IconButton size={40} shape="round" icon={iconCancel01} className={clsx(styles.nbIb, styles.nf)} data-close aria-label={t('data.navbar.closeMenu')} />
        </div>
        <div className={styles.fsB}>
          {entries.map((e) => {
            if (e.type === 'link') {
              return (
                <ListRow
                  key={e.label}
                  className={styles.secH}
                  data-go={e.label}
                  title={
                    <Text as="span" size={16} weight="semiBold" tone="inherit">
                      {e.label}
                    </Text>
                  }
                />
              );
            }
            const on = !!expanded[e.key];
            const id = `${uid}-${e.key}`;
            return (
              <div key={e.key}>
                <DisclosureRow size="lg" className={styles.secH} title={e.label} open={on} controls={id} onOpenChange={(next) => setExpanded((x) => ({ ...x, [e.key]: next }))} />
                <Fold open={on} id={id} className={styles.xp}>
                  <GlideBox className={clsx(styles.rows, styles.hlh)}>
                    {sheetRows(content, e.key).map((r) => (
                      <Row2 key={r.title} row={r} tabbable={on} />
                    ))}
                  </GlideBox>
                </Fold>
              </div>
            );
          })}
        </div>
        {cta ? <div className={styles.fsCta}>{cta}</div> : null}
        <PanelFooter />
      </div>
    </Drawer>,
    host,
  );
}
