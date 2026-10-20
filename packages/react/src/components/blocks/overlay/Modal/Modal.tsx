import { forwardRef, useEffect, useId, useRef, type DialogHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { focusDialogInitial, type OverlayOpenChangeDetails } from '@orvain/utils';
import { useNativeClose } from './nativeClose';
import { useBackdropDismiss } from './backdropDismiss';
import { playExit } from '../../../../internal/exitAnimation';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import { resolveInitialFocus, type InitialFocus } from './initialFocus';
import { IconBase } from '../../../Icon/IconBase';
import { iconInfoCircle, iconStatusError, iconStatusInfo, iconStatusSuccess, iconStatusWarning } from '@orvain/icons';
import { CloseButton } from '../../../../internal/CloseButton';
import { ModalStatusIcon } from '../ModalStatusIcon';
import styles from '@orvain/styles/components/blocks/overlay/Modal/Modal.module.css';


/** Figma "Status Modals" Type axis — drives the 40×40 icon tile in the header. */
export type ModalTone = 'error' | 'warning' | 'success' | 'info';

/** Figma "Status Modals" Alignment axis — Left Content / Centered Content. */
export type ModalAlign = 'left' | 'center';

/** Figma "Modal Header [1.0]" Size axis — Medium (80) / Small (56). */
export type ModalHeaderSize = 'md' | 'sm';

/** Figma "Modal Footer [1.0]" Basic Fit (buttons hug their label) / Basic Stretch (buttons share the width). */
export type ModalFooterLayout = 'fit' | 'stretch';

export interface ModalProps
  extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'onCancel' | 'onClose' | 'role' | 'open'> {
  /** Controlled open state — uses HTMLDialogElement.showModal() / close(). */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  /** Fires when the dialog asks to close, with why: `'close'` (×), `'escape'`
   *  or `'outside'` (backdrop). Wrappers with a Cancel button report `'cancel'`. */
  onOpenChange?: (open: boolean, details: OverlayOpenChangeDetails) => void;
  /** Title shown in the header. Required for a11y. */
  title: ReactNode;
  /** Optional description below the title. Linked to the dialog via aria-describedby. */
  description?: ReactNode;
  /** Footer slot — typically action buttons (right-aligned). */
  footer?: ReactNode;
  /** Footer start slot — e.g. a "Don't show it again" Checkbox, pinned left of the actions. */
  footerStart?: ReactNode;
  /** Figma Modal Footer Type=Information — short note with an info-circle glyph at the footer start. */
  footerNote?: ReactNode;
  /** Figma Modal Footer Basic Fit ('fit', default) or Basic Stretch ('stretch': actions share the footer width). */
  footerLayout?: ModalFooterLayout;
  /** Status tone — renders Figma's 40×40 icon tile before the title. No tile when omitted. */
  tone?: ModalTone;
  /** Replaces the tone's default glyph inside the icon tile (20px). Without `tone` it renders
   *  Figma's neutral Left Icon (Modal Icons Type=Default). */
  icon?: ReactNode;
  /** Opts into the Figma "Modal Header [1.0]" layout: 'md' (title + description, 40px
   *  circle icon) or 'sm' (title only, bare 24px icon), with a bottom rule. Omit for the
   *  Status Modals layout (default). */
  headerSize?: ModalHeaderSize;
  /** Header layout — 'left' (Figma Left Content, default) or 'center' (Centered Content). */
  align?: ModalAlign;
  /** ARIA role. Use 'alertdialog' for questions that need an explicit answer. Defaults to 'dialog'. */
  role?: 'dialog' | 'alertdialog';
  /** Show a close (×) button in the header. Defaults to true. */
  showCloseButton?: boolean;
  /** Allow backdrop-click to close. Defaults to true. */
  dismissOnBackdrop?: boolean;
  /** Where focus goes on open: a ref, an element, or a CSS selector inside the dialog.
   *  Defaults to the first form field, else the first control other than the ×, else
   *  the dialog itself (WAI-ARIA APG dialog pattern). */
  initialFocus?: InitialFocus;
  children?: ReactNode;
}

/* Status glyphs: the website's 1.5px outline icons (approved website-blocks
   change; Figma draws filled glyphs). Colour comes from the tile's `color`. */
const TONE_ICON: Record<ModalTone, ReactNode> = {
  error: <IconBase icon={iconStatusError} size={20} />,
  warning: <IconBase icon={iconStatusWarning} size={20} />,
  success: <IconBase icon={iconStatusSuccess} size={20} />,
  info: <IconBase icon={iconStatusInfo} size={20} />,
};

export const Modal = forwardRef<HTMLDialogElement, ModalProps>(
  (
    {
      open: openProp,
      defaultOpen,
      onOpenChange,
      title,
      description,
      footer,
      footerStart,
      footerNote,
      footerLayout = 'fit',
      tone,
      icon,
      headerSize,
      align = 'left',
      role = 'dialog',
      showCloseButton = true,
      dismissOnBackdrop = true,
      initialFocus,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLDialogElement | null>(null);
    // Per-instance id. A hardcoded id collided across every dialog on the page
    // (browsers keep <dialog> mounted while closed), so aria-labelledby
    // resolved to whichever <h2 id="ods-dialog-title"> was first in DOM order.
    const uid = useId();
    const titleId = `ods-dialog-title-${uid}`;
    const descId = `ods-dialog-desc-${uid}`;
    const [open, requestClose] = useOverlayOpen({ open: openProp, defaultOpen, onOpenChange, name: 'Modal' });
    const { close: closeNative, onNativeClose } = useNativeClose(() => requestClose('close'));
    // Read when the dialog opens; a new ref or selector must not re-run the open effect.
    const initialFocusRef = useRef(initialFocus);
    initialFocusRef.current = initialFocus;
    const setRef = (node: HTMLDialogElement | null) => {
      internalRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLDialogElement | null>).current = node;
    };

    useEffect(() => {
      const el = internalRef.current;
      if (!el) return;
      if (open) {
        el.removeAttribute('data-closing');
        if (el.open) return;
        try { el.showModal(); } catch { el.setAttribute('open', ''); }
        // showModal() would leave focus on the first focusable, usually the ×.
        focusDialogInitial(el, resolveInitialFocus(initialFocusRef.current));
        return;
      }
      if (!el.open) return;
      // Exit animation: native close() removes the dialog at once, so play
      // [data-closing] (surface + backdrop fade out) first, then close.
      return playExit(el, 'data-closing', () => closeNative(el), el.firstElementChild);
    }, [open, closeNative]);

    // A press that starts and ends on the backdrop closes (Escape is the keyboard way).
    useBackdropDismiss(internalRef, () => requestClose('outside'), { enabled: dismissOnBackdrop });

    let leading: ReactNode = null;
    if (headerSize && (tone || icon)) {
      // Modal Header [1.0]: Modal Icons — 40px circle (Medium) or bare 24px glyph (Small).
      leading = <ModalStatusIcon type={tone ?? 'default'} container={headerSize === 'md'} icon={icon} />;
    } else if (tone) {
      leading = (
        <span className={styles.icon} data-tone={tone} aria-hidden="true">
          {icon ?? TONE_ICON[tone]}
        </span>
      );
    } else if (icon) {
      // Neutral Left Icon (Modal Icons Type=Default, Container=Yes).
      leading = <ModalStatusIcon type="default" container icon={icon} />;
    }

    return (
      <dialog
        ref={setRef}
        role={role}
        className={clsx(
          styles.root,
          align === 'center' && styles.centered,
          headerSize === 'md' && styles.headerMedium,
          headerSize === 'sm' && styles.headerSmall,
          className,
        )}
        onClose={onNativeClose}
        onCancel={(e) => { e.preventDefault(); requestClose('escape'); }}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        {...rest}
      >
        <div className={styles.surface}>
          <header className={styles.header}>
            {leading}
            <div className={styles.text}>
              <h2 id={titleId} className={styles.title}>{title}</h2>
              {description ? <p id={descId} className={styles.desc}>{description}</p> : null}
            </div>
            {showCloseButton ? (
              <CloseButton
                className={styles.closeBtn}
                size={headerSize ? '2xs' : 'xs'}
                glyph={16}
                onClick={() => requestClose('close')}
                data-dialog-close=""
              />
            ) : null}
          </header>
          {children ? <div className={styles.body}>{children}</div> : null}
          {footer || footerStart || footerNote ? (
            <footer
              className={clsx(
                styles.footer,
                footerLayout === 'stretch' && styles.footerStretch,
                (footerStart || footerNote) && styles.footerTyped,
              )}
            >
              {footerStart || footerNote ? (
                <div className={styles.footerStart}>
                  {footerNote ? (
                    <span className={styles.footerNote}>
                      <IconBase icon={iconInfoCircle} size={16} className={styles.footerNoteIcon} />
                      {footerNote}
                    </span>
                  ) : null}
                  {footerStart}
                </div>
              ) : null}
              {footer}
            </footer>
          ) : null}
        </div>
      </dialog>
    );
  },
);
Modal.displayName = 'Modal';
