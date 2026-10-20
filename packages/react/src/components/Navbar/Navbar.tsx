import { forwardRef, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '../Avatar';
import { FlatTertiaryButton } from '../FlatTertiaryButton';
import { IconBase } from '../Icon/IconBase';
import { iconClose, iconKbdChevronDown, iconMenu } from '@orvain/icons';
import { SkeuomorphicButton } from '../SkeuomorphicButton';
import { NavbarMega, type NavbarMegaMenu } from './NavbarMega';
import { NavbarMenu, type NavbarMenuItem } from './NavbarMenu';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';


/** Figma "🌟 Style": v1 = Marketing navbar (logo, centred menus, actions),
 *  v2 = Compact navbar (boxed 800px card; the logo shows once it collapses). */

/** A px custom property read from an element's computed style. */
function cssPx(el: Element, name: string, fallback: number): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isNaN(v) ? fallback : v;
}
export type NavbarVariant = 'v1' | 'v2';

export type { NavbarMenuItem };
export type {
  NavbarMegaMenu,
  NavbarMegaColumn,
  NavbarMegaLink,
  NavbarMegaTone,
  NavbarMegaFooter,
  NavbarMegaFooterLink,
  NavbarMegaFooterAction,
} from './NavbarMega';

/** A top-level entry. With `menu` it becomes a menu button (▾), with `mega` a
 *  disclosure button opening a mega-menu panel; otherwise a link. */
export interface NavbarItem {
  label: string;
  href?: string;
  /** Marks the current page (`aria-current="page"`). */
  current?: boolean;
  /** Low priority: hidden from the bar when it narrows (v1 below 860px,
   *  v2 below 760px), as the site drops "Home" / "Talk to sales". */
  secondary?: boolean;
  /** Simple single-column menu (APG menu button). */
  menu?: NavbarMenuItem[];
  /** Mega-menu panel (APG disclosure navigation). Wins over `menu`. */
  mega?: NavbarMegaMenu;
}

/** A right-side action (Figma "Main Actions States [1.0]"). */
export interface NavbarAction {
  label: string;
  /** primary = brand Skeuomorphic ("Sign up"), secondary = neutral Skeuomorphic
   *  ("Log in" v2), tertiary = Flat Tertiary ("Log in" v1, hidden below 860px). */
  variant: 'primary' | 'secondary' | 'tertiary';
  href?: string;
  onClick?: () => void;
}

/** Figma "State=Signed in": avatar + label + chevron, opening an account menu. */
export interface NavbarAccount {
  label: string;
  avatarSrc?: string;
  menu: NavbarMenuItem[];
}

export interface NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  variant?: NavbarVariant;
  /** Replaces the default logo (mark + `brandName`). v1 always; v2 once the bar collapses. */
  logo?: ReactNode;
  /** Wordmark next to the default logo mark. */
  brandName?: string;
  /** Logo mark image (rounded square) shown before `brandName`. No mark when unset. */
  logoSrc?: string;
  /** Makes the default logo a home link, named "`brandName` home". */
  logoHref?: string;
  items?: NavbarItem[];
  /** Right-side actions (signed out). Ignored when `account` is set. */
  actions?: NavbarAction[];
  /** Signed-in account button; replaces `actions`. */
  account?: NavbarAccount;
}

/* Figma Icons/arrow-down — same glyph as the registry's 16-grid `kbd-chevron-down`. */
const MenuChevron = (
  <IconBase icon={iconKbdChevronDown} size={16} strokeWidth={1 /* Button/Icon/Icon Weight */} className={styles.chevron} />
);
const AccountChevron = (
  /* 28px slot, Button/Icon/Icon Weight 1.5 → 1.5 × 16/28 in the 16-unit box */
  <IconBase icon={iconKbdChevronDown} size={28} strokeWidth={0.857} className={styles.chevron} />
);
/* ≡ and × stacked; CSS morphs one into the other on aria-expanded. */
const ToggleGlyphs = (
  <span className={styles.toggleGlyphs}>
    <IconBase icon={iconMenu} size={20} className={styles.toggleGlyph} />
    <IconBase icon={iconClose} size={20} className={styles.toggleGlyph} />
  </span>
);

