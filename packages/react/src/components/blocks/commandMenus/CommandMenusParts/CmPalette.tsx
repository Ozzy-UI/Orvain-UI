/* eslint-disable jsx-a11y/no-static-element-interactions --
   The dialog handles Tab (focus trap) and Escape for everything inside it (WAI-ARIA APG dialog), and the
   block root catches ⌘ K for the field. */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import {
  CM_APP_FRAME,
  enDataCommandMenus,
  focusQuietly,
  registerCommandTarget,
  type CmBase,
  type CmKey,
  type CmState,
  type CmT,
} from '@orvain/utils';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import {
  ResultNote,
  useDemoOpen,
  useNarrow,
  usePresence,
} from '../../dropdowns/DropdownParts';
import { CmGl } from './CmGl';
import { FlatButton } from '../../../FlatButton';
import { KbdKey } from '../../../KbdKey';
import { CommandMenu } from '../../../CommandMenu/CommandMenu';
import { CommandMenuSearch } from '../../../CommandMenu/CommandMenuSearch';
import { CommandMenuFooter } from '../../../CommandMenu/CommandMenuFooter';
import { LiveRegion } from '../../../LiveRegion';
import { Scrim } from '../../../Scrim';

export interface CmPaletteProps {
  ctrl: CmBase<never> | CmBase;
  s: CmState;
  /** The dialog's accessible name. */
  label: string;
  placeholder: string;
  /** The variant class (a direction's own look). */
  className?: string | undefined;
  /** The frame's height at rest. */
  height?: number;
  /** The wider palette of the preview pane. */
  wide?: boolean;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  /** The app token inside the field (Scoped). */
  token?: ReactNode;
  /** Chips and tabs between the field and the rows. */
  above?: ReactNode;
  /** The id of the listbox, and the id suffix of the active descendant. */
  listId: string;
  activeSuffix?: string | undefined;
  hints: readonly { keys: readonly string[]; label: string }[];
  /** Keys the page animation: change it and the body slides in. */
  bodyKey?: string;
  bodyDir?: number;
  /** Starts open on a wide block; a narrow one starts closed (it would be a sheet). */
  defaultOpen?: boolean;
  globalShortcut?: boolean;
  /** Sees keys before the field does (Scoped records the tile that flies). */
  onCapture?: (e: ReactKeyboardEvent) => void;
  /** The block is narrower than 560px (a sheet) or not. */
  onNarrow?: (narrow: boolean) => void;
  children: ReactNode;
}

const focusables = (box: HTMLElement) =>
  Array.from(
    box.querySelectorAll<HTMLElement>(
      'input:not([disabled]), button:not([disabled]), [tabindex="0"]',
    ),
  ).filter((el) => el.offsetParent !== null && !el.closest('[inert],[aria-hidden="true"]'));

/**
 * The frame every command menu opens over, and the palette itself: an app with a search
 * button, a Scrim and a dialog with a real combobox field, the
 * rows (children), a footer of keycap hints and a note area. ⌘ K focuses the field of the
 * block nearest the middle of the screen; Tab stays inside; Escape closes to the button.
 * In a block narrower than 560px the dialog is a bottom sheet with a Cancel button.
 */
