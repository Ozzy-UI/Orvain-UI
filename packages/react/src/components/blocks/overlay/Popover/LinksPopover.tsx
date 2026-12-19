import { forwardRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { Input } from '../../../Input';
import { FlatButton } from '../../../FlatButton';
import { iconCopy, iconLink } from '../LinksParts/icons';
import { linksStyles as lk } from '../LinksParts';
import { MediaTile } from '../../../MediaTile';
import { Image } from '../../../Image';
import { Popover, type PopoverProps } from './Popover';
import { PopoverBody } from './popoverParts';
import { LinksAccessMenu, LinksAccessRow, type LinksPopoverAccessOption } from './LinksAccessMenu';
import { useControllableState } from '../../../../internal/useControllableState';
import { enCommon, enNavigationLinksPopover, enPopoversLinks } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

export type { LinksPopoverAccessOption };
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

/** One send-to tile of the Links Popover: a logo over its name. */
export interface LinksPopoverItem {
  /** Passed back to `onItemAction`. */
  id: string;
  /** Row label, e.g. "LinkedIn". */
  label: string;
  /** URL of the 40px logo, decorative. */
  logoSrc?: string;
  /** Custom leading node instead of `logoSrc`. */
  logo?: ReactNode;
}

export interface LinksPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Tiles — five share targets in a row. */
  items: LinksPopoverItem[];
  /** Fires with the tile id and the action id (`open`) when a tile is pressed. */
  onItemAction?: (itemId: string, actionId: string) => void;
  /** Show the link field and the access row — Figma `buttons`. Defaults to true. */
  buttons?: boolean;
  /** The address the link copies, shown in the field. The field is left out without it. */
  url?: string;
  /** The access row's text. Default `navigation.linksPopover.access` ("Anyone with the link"). */
  accessLabel?: ReactNode;
  /** Access row click (when `accessOptions` is not set). */
  onAccessClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Turns the access row into a real menu button: a `role="menu"` of
   * `menuitemradio` choices, e.g. Anyone with the link / Only invited / Off.
   * The row then shows the chosen option's label.
   */
  accessOptions?: LinksPopoverAccessOption[];
  /** Controlled chosen access option id. */
  accessValue?: string;
  /** Uncontrolled initial access option id. Defaults to the first option. */
  defaultAccessValue?: string;
  /** Fires with the chosen access option id. */
  onAccessValueChange?: (id: string) => void;
  /** The field's copy button. Default `common.copyLink` ("Copy link"). */
  actionLabel?: ReactNode;
  onAction?: () => void;
}

/**
 * LinksPopover: the Links popover blocks' card in a 400px popover: the link in
 * a field with its copy button, the access row, then "Send to" and the targets
 * as logo tiles with their names under them.
 * Built on {@link Popover} (12 tail positions, non-modal dialog). Name it
 * with `aria-label` (default "Share link").
 */
export const LinksPopover = forwardRef<HTMLDivElement, LinksPopoverProps>(
  (
    {
      items,
      onItemAction,
      buttons = true,
      url,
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
    const sendTo = useMessages(enPopoversLinks)('popovers.links.sendTo');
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
        className={clsx(cp.panel, styles.wide, styles.linksScope, className)}
      >
        {buttons ? (
          <PopoverBody>
            <div className={styles.linksBody}>
              {url != null ? (
                <Input
                  size={44}
                  appearance="filled"
                  readOnly
                  value={url}
                  aria-label={t('navigation.linksPopover.label')}
                  leadingIcon={<IconBase icon={iconLink} size={16} />}
                  endAdornment={
                    <FlatButton
                      pill
                      variant="secondary"
                      size="xsm"
                      intent="neutral"
                      leftIcon={false}
                      rightIcon={false}
                      swapLeftIcon={<IconBase icon={iconCopy} size={15} />}
                      holdWidth={false}
                      data-action="action"
                      onClick={onAction}
                    >
                      {actionLabel}
                    </FlatButton>
                  }
                />
              ) : null}
              {accessOptions && accessOptions.length > 0 ? (
                <LinksAccessMenu
                  options={accessOptions}
                  value={access}
                  onValueChange={changeAccess}
                  fallbackLabel={accessLabel}
                  menuLabel={t('navigation.linksPopover.menuLabel')}
                />
              ) : (
                <LinksAccessRow label={accessLabel} onClick={onAccessClick} />
              )}
            </div>
          </PopoverBody>
        ) : null}
        <div className={lk.ps}>
          <p className={lk.over}>{sendTo}</p>
          <ul className={styles.sendGrid} style={{ '--ods-send-cols': Math.min(Math.max(items.length, 1), 5) } as CSSProperties}>
            {items.map((item) => (
              <li key={item.id}>
                <MediaTile
                  surface="card"
                  align="center"
                  size="sm"
                  media={item.logo ?? (item.logoSrc ? <span className={styles.sendLogo}><Image className={styles.logo} src={item.logoSrc} alt="" loading="eager" /></span> : undefined)}
                  label={item.label}
                  onClick={() => onItemAction?.(item.id, 'open')}
                />
              </li>
            ))}
          </ul>
        </div>
      </Popover>
    );
  },
);
LinksPopover.displayName = 'LinksPopover';
