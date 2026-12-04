import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import type { IconSource } from '@orvain/icons';
import { IconTile } from '../IconTile';
import { Text } from '../Text';
import { Logo } from '../Asset/Logo';
import type { LogoName } from '@orvain/assets';
import { Badge } from '../Badge';
import { IconButton } from '../IconButton';
import { iconClose } from '@orvain/icons';
import { Avatar, type AvatarProps } from '../Avatar';
import { Switch } from '../Switch';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import { enCommon, enGeneralContentLabel } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** Leading visual: no visual, IconTile, Avatar, or a library Logo.
 * Brand/company/cardProvider accept a logoName and a custom leadingVisual override.
 */
export type ContentLabelType =
  | 'basic'
  | 'leftIcon'
  | 'avatar'
  | 'brand'
  | 'company'
  | 'cardProvider';

/** Figma "📏 Size" axis — `md` = Medium (40), `lg` = Large (48). */
export type ContentLabelSize = 'md' | 'lg';

/** One trailing 40px round icon button of the interactive row (Figma
 *  popover-row "Actions": more / open). */
export interface ContentLabelAction {
  /** Passed back to `onAction`. */
  id: string;
  /** Registry icon (Figma: `popover-row-more`, `popover-row-arrow-up-right`). */
  icon: IconSource;
  /** Accessible name of the icon-only button. */
  label: string;
}

export interface ContentLabelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Figma "🧩 Type" axis. */
  type?: ContentLabelType;
  /** Figma "📏 Size" axis. */
  size?: ContentLabelSize;
  /** Primary label text (Figma "Label"). */
  label: string;
  /** Optional sub-label rendered next to the label, e.g. "(Sublabel)". Hidden when omitted. */
  subLabel?: string;
  /** Description line under the title row (Figma "Insert the content description here.").
   *  On the `interactive` row it is optional (Figma's popover row hides it). */
  description: string;
  /**
   * Figma "Type=📂 Basic" et al. also ship a bordered/shadowed card
   * presentation (a separate component in Figma, colloquially "Content
   * Card") with a Close button instead of a Toggle, and a darker sublabel
   * colour. `false` (default) renders the plain, unwrapped row used in the
   * Type/Size comparison grid; `true` renders the card. Defaults to `false`.
   */
  card?: boolean;
  /** Show the pill badge. Defaults to `card` (Figma: off in the plain row,
   *  on in the card). On the card it sits in the title row; on the plain row
   *  it sits after the text column, before the toggle (Figma). */
  showBadge?: boolean;
  /** Custom badge node. Renders inside the default pill styling unless the
   *  node is already styled. */
  badge?: ReactNode;
  /** Icon rendered inside the `leftIcon` type's circular chip. Defaults to
   *  the "profile" glyph (Figma's own default). */
  icon?: ReactNode;
  /** Props forwarded to the inner `<Avatar>` for `type="avatar"`. */
  avatarProps?: Partial<AvatarProps>;
  /** Leading visual for `type="brand"` / `type="company"` /
   *  `type="cardProvider"` — Figma ships these as designer-swappable slots
   *  (Music, Major Brand Logos, Card Providers); overrides logoName. */
  leadingVisual?: ReactNode;
  /** Library logo used for brand, company and cardProvider; leadingVisual overrides it. */
  logoName?: LogoName;
  /** Show the trailing switch (only rendered when `card` is `false`). Off by default. */
  showToggle?: boolean;
  /** Controlled toggle state. Use with `onToggleChange`. */
  toggleChecked?: boolean;
  /** Uncontrolled initial toggle state. Ignored when `toggleChecked` is provided. */
  defaultToggleChecked?: boolean;
  /** Fires with the next checked value when the toggle is clicked. */
  onToggleChange?: (checked: boolean) => void;
  /** Accessible label for the toggle switch. Defaults to `Toggle ${label}`. */
  toggleLabel?: string;
  /** Show the trailing Close (×) button (only rendered when `card` is `true`).
   *  Defaults to `card`. */
  showClose?: boolean;
  /** Close button click handler. */
  onClose?: () => void;
  /** Accessible label for the close button. Defaults to `Close`. */
  closeLabel?: string;
  /**
   * Interactive row — Figma "Content Label [1.0]" on the Popover page
   * (5275:8200): 12px padding / radius (16 on Large), a rounded-square icon
   * tile, a 12px visual-to-text gap and the 🖱️ Hover=Yes state (row tint,
   * dark action buttons) on pointer hover. Opt-in; defaults to `false`, so
   * the static row is unchanged.
   */
  interactive?: boolean;
  /** Force Figma 🖱️ Hover=Yes on the `interactive` row (static showcases). */
  hovered?: boolean;
  /** What turns the actions dark on the `interactive` row: `row` (Figma
   *  Hover=Yes, both while the row is hovered) or `button` (only the one under
   *  the pointer; the row still tints). Default `row`. */
  actionHover?: 'row' | 'button';
  /** Trailing 40px round icon buttons (Figma "Actions"). */
  actions?: ContentLabelAction[];
  /** Fires with the action's `id` when one of `actions` is clicked. */
  onAction?: (id: string) => void;
}

