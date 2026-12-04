import { forwardRef, useEffect, useId, useRef, useState, type DialogHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { focusDialogInitial, trapFocus, type OverlayOpenChangeDetails } from '@orvain/utils';
import { useNativeClose } from '../Modal/nativeClose';
import { useBackdropDismiss } from '../Modal/backdropDismiss';
import { playExit } from '../../../../internal/exitAnimation';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import { resolveInitialFocus, type InitialFocus } from '../Modal/initialFocus';
import { CloseButton } from '../../../../internal/CloseButton';
import { DialogFooter } from '../../../../internal/DialogFooter';
import { IconTile } from '../../../IconTile';
import { Scrim } from '../../../Scrim';
import styles from '@orvain/styles/components/blocks/overlay/Drawer/Drawer.module.css';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
/** Figma "Drawer Header [1.0]" Size axis — Small (title only, 64px) / Large (title + description). */
export type DrawerHeaderSize = 'sm' | 'lg';
/** Figma "Drawer Footer [1.0]" Basic Fit (buttons hug their label) / Basic Stretch (buttons share the width). */
export type DrawerFooterLayout = 'fit' | 'stretch';
/** Panel width for left/right drawers: sm 400 (forms) · md 480 · lg 560 (records) · xl 720 (record with activity). */
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';
/** 'docked' (flush to its edge, default) or 'floating' (inset rounded card; docked under 768px).
 *  With side="bottom", 'floating' is the bottom sheet at every width: 8px inset, radius 20,
 *  as tall as its content. */
export type DrawerAppearance = 'docked' | 'floating';

export interface DrawerProps
  extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'onCancel' | 'onClose' | 'open'> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  /** Fires when the drawer asks to close, with why: `'close'` (×), `'escape'` or `'outside'` (backdrop). */
  onOpenChange?: (open: boolean, details: OverlayOpenChangeDetails) => void;
  title?: ReactNode;
  /** Shown under the title (Figma Size=Large). Linked to the drawer via aria-describedby. */
  description?: ReactNode;
  /** Footer actions slot — typically Cancel / Continue buttons (right-aligned). */
  footer?: ReactNode;
  /** Footer start slot — Figma Drawer Footer Checkbox / Toggle / Stepper / Link Button content, pinned left of the actions. */
  footerStart?: ReactNode;
  /** Figma Drawer Footer Type=Information — short note with an info-circle glyph at the footer start. */
  footerNote?: ReactNode;
  /** Figma Drawer Footer Basic Fit ('fit', default) or Basic Stretch ('stretch': actions share the footer width). */
  footerLayout?: DrawerFooterLayout;
  /** Figma Drawer Header Size. Defaults to 'lg' when a description is given, else 'sm'. */
  headerSize?: DrawerHeaderSize;
  /** Figma Drawer Header Type=Left Icon — a 24px glyph (Small) or a 48px key-icon circle (Large). Decorative. */
  icon?: ReactNode;
  /** Figma Fancy=Yes — adds the soft drop shadow to the Large Left Icon circle. */
  fancy?: boolean;
  side?: DrawerSide;
  /** Panel width for left/right drawers: 'sm' 400px, 'md' 480px, 'lg' 560px, 'xl' 720px,
   *  always capped at the viewport and full width under 768px. Omitted: 420px on tablets,
   *  560px on desktop. Set the width here, not through `className`. */
  size?: DrawerSize;
  /** 'docked' (default) sits flush to its edge; 'floating' sits 12px (16px from 1024px)
   *  from the top, bottom and its edge as a rounded, bordered card. Docked under 768px. */
  appearance?: DrawerAppearance;
  /** Icon buttons shown in the header just before the × (expand, open in a new tab, more).
   *  They take the ×'s 24px box; give each an accessible name. */
  headerActions?: ReactNode;
  /** Small muted line above the title for breadcrumb or status context ("Project / In review"). */
  headerContext?: ReactNode;
  showCloseButton?: boolean;
  dismissOnBackdrop?: boolean;
  /** Where focus goes on open: a ref, an element, or a CSS selector inside the drawer.
   *  Defaults to the first form field, else the first control other than the ×, else
   *  the drawer itself (WAI-ARIA APG dialog pattern). */
  initialFocus?: InitialFocus;
  /** Shows the drawer inside its nearest positioned parent (a block's screen, a phone stage)
   *  instead of over the window: the Scrim and the panel fill and size by that box. Focus is
   *  kept inside, Escape and a press on the scrim still ask to close. */
  contained?: boolean;
  /** A 36×4 grabber at the top of the panel (bottom sheets). Decorative. */
  handle?: boolean;
  /** Extra classes on the `<dialog>` root. The panel width comes from `size`, not from here. */
  className?: string;
  children?: ReactNode;
}

