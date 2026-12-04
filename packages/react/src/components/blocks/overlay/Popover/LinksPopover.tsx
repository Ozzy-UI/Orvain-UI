import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { OrvainTranslate } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { iconPopoverChevronDown, iconPopoverRowArrowUpRight, iconPopoverRowMore } from '@orvain/icons';
import { ContentLabel, type ContentLabelAction } from '../../../ContentLabel';
import { Image } from '../../../Image';
import { Link } from '../../../Link';
import { Popover, type PopoverProps } from './Popover';
import { PopoverFooterButton } from './popoverParts';
import { LinksAccessMenu, type LinksPopoverAccessOption } from './LinksAccessMenu';
import { useControllableState } from '../../../../internal/useControllableState';
import { enCommon, enNavigationLinksPopover } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

export type { LinksPopoverAccessOption };
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

/** One row of the Links Popover — an interactive Content Label [1.0]. */
export interface LinksPopoverItem {
  /** Passed back to `onItemAction`. */
  id: string;
  /** Row label, e.g. "LinkedIn". */
  label: string;
  /** URL of the 40px leading logo (Figma "Major Brand Logos [1.0]"), decorative. */
  logoSrc?: string;
  /** Custom leading node instead of `logoSrc`. */
  logo?: ReactNode;
  /** Trailing round buttons. Defaults to "More options for {label}" (more) and "Open {label}" (arrow). */
  actions?: ContentLabelAction[];
}

export interface LinksPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Rows — Figma shows five share targets. */
  items: LinksPopoverItem[];
  /** Fires with the row id and the action id ("more" / "open" by default). */
  onItemAction?: (itemId: string, actionId: string) => void;
  /** Show the footer — Figma `buttons`. Defaults to true. */
  buttons?: boolean;
  /** Footer link with a chevron. Default `navigation.linksPopover.access` ("Anyone with this link"). */
  accessLabel?: ReactNode;
  /** Footer link click (when `accessOptions` is not set). */
  onAccessClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Turns the footer link into a real menu button: a `role="menu"` of
   * `menuitemradio` choices, e.g. Anyone with this link / Only invited / Off.
   * The link then shows the chosen option's label.
   */
  accessOptions?: LinksPopoverAccessOption[];
  /** Controlled chosen access option id. */
  accessValue?: string;
  /** Uncontrolled initial access option id. Defaults to the first option. */
  defaultAccessValue?: string;
  /** Fires with the chosen access option id. */
  onAccessValueChange?: (id: string) => void;
  /** Primary footer button. Default `common.copyLink` ("Copy link"). */
  actionLabel?: ReactNode;
  onAction?: () => void;
}

const defaultActions = (t: OrvainTranslate, label: string): ContentLabelAction[] => [
  { id: 'more', icon: iconPopoverRowMore, label: t('navigation.linksPopover.moreOptionsFor', { label }) },
  { id: 'open', icon: iconPopoverRowArrowUpRight, label: t('navigation.linksPopover.open', { label }) },
];

/**
 * LinksPopover — Figma "Links Popover [1.0]" (5275:7862): a 400px popover
 * listing link targets as interactive Content Label rows (logo, label, more /
 * open buttons) above an "Anyone with this link ⌄" / "Copy link" footer.
 * Built on {@link Popover} (12 tail positions, non-modal dialog). Name it
 * with `aria-label` (default "Share link").
 */
export const LinksPopover = forwardRef<HTMLDivElement, LinksPopoverProps>(
  (
    {
      items,
      onItemAction,
      buttons = true,
      accessLabel: accessLabelProp,
      onAccessClick,
      accessOptions,
      accessValue,
      defaultAccessValue,
      onAccessValueChange,
      actionLabel: actionLabelProp,
      onAction,
      // Popover's defaults, spelled out so the wrapper documents them.
      placement = 'bottom',
      align = 'start',
      offset = 8,
      arrow = true,
      collision = true,
      focusOnOpen = true,
      className,
      ...popoverProps
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enNavigationLinksPopover);
    const accessLabel = accessLabelProp === undefined ? t('navigation.linksPopover.access') : accessLabelProp;
    const actionLabel = actionLabelProp === undefined ? t('common.copyLink') : actionLabelProp;
    const labelled = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    const [access, setAccess] = useControllableState<string | undefined>({
      value: accessValue,
      defaultValue: () => defaultAccessValue ?? accessOptions?.[0]?.id,
      onChange: (id) => {
        if (id !== undefined) onAccessValueChange?.(id);
      },
      name: 'LinksPopover accessValue',
    });
    const changeAccess = (id: string) => setAccess(id);
    return (
      <Popover
        ref={ref}
        placement={placement}
        align={align}
        offset={offset}
        arrow={arrow}
        collision={collision}
        focusOnOpen={focusOnOpen}
        aria-label={labelled ? undefined : t('navigation.linksPopover.label')}
        {...popoverProps}
        className={clsx(cp.panel, styles.wide, className)}
      >
        <div className={clsx(styles.body, buttons && styles.divided)}>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.id}>
                <ContentLabel
                  interactive
                  actionHover="button"
                  type="company"
                  label={item.label}
                  description=""
                  leadingVisual={item.logo ?? (item.logoSrc ? <Image className={styles.logo} src={item.logoSrc} alt="" loading="eager" /> : undefined)}
                  actions={item.actions ?? defaultActions(t, item.label)}
                  onAction={(actionId) => onItemAction?.(item.id, actionId)}
                />
              </li>
            ))}
          </ul>
        </div>
        {buttons ? (
          <div className={cp.footer} data-footer="links">
            {accessOptions && accessOptions.length > 0 ? (
              <LinksAccessMenu
                options={accessOptions}
                value={access}
                onValueChange={changeAccess}
                fallbackLabel={accessLabel}
                menuLabel={t('navigation.linksPopover.menuLabel')}
              />
            ) : (
              <Link
                variant="standalone"
                className={cp.link!}
                leadingIcon="none"
                trailingIcon={<IconBase icon={iconPopoverChevronDown} size={16} />}
                data-action="access"
                onClick={onAccessClick}
              >
                {accessLabel}
              </Link>
            )}
            <div className={cp.actions}>
              <PopoverFooterButton variant="primary" data-action="action" onClick={onAction}>
                {actionLabel}
              </PopoverFooterButton>
            </div>
          </div>
        ) : null}
      </Popover>
    );
  },
);
LinksPopover.displayName = 'LinksPopover';
