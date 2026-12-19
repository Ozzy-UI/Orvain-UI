import {
  Children,
  type ButtonHTMLAttributes,
  type Ref,
  forwardRef,
  Fragment,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { iconCheck01, iconChevronDown, type IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';

/** `bordered`: one face with a hairline around it, cells joined edge to edge. `tray`: a filled tray with padding, holding round cells. `separated`: each cell is its own outlined pill, a gap apart, wrapping; a cell that is on gets a tick. */
export type ButtonGroupLook = 'bordered' | 'tray' | 'separated';
/** Cell height in px, on the button ladder. */
export type ButtonGroupSize = 24 | 28 | 32 | 36 | 40 | 44;
/** Colour of a `tray`: `grey` (default), `white` (with a hairline), `dark` (the inverse surface: ink in light mode, white in dark mode), `ink` (dark in both themes) or `glass` (translucent, blurred, over a photo). */
export type ButtonGroupTone = 'grey' | 'white' | 'dark' | 'ink' | 'glass';
/** `rounded` (default): the button radius. `round`: fully round ends (a pill). */
export type ButtonGroupCorners = 'rounded' | 'round';
/** `none` (default): every cell is an action. `single`: one cell is on at a time. `multi`: each cell toggles. */
export type ButtonGroupSelection = 'none' | 'single' | 'multi';
/** Colour of a cell that is on: `neutral` (default, the group's own face) or `brand` (a brand tint with brand text). */
export type ButtonGroupSelectedTone = 'neutral' | 'brand';

export interface ButtonGroupItem {
  value: string;
  label?: string | undefined;
  /** Glyph before the label, or alone (give the item an `aria-label` then). `renderItem` replaces it. */
  icon?: IconSource | undefined;
  'aria-label'?: string | undefined;
  /** Extra words read after the cell's name (`aria-description`), e.g. "Monday" for a cell that shows "M". */
  description?: string | undefined;
  disabled?: boolean | undefined;
  /** Shortcut announced with the cell (`aria-keyshortcuts`), e.g. `Meta+B`. */
  keyshortcuts?: string | undefined;
  /** The cell opens a menu: a chevron after the label that turns over while the menu is open (`expanded`). */
  menu?: boolean | undefined;
  /** The kind of popup the cell opens (`aria-haspopup`), e.g. `listbox` or `dialog`; the cell then reports `aria-expanded` from `expanded`. Without `menu` it adds no chevron. */
  haspopup?: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid' | undefined;
  /** A square icon cell (an item with an `icon` and no `label` is square already; use this for custom content). */
  square?: boolean | undefined;
  /** Extra attributes for the cell's button, for example a menu trigger's ref and handlers. */
  buttonProps?: (ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) | undefined;
}

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Accessible name of the group. Leave it out only where the cells' own names say enough (a toolbar's groups). */
  label?: string | undefined;
  /** The cells. Leave it out to put your own buttons in `children`. */
  items?: readonly ButtonGroupItem[] | undefined;
  /** Your own cells: plain `<button>`s (styled as cells; add `data-square` for a square one), or with `ownButtons` Flat Buttons and Icon Buttons. */
  children?: ReactNode;
  /** Default `bordered`. */
  look?: ButtonGroupLook | undefined;
  /** Cell height. Default 36. */
  size?: ButtonGroupSize | undefined;
  /** Colour of a `tray`. Default `grey`. */
  tone?: ButtonGroupTone | undefined;
  /** Hairlines between the cells. Default on for `bordered`, off for `tray`. */
  dividers?: boolean | undefined;
  /** Default `rounded`. */
  corners?: ButtonGroupCorners | undefined;
  selection?: ButtonGroupSelection | undefined;
  /** The value (`single`) or values (`multi`) that are on. */
  value?: string | readonly string[] | undefined;
  /** Colour of the cells that are on. Default `neutral`. */
  selectedTone?: ButtonGroupSelectedTone | undefined;
  /** `tray` only: the cells sit edge to edge as one strip (no gap, square inner corners) on a rounded tray. */
  joined?: boolean | undefined;
  /** Called with the next value (`single`) or values (`multi`). */
  onValueChange?: ((value: string | string[]) => void) | undefined;
  /** A cell was pressed (every selection mode). */
  onPress?: ((value: string) => void) | undefined;
  /** The `menu` item whose menu is open. */
  expanded?: string | undefined;
  /** Stretches across its row; the cells share the width. */
  full?: boolean | undefined;
  /** Every cell is a square icon cell. */
  iconOnly?: boolean | undefined;
  /** A split button: the main action, then a narrow last cell that opens a menu. */
  split?: boolean | undefined;
  /**
   * `children` are your own Flat Buttons and Icon Buttons: they keep their own look and the
   * group draws only the tray (and the dividers between them).
   */
  ownButtons?: boolean | undefined;
  /** Replaces a cell's content. */
  renderItem?: ((item: ButtonGroupItem, pressed: boolean) => ReactNode) | undefined;
}