export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(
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
      headerSize,
      icon,
      fancy = false,
      side = 'right',
      size: panelSize,
      appearance = 'docked',
      headerActions,
      headerContext,
      showCloseButton = true,
      dismissOnBackdrop = true,
      initialFocus,
      contained = false,
      handle = false,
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
    const [open, requestClose] = useOverlayOpen({ open: openProp, defaultOpen, onOpenChange, name: 'Drawer' });
    const { close: closeNative, onNativeClose } = useNativeClose(() => requestClose('close'));
    // Read when the drawer opens; a new ref or selector must not re-run the open effect.
    const initialFocusRef = useRef(initialFocus);
    initialFocusRef.current = initialFocus;
    const setRef = (node: HTMLDialogElement | null) => {
      internalRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLDialogElement | null>).current = node;
    };

    // Contained: the dialog renders [open] from the commit that opens it until its exit
    // ends, so its content is laid out (and can measure or take focus) in its own effects.
    const [exiting, setExiting] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);
    if (prevOpen !== open) {
      setPrevOpen(open);
      setExiting(!open && contained);
    }

    useEffect(() => {
      const el = internalRef.current;
      if (!el) return;
      if (open) {
        el.removeAttribute('data-closing');
        if (containedRef.current) {
          // Shown in place (not the top layer), so it lays out in its parent. Content
          // that already put focus inside keeps it.
          if (!el.open) el.setAttribute('open', '');
          if (!el.contains(document.activeElement)) focusDialogInitial(el, resolveInitialFocus(initialFocusRef.current));
          return;
        }
        if (el.open) return;
        try { el.showModal(); } catch { el.setAttribute('open', ''); }
        focusDialogInitial(el, resolveInitialFocus(initialFocusRef.current));
        return;
      }
      if (!el.open) return;
      // Exit animation (same as Dialog): slide the panel out and fade the
      // backdrop under [data-closing], then close.
      return playExit(el, 'data-closing', () => { closeNative(el); setExiting(false); }, surfaceRef.current);
    }, [open, closeNative]);

    // Contained: not a top-layer modal, so keep Tab inside it here.
    useEffect(() => {
      const el = internalRef.current;
      if (!contained || !open || !el) return;
      return trapFocus(el);
    }, [contained, open]);

    // A press that starts and ends on the backdrop closes (Escape is the keyboard way).
    useBackdropDismiss(internalRef, () => requestClose('outside'), { enabled: dismissOnBackdrop });

    // Per-instance id — a Drawer with a title is announced by name; a Drawer
    // without one falls back to a static aria-label so it isn't announced as
    // just "dialog".
    const uid = useId();
    const titleId = `ods-drawer-title-${uid}`;
    const descId = `ods-drawer-desc-${uid}`;
    const ariaLabel = !title ? (typeof description === 'string' ? description : 'Drawer') : undefined;
    const size: DrawerHeaderSize = headerSize ?? (description ? 'lg' : 'sm');
    return (
      <dialog
        ref={setRef}
        open={contained && (open || exiting) ? true : undefined}
        aria-modal={contained ? true : undefined}
        className={clsx(
          styles.root,
          contained && styles.contained,
          styles[`side-${side}`],
          panelSize && styles[`size-${panelSize}`],
          appearance === 'floating' && styles.floating,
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
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={title && description ? descId : undefined}
        aria-label={ariaLabel}
        {...rest}
      >
        {contained ? <Scrim className={styles.scrim} /> : null}
        <div ref={surfaceRef} className={styles.surface} data-part="surface">
          {handle ? <span className={styles.handle} aria-hidden="true" data-part="handle" /> : null}
          {(title || showCloseButton || headerActions || headerContext) ? (
            <header className={clsx(styles.header, size === 'lg' && styles.headerLarge)} data-part="header">
              {icon ? (
                // Figma Key Icons [1.0] through IconTile: Small = bare 24px glyph,
                // Large = Stroke × Large (48px circle); Fancy=No drops the shadow.
                <IconTile
                  appearance={size === 'lg' ? 'outline' : 'bare'}
                  size="lg"
                  className={clsx(styles.leadIcon, size === 'lg' && !fancy && styles.leadIconFlat)}
                >
                  {icon}
                </IconTile>
              ) : null}
              <div className={styles.text}>
                {headerContext ? <p className={styles.context}>{headerContext}</p> : null}
                {title ? <h2 id={titleId} className={styles.title}>{title}</h2> : null}
                {description ? <p id={descId} className={styles.desc}>{description}</p> : null}
              </div>
              {headerActions ? (
                <div className={styles.headerActions}>
                  {headerActions}
                  {showCloseButton ? (
                    <CloseButton size="2xs" glyph={16} onClick={() => requestClose('close')} data-dialog-close="" />
                  ) : null}
                </div>
              ) : showCloseButton ? (
                <CloseButton size="2xs" glyph={16} onClick={() => requestClose('close')} data-dialog-close="" />
              ) : null}
            </header>
          ) : null}
          <div className={styles.body} data-part="body">{children}</div>
          {footer || footerStart || footerNote ? (
            <DialogFooter actions={footer} start={footerStart} note={footerNote} layout={footerLayout} />
          ) : null}
        </div>
      </dialog>
    );
  },
);
Drawer.displayName = 'Drawer';