export const CmPalette = forwardRef<HTMLDivElement, CmPaletteProps>(function CmPalette(
  {
    ctrl,
    s,
    label,
    placeholder,
    className,
    height = 520,
    wide = false,
    title = CM_APP_FRAME.title,
    subtitle = CM_APP_FRAME.subtitle,
    buttonLabel,
    token,
    above,
    listId,
    activeSuffix,
    hints,
    bodyKey,
    bodyDir = 0,
    defaultOpen = true,
    globalShortcut = true,
    onCapture,
    onNarrow,
    children,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
  const t = useMessages(enDataCommandMenus);
  ctrl.t = ((key, values) => t(`data.commandMenus.${key}` as never, values)) as CmT;
  const appRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const palRef = useRef<HTMLDivElement>(null);
  const narrow = useNarrow(rootRef, 560);
  useEffect(() => onNarrow?.(narrow), [narrow, onNarrow]);
  const { mounted, leaving } = usePresence(s.open);
  const touch = useDemoOpen(
    defaultOpen,
    narrow,
    () => ctrl.open(),
    () => ctrl.close(false),
  );

  useEffect(() => {
    if (s.open) focusQuietly(inputRef.current, { preventScroll: true });
  }, [s.open, narrow]);
  const tick = useRef(s.focusTick);
  useEffect(() => {
    if (tick.current === s.focusTick) return;
    tick.current = s.focusTick;
    focusQuietly(inputRef.current, { preventScroll: true });
  }, [s.focusTick]);
  const restore = useRef(s.restore);
  useEffect(() => {
    if (restore.current !== s.restore) {
      restore.current = s.restore;
      btnRef.current?.focus({ preventScroll: true });
    }
  }, [s.restore]);
  useEffect(() => {
    const el = rootRef.current;
    if (!globalShortcut || !el) return undefined;
    return registerCommandTarget(el, () => ctrl.focusField());
  }, [globalShortcut, ctrl, rootRef]);
  useEffect(() => () => ctrl.dispose(), [ctrl]);

  // the frame grows to hold a tall palette
  useIsomorphicLayoutEffect(() => {
    const app = appRef.current;
    const pal = palRef.current;
    if (!app || !pal || narrow) {
      if (app) app.style.minHeight = '';
      return undefined;
    }
    const fit = () => {
      app.style.minHeight = `${Math.max(height, pal.offsetTop + pal.offsetHeight + 20)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(pal);
    return () => {
      ro.disconnect();
      app.style.minHeight = '';
    };
  }, [mounted, narrow, height]);

  const keyOf = (e: React.KeyboardEvent<HTMLInputElement>): CmKey => {
    const el = e.currentTarget;
    return {
      key: e.key,
      shiftKey: e.shiftKey,
      metaKey: e.metaKey,
      ctrlKey: e.ctrlKey,
      altKey: e.altKey,
      atEnd: el.selectionStart === el.value.length,
      empty: !el.value,
    };
  };

  const active = activeSuffix ? `${listId}-${activeSuffix}` : undefined;
  const sheet = narrow;
  const note = s.note;

  const onDialogKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      ctrl.key({ key: 'Escape' });
      return;
    }
    if (e.key !== 'Tab' || !palRef.current) return;
    const f = focusables(palRef.current);
    const [a, z] = [f[0], f[f.length - 1]];
    if (!a || !z) return;
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  };

  const dialog = mounted ? (
    <CommandMenu
      ref={palRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      wide={wide}
      data-closing={leaving ? '' : undefined}
      className={clsx(
        styles.pal,
        wide && styles.palWide,
        sheet && styles.sheet,
        leaving && styles.palOut,
      )}
      onKeyDown={onDialogKey}
    >
      {sheet ? <span className={styles.grab} aria-hidden="true" /> : null}
      {renderInner()}
    </CommandMenu>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={clsx(dd.root, styles.root, className)}
      style={{ '--cm-ah': `${height}px`, '--dd-stage': `${height}px` } as CSSProperties}
      onPointerDownCapture={touch}
      onKeyDownCapture={(e) => {
        touch();
        onCapture?.(e);
      }}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          ctrl.focusField();
        }
      }}
    >
      <div className={styles.host}>
        <div className={styles.app} ref={appRef}>
          <div className={styles.tb}>
            <span className={styles.ttl}>
              {title}
              <small>{subtitle}</small>
            </span>
            <FlatButton pill
              ref={btnRef}
              variant="secondary"
              intent="neutral"
              size="xsm"
              leftIcon={false}
              rightIcon={false}
              swapLeftIcon={<CmGl name="search" />}
              className={styles.kbtn}
              aria-haspopup="dialog"
              aria-expanded={s.open}
              aria-keyshortcuts="Meta+K Control+K"
              onClick={() => {
                ctrl.open();
                inputRef.current?.focus();
              }}
            >
              <span className={styles.kl}>
                {buttonLabel ?? t('data.commandMenus.searchOrJump')}
              </span>
              <span className={styles.kh} aria-hidden="true">
                <KbdKey size="xs" quiet>⌘</KbdKey>
                <KbdKey size="xs" quiet>K</KbdKey>
              </span>
            </FlatButton>
          </div>
          <div className={styles.ghostc} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          {mounted && !sheet ? (
            <>
              <Scrim
                className={styles.veil}
                closing={leaving}
                onPointerDown={(e) => {
                  e.preventDefault();
                  ctrl.close(true);
                }}
              />
              {dialog}
            </>
          ) : null}
        </div>
        {mounted && sheet ? (
          <>
            <Scrim
              className={styles.sheetScrim}
              closing={leaving}
              onPointerDown={(e) => {
                e.preventDefault();
                ctrl.close(true);
              }}
            />
            {dialog}
          </>
        ) : null}
        <div className={styles.ran}>
          <ResultNote
            toast={s.toast}
            undoLabel={t('data.commandMenus.undo')}
            onUndo={() => ctrl.undo()}
          />
        </div>
      </div>
      <LiveRegion key={s.announceN} role="status" message={s.announce} />
    </div>
  );

  function renderInner() {
    return (
      <>
        <CommandMenuSearch
          ref={inputRef}
          listId={listId}
          activeId={active}
          icon={<CmGl name="search" />}
          before={token}
          after={
            <FlatButton pill variant="tertiary" intent="neutral" size="xs" leftIcon={false} rightIcon={false} className={styles.cx} onClick={() => ctrl.close(true)}>
              {t('data.commandMenus.cancel')}
            </FlatButton>
          }
          aria-label={placeholder}
          placeholder={placeholder}
          value={s.q}
          onChange={(e) => ctrl.setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') return;
            const r = ctrl.key(keyOf(e));
            if (r !== 'none') e.preventDefault();
            if (r === 'stop') e.stopPropagation();
          }}
        />
        {above}
        <div className={styles.body}>
          <div
            key={bodyKey}
            className={clsx(styles.page, bodyDir !== 0 && styles.pageIn)}
            data-dir={bodyDir}
          >
            {children}
          </div>
        </div>
        <div className={styles.msgf} role="status">
          {note ? (
            <>
              <span className={styles.msg} key={note.id}>
                <span className={styles.msgTick} aria-hidden="true">
                  <CmGl name="tick" />
                </span>
                <b>{note.text}</b>
              </span>
              {note.undo ? (
                <>
                  <span className={styles.sp} />
                  <FlatButton
                    variant="soft"
                    size="xsm"
                    pill
                    leftIcon={false}
                    rightIcon={false}
                    onClick={() => ctrl.undoNote()}
                  >
                    {t('data.commandMenus.undo')}
                  </FlatButton>
                </>
              ) : null}
            </>
          ) : null}
        </div>
        <CommandMenuFooter
          className={styles.kf}
          hints={hints.map((h) => ({ keys: [...h.keys], label: h.label }))}
          endHints={[{ keys: ['esc'], label: t('data.commandMenus.close') }]}
        />
      </>
    );
  }
});