const SIZE_CLASS: Record<ContentLabelSize, string | undefined> = {
  md: undefined,
  lg: styles.sizeLarge,
};

export const ContentLabel = forwardRef<HTMLDivElement, ContentLabelProps>(
  (
    {
      type = 'basic',
      size = 'md',
      label,
      subLabel,
      description,
      card = false,
      showBadge = card,
      badge,
      icon,
      avatarProps,
      leadingVisual,
      logoName,
      showToggle = false,
      toggleChecked,
      defaultToggleChecked = false,
      onToggleChange,
      toggleLabel,
      showClose = card,
      onClose,
      closeLabel: closeLabelProp,
      'aria-label': ariaLabel,
      interactive = false,
      hovered = false,
      actionHover = 'row',
      actions,
      onAction,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralContentLabel);
    const closeLabel = closeLabelProp ?? t('common.close');
    const [isToggleChecked, setToggleChecked] = useControllableState({
      value: toggleChecked,
      defaultValue: defaultToggleChecked,
      onChange: onToggleChange,
      name: 'ContentLabel toggleChecked',
    });

    const badgeNode = showBadge
      ? badge !== undefined
        ? badge
        : <Badge intent="brand" appearance="soft" pill size={size === 'lg' ? 'xs' : '2xs'}>Badge</Badge> // sample-text
      : null;

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          card && styles.card,
          SIZE_CLASS[size],
          interactive && styles.interactive,
          interactive && hovered && styles.hovered,
          interactive && actionHover === 'button' && styles.actionHoverButton,
          className,
        )}
        data-type={type}
        data-size={size}
        data-card={card || undefined}
        role="group"
        aria-label={ariaLabel ?? label}
        style={style}
        {...rest}
      >
        {type === 'leftIcon' && (
          <IconTile appearance="outline" intent="neutral" size={size} shape={interactive ? 'rounded' : 'circle'}>
            {icon}
          </IconTile>
        )}

        {type === 'avatar' && <Avatar variant="image" size={size === 'lg' ? 48 : 40} {...avatarProps} />}

        {(type === 'brand' || type === 'company' || type === 'cardProvider') && (
          <span className={styles.plainVisual} aria-hidden="true">
            {leadingVisual ?? (logoName ? <Logo name={logoName} size={size === 'lg' ? 48 : 40} /> : null)}
          </span>
        )}

        <div className={styles.content}>
          <div className={styles.text}>
            <div className={styles.title}>
              {/* `title` keeps truncated (ellipsis) text readable on hover. */}
              <Text size={size === 'lg' ? 16 : 14} weight="medium" truncate className={styles.label} onPointerEnter={titleWhenCut}>{label}</Text>
              {subLabel && <Text size={size === 'lg' ? 14 : 12} tone={card ? 'secondary' : 'mutedOnFill'} truncate className={styles.subLabel} onPointerEnter={titleWhenCut}>{subLabel}</Text>}
              {card && badgeNode}
            </div>
            {(!interactive || description) && <Text size={size === 'lg' ? 16 : 14} tone="secondary" className={styles.description}>{description}</Text>}
          </div>
        </div>

        {!card && badgeNode}

        {actions && actions.length > 0 && (
          <div className={styles.actions}>
            {actions.map((action) => (
              <IconButton
                icon={action.icon}
                size={40}
                shape="round"
                look="secondary"
                key={action.id}
                type="button"
                className={styles.action}
                aria-label={action.label}
                data-action={action.id}
                onClick={() => onAction?.(action.id)}
              />
            ))}
          </div>
        )}

        {card
          ? showClose && (
              <IconButton icon={iconClose} size={24} look="tertiary" aria-label={closeLabel} onClick={onClose} />
            )
          : showToggle && (
              <Switch
                checked={isToggleChecked}
                onCheckedChange={setToggleChecked}
                aria-label={toggleLabel ?? t('general.contentLabel.toggle', { label })}
                size="sm"
              />
            )}
      </div>
    );
  },
);

ContentLabel.displayName = 'ContentLabel';
