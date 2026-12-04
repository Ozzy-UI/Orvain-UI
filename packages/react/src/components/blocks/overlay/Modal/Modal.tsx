import { forwardRef, useEffect, useId, useRef, type DialogHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { focusDialogInitial, trapFocus, type OverlayOpenChangeDetails } from '@orvain/utils';
import { useNativeClose } from './nativeClose';
import { useBackdropDismiss } from './backdropDismiss';
import { playExit } from '../../../../internal/exitAnimation';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { resolveInitialFocus, type InitialFocus } from './initialFocus';
import { CloseButton } from '../../../../internal/CloseButton';
import { DialogFooter } from '../../../../internal/DialogFooter';
import { ModalStatusIcon } from '../ModalStatusIcon';
import { Scrim } from '../../../Scrim';
import styles from '@orvain/styles/components/blocks/overlay/Modal/Modal.module.css';


/** Figma "Status Modals" Type axis — drives the 40×40 icon tile in the header. */
export type ModalTone = 'error' | 'warning' | 'success' | 'info';

/** Figma "Status Modals" Alignment axis — Left Content / Centered Content. */
export type ModalAlign = 'left' | 'center';

/** Figma "Modal Header [1.0]" Size axis — Medium (80) / Small (56). */
export type ModalHeaderSize = 'md' | 'sm';

/** Figma "Modal Footer [1.0]" Basic Fit (buttons hug their label) / Basic Stretch (buttons share the width). */
export type ModalFooterLayout = 'fit' | 'stretch';

/** Card width: sm 400 · md 480 · lg 640 · xl 880 (two-column record). Omitted: Figma's 440. */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

/** 'default' (Figma Status Modals: white card, 20px padding, ruled 72px footer that sizes its
 *  buttons) or 'status' (the blocks' status dialog: lifted card, 24px padding, 17/700 title,
 *  44px status tile, auto-height footer that leaves its buttons as they are). */
export type ModalLook = 'default' | 'status';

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
  /** Card width: 'sm' 400px, 'md' 480px, 'lg' 640px, 'xl' 880px (two-column record),
   *  always capped at the viewport minus 32px. Omitted: Figma's 440px. Set the width
   *  here, not through `className`. */
  size?: ModalSize;
  /** Icon buttons shown in the header just before the × (expand, open in a new tab, more).
   *  They take the ×'s box; give each an accessible name. */
  headerActions?: ReactNode;
  /** Small muted line above the title for breadcrumb or status context ("Project / In review"). */
  headerContext?: ReactNode;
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
  /** Shows the dialog inside its nearest positioned parent (a block's screen, a phone stage)
   *  instead of over the window: the Scrim and the card fill and size by that box. Focus is
   *  kept inside, Escape and a press on the scrim still ask to close. */
  contained?: boolean;
  /** Card look: 'default' (Figma Status Modals) or 'status' (the blocks' status dialog). */
  look?: ModalLook;
  /** With `contained`: under 520px of its container the card becomes a floating bottom sheet
   *  (8px from the edges, full width). */
  sheet?: boolean;
  /** Content drawn above the header inside the card (a fact the question is about). */
  lead?: ReactNode;
  /** Extra classes on the `<dialog>` root. The card width comes from `size`, not from here. */
  className?: string;
  children?: ReactNode;
}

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
      size,
      headerActions,
      headerContext,
      align = 'left',
      role = 'dialog',
      showCloseButton = true,
      dismissOnBackdrop = true,
      initialFocus,
      contained = false,
      look = 'default',
      sheet = false,
      lead,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLDialogElement | null>(null);
    const surfaceRef = useRef<HTMLDivElement | null>(null);
    const containedRef = useRef(contained);
    containedRef.current = contained;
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

    // Before paint, so a parent's layout effect (a block's shared-element entrance) meets the shown card.
    useIsomorphicLayoutEffect(() => {
      const el = internalRef.current;
      if (!el) return;
      if (open) {
        el.removeAttribute('data-closing');
        if (el.open) return;
        // Contained: shown in place (not the top layer), so it lays out in its parent.
        try { if (containedRef.current) el.show(); else el.showModal(); } catch { el.setAttribute('open', ''); }
        // showModal() would leave focus on the first focusable, usually the ×.
        focusDialogInitial(el, resolveInitialFocus(initialFocusRef.current));
        return;
      }
      if (!el.open) return;
      // Exit animation: native close() removes the dialog at once, so play
      // [data-closing] (surface + backdrop fade out) first, then close.
      return playExit(el, 'data-closing', () => closeNative(el), surfaceRef.current);
    }, [open, closeNative]);

    // Contained: not a top-layer modal, so keep Tab inside it here.
    useEffect(() => {
      const el = internalRef.current;
      if (!contained || !open || !el) return;
      return trapFocus(el);
    }, [contained, open]);

    // A press that starts and ends on the backdrop closes (Escape is the keyboard way).
    useBackdropDismiss(internalRef, () => requestClose('outside'), { enabled: dismissOnBackdrop });

    let leading: ReactNode = null;
    if (headerSize && (tone || icon)) {
      // Modal Header [1.0]: Modal Icons — 40px circle (Medium) or bare 24px glyph (Small).
      leading = <ModalStatusIcon type={tone ?? 'default'} container={headerSize === 'md'} icon={icon} />;
    } else if (tone) {
      // Status Modals tone tile (40px r12, or the status look's 44px r13).
      leading = <ModalStatusIcon type={tone} container shape="tile" look={look} icon={icon} data-part="icon" />;
    } else if (icon) {
      // Neutral Left Icon (Modal Icons Type=Default, Container=Yes).
      leading = <ModalStatusIcon type="default" container icon={icon} />;
    }

    const closeButton = showCloseButton ? (
      <CloseButton
        className={styles.closeBtn}
        size={headerSize ? '2xs' : 'xs'}
        glyph={16}
        onClick={() => requestClose('close')}
        data-dialog-close=""
      />
    ) : null;

    return (
      <dialog
        ref={setRef}
        role={role}
        aria-modal={contained ? true : undefined}
        className={clsx(
          styles.root,
          contained && styles.contained,
          look === 'status' && styles.status,
          contained && sheet && styles.sheet,
          align === 'center' && styles.centered,
          headerSize === 'md' && styles.headerMedium,
          headerSize === 'sm' && styles.headerSmall,
          size && styles[`size-${size}`],
          className,
        )}
        onClose={onNativeClose}
        onCancel={(e) => { e.preventDefault(); requestClose('escape'); }}
        onKeyDown={contained ? (e) => {
          // A dialog shown in place gets no cancel event from Escape.
          if (e.key !== 'Escape' || e.defaultPrevented) return;
          e.preventDefault();
          e.stopPropagation();
          requestClose('escape');
        } : undefined}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        {...rest}
      >
        {contained ? <Scrim className={styles.scrim} /> : null}
        {contained ? <div className={styles.place}>{surface()}</div> : surface()}
      </dialog>
    );

    function surface() {
      return (
        <div ref={surfaceRef} className={styles.surface} data-part="surface">
          {lead ? <div className={styles.lead} data-part="lead">{lead}</div> : null}
          <header className={styles.header} data-part="header">
            {leading}
            <div className={styles.text}>
              {headerContext ? <p className={styles.context}>{headerContext}</p> : null}
              <h2 id={titleId} className={styles.title} data-part="title">{title}</h2>
              {description ? <p id={descId} className={styles.desc} data-part="description">{description}</p> : null}
            </div>
            {headerActions ? (
              <div className={styles.headerActions}>
                {headerActions}
                {closeButton}
              </div>
            ) : closeButton}
          </header>
          {children ? <div className={styles.body} data-part="body">{children}</div> : null}
          {footer || footerStart || footerNote ? (
            <DialogFooter
              actions={footer}
              start={footerStart}
              note={footerNote}
              layout={footerLayout}
              rule
              stack
              look={look}
              sheet={contained && sheet}
            />
          ) : null}
        </div>
      );
    }
  },
);
Modal.displayName = 'Modal';