/** Children with fragments read through and empty ones dropped, so dividers land between real buttons. */
function flatten(nodes: ReactNode): ReactNode[] {
  return Children.toArray(nodes).flatMap((n) =>
    isValidElement<{ children?: ReactNode }>(n) && n.type === Fragment
      ? flatten(n.props.children)
      : [n],
  );
}

/**
 * ButtonGroup — buttons joined into one unit: a bordered group (Day | Week | Month, a split
 * button) or a tray of round cells (‹ Today ›, hover actions). Its cells come from `items`, or
 * are your own buttons. With `selection`, the cells are toggles (`aria-pressed`).
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  {
    label,
    items,
    children,
    look = 'bordered',
    size = 36,
    tone = 'grey',
    dividers,
    corners = 'rounded',
    selection = 'none',
    selectedTone = 'neutral',
    joined = false,
    value,
    onValueChange,
    onPress,
    expanded,
    full = false,
    iconOnly = false,
    split = false,
    ownButtons = false,
    renderItem,
    className,
    ...rest
  },
  ref,
) {
  const showDividers = dividers ?? look === 'bordered';
  const on: readonly string[] =
    value === undefined ? [] : typeof value === 'string' ? [value] : value;
  const tray = look === 'tray';
  const separated = look === 'separated';

  const press = (it: ButtonGroupItem) => {
    if (it.disabled) return;
    onPress?.(it.value);
    if (selection === 'single') onValueChange?.(it.value);
    else if (selection === 'multi')
      onValueChange?.(on.includes(it.value) ? on.filter((v) => v !== it.value) : [...on, it.value]);
  };

  let body: ReactNode;
  if (items) {
    body = items.map((it) => {
      const pressed = on.includes(it.value);
      return (
        // eslint-disable-next-line jsx-a11y/role-supports-aria-props -- aria-description is global in ARIA 1.3; the plugin's role data predates it
        <button
          key={it.value}
          type="button"
          aria-pressed={selection === 'none' ? undefined : pressed}
          aria-label={it['aria-label']}
          aria-description={it.description}
          aria-keyshortcuts={it.keyshortcuts}
          data-item={it.value}
          aria-haspopup={it.haspopup ?? (it.menu ? 'menu' : undefined)}
          aria-expanded={it.menu || it.haspopup ? expanded === it.value : undefined}
          aria-disabled={it.disabled || undefined}
          data-square={it.square || (Boolean(it.icon) && !it.label && !renderItem) || undefined}
          onClick={() => press(it)}
          {...it.buttonProps}
        >
          {separated && selection !== 'none' ? (
            <IconBase icon={iconCheck01} size={16} className={styles.tick} />
          ) : null}
          {renderItem ? (
            renderItem(it, pressed)
          ) : (
            <>
              {it.icon ? <IconBase icon={it.icon} size={16} /> : null}
              {it.label}
            </>
          )}
          {it.menu ? <IconBase icon={iconChevronDown} size={16} className={styles.chev} /> : null}
        </button>
      );
    });
  } else if (ownButtons && showDividers) {
    body = flatten(children).map((k, i) => (
      <Fragment key={i}>
        {i ? <span className={styles.divider} aria-hidden="true" /> : null}
        {k}
      </Fragment>
    ));
  } else body = children;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={clsx(
        styles.root,
        styles[`size${size}`],
        tray ? styles.tray : separated ? styles.separated : styles.bordered,
        tray && tone === 'grey' && styles.toneGrey,
        tray && tone === 'white' && styles.toneWhite,
        tray && tone === 'dark' && styles.toneDark,
        tray && tone === 'ink' && styles.toneInk,
        tray && tone === 'glass' && styles.toneGlass,
        corners === 'round' && styles.round,
        tray && joined && styles.joined,
        selectedTone === 'brand' && styles.onBrand,
        full && styles.full,
        !ownButtons && styles.cells,
        showDividers && styles.dividers,
        iconOnly && styles.iconOnly,
        split && styles.split,
        className,
      )}
      {...rest}
    >
      {body}
    </div>
  );
});