const ACCOUNT_KEY = '__account';
const SHEET_ACCOUNT_KEY = '__sheet-account';

export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  (
    {
      variant = 'v1',
      logo,
      brandName,
      logoSrc,
      logoHref,
      items = [],
      actions = [],
      account,
      className,
      'aria-label': ariaLabel = 'Main',
      ...rest
    },
    ref,
  ) => {
    const uid = useId();
    const [openKey, setOpenKey] = useState<string | null>(null);
    const toggle = (key: string) => (open: boolean) => setOpenKey((cur) => (open ? key : cur === key ? null : cur));

    /* Collapsed bar: the menus and actions move into a sheet under it
       (APG disclosure: the menu button controls the sheet). */
    const [sheetOpen, setSheetOpen] = useState(false);
    const [sheetGroup, setSheetGroup] = useState<string | null>(null);
    const sheetId = `${uid}-sheet`;
    const navRef = useRef<HTMLElement | null>(null);
    const sheetRef = useRef<HTMLDivElement | null>(null);
    // The sheet hangs under the bar, as wide as it, in the top layer.
    useFloating({
      open: sheetOpen,
      anchor: navRef,
      floating: sheetRef,
      flip: false,
      measure: (sheet) => ({ offset: cssPx(sheet, '--orvain-navbar-sheet-offset', 8) }),
    });
    const toggleRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
    const closeSheet = (refocus = false) => {
      setSheetOpen(false);
      setSheetGroup(null);
      if (refocus) toggleRef.current?.focus();
    };
    useDismiss({
      open: sheetOpen,
      ignore: [navRef],
      onDismiss: (reason) => closeSheet(reason === 'escape'),
    });

    const setRefs = (node: HTMLElement | null) => {
      navRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    const renderAction = (a: NavbarAction, inSheet = false) => {
      const onClick = a.onClick || inSheet ? () => { a.onClick?.(); if (inSheet) closeSheet(); } : undefined;
      const link = a.href !== undefined ? ({ as: 'a', href: a.href } as const) : {};
      if (a.variant === 'tertiary') {
        return (
          <FlatTertiaryButton key={a.label} {...link} size="lg" label={a.label} leftIcon={false} rightIcon={false} className={styles.tertiary} {...(onClick && { onClick })} />
        );
      }
      return (
        <SkeuomorphicButton
          key={a.label}
          {...link}
          variant={a.variant}
          intent={a.variant === 'primary' ? 'brand' : 'neutral'}
          label={a.label}
          leftIcon={false}
          rightIcon={false}
          className={styles.skeuo}
          {...(onClick && { onClick })}
        />
      );
    };

    const renderAccount = (key: string) =>
      account ? (
        <NavbarMenu
          as="div"
          className={styles.account}
          align="end"
          items={account.menu}
          open={openKey === key}
          onOpenChange={toggle(key)}
          trigger={(p) => (
            <SkeuomorphicButton
              {...p}
              variant="secondary"
              intent="neutral"
              leftIcon={false}
              swapRightIcon={AccountChevron}
              className={clsx(styles.skeuo, styles.accountBtn)}
            >
              <span className={styles.accountLabel}>
                <Avatar size={24} {...(account.avatarSrc ? { variant: 'memoji', src: account.avatarSrc } : { variant: 'icon' })} />
                {account.label}
              </span>
            </SkeuomorphicButton>
          )}
        />
      ) : null;

    /* One sheet row: a link (href) or an action (onSelect); both close the sheet. */
    const sheetRow = (key: string, label: string, href?: string, onSelect?: () => void, current?: boolean) => {
      const onClick = () => { onSelect?.(); closeSheet(); };
      const common = { size: 'sm', label, leftIcon: false, rightIcon: false, className: styles.sheetRow, onClick } as const;
      return (
        <li key={key}>
          {href !== undefined || !onSelect ? (
            <FlatTertiaryButton as="a" {...(href !== undefined && { href })} aria-current={current ? 'page' : undefined} {...common} />
          ) : (
            <FlatTertiaryButton {...common} />
          )}
        </li>
      );
    };

    const sheetGroupRows = (item: NavbarItem) =>
      item.mega
        ? item.mega.columns.flatMap((col, ci) => col.links.map((l, li) => sheetRow(`${ci}-${li}`, l.label, l.href, l.onSelect)))
        : (item.menu ?? []).map((m, mi) => sheetRow(String(mi), m.label, m.href, m.onSelect));

    const defaultLogo = (
      <>
        {logoSrc && <img className={styles.mark} src={logoSrc} alt="" />}
        <span className={styles.wordmark}>{brandName}</span>
      </>
    );

    return (
      <nav ref={setRefs} aria-label={ariaLabel} className={clsx(styles.root, styles[variant], className)} {...rest}>
        <div className={styles.bar}>
          <div className={styles.logo}>
            {logo ??
              (logoHref !== undefined ? (
                <a className={clsx(styles.brand, styles.brandLink)} href={logoHref} aria-label={brandName ? `${brandName} home` : 'Home'}>
                  {defaultLogo}
                </a>
              ) : (
                <span className={styles.brand}>{defaultLogo}</span>
              ))}
          </div>

          <ul className={styles.items}>
            {items.map((item) => {
              const itemClass = clsx(styles.item, item.secondary && styles.secondary);
              return item.mega ? (
                <NavbarMega
                  key={item.label}
                  className={itemClass}
                  label={item.label}
                  mega={item.mega}
                  open={openKey === item.label}
                  instant={openKey !== null && openKey !== item.label}
                  onOpenChange={toggle(item.label)}
                />
              ) : item.menu ? (
                <NavbarMenu
                  key={item.label}
                  className={itemClass}
                  items={item.menu}
                  open={openKey === item.label}
                  onOpenChange={toggle(item.label)}
                  trigger={(p) => (
                    <FlatTertiaryButton {...p} size="sm" label={item.label} leftIcon={false} swapRightIcon={MenuChevron} className={styles.itemBtn} />
                  )}
                />
              ) : (
                <li key={item.label} className={itemClass}>
                  <FlatTertiaryButton
                    as="a"
                    {...(item.href !== undefined && { href: item.href })}
                    size="sm"
                    label={item.label}
                    leftIcon={false}
                    rightIcon={false}
                    aria-current={item.current ? 'page' : undefined}
                    className={styles.itemBtn}
                  />
                </li>
              );
            })}
          </ul>

          <div className={styles.actions}>{account ? renderAccount(ACCOUNT_KEY) : actions.map((a) => renderAction(a))}</div>

          {/* Shown once the bar collapses (container query). */}
          <div className={styles.menuToggle}>
            <FlatTertiaryButton
              ref={toggleRef}
              onlyIcon
              aria-label={sheetOpen ? 'Close menu' : 'Open menu'}
              size="sm"
              swapLeftIcon={ToggleGlyphs}
              aria-expanded={sheetOpen}
              aria-controls={sheetId}
              onClick={() => (sheetOpen ? closeSheet() : setSheetOpen(true))}
            />
          </div>
        </div>

        <div ref={sheetRef} id={sheetId} className={clsx(floatingClass, styles.sheet)} hidden={!sheetOpen}>
          <ul className={styles.sheetList}>
            {items.map((item) => {
              if (!item.mega && !item.menu) return sheetRow(item.label, item.label, item.href, undefined, item.current);
              const expanded = sheetGroup === item.label;
              const subId = `${uid}-sheet-${item.label}`;
              return (
                <li key={item.label}>
                  <FlatTertiaryButton
                    size="sm"
                    label={item.label}
                    leftIcon={false}
                    swapRightIcon={MenuChevron}
                    aria-expanded={expanded}
                    aria-controls={subId}
                    className={styles.sheetRow}
                    onClick={() => setSheetGroup(expanded ? null : item.label)}
                  />
                  <ul id={subId} className={clsx(styles.sheetList, styles.sheetSub)} aria-label={item.label} hidden={!expanded}>
                    {sheetGroupRows(item)}
                  </ul>
                </li>
              );
            })}
          </ul>
          {account || actions.length > 0 ? (
            <div className={styles.sheetActions}>{account ? renderAccount(SHEET_ACCOUNT_KEY) : actions.map((a) => renderAction(a, true))}</div>
          ) : null}
        </div>
      </nav>
    );
  },
);

Navbar.displayName = 'Navbar';
