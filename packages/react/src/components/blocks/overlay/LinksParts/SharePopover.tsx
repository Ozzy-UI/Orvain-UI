import { useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconLink } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { Popover } from '../Popover/Popover';
import { PopoverCloseButton, PopoverHead } from '../Popover/popoverParts';
import { ListTip } from '../../lists/ListParts/ListTip';
import { styles } from './styles';
import type { LinksWords } from './useLinksWords';

export interface SharePopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: LinksWords;
  /** The document the card shares: "Share Q3 roadmap". */
  name: string;
  /** A muted line under the title ("Anyone with the link can view"). */
  subtitle?: string;
  /** A wider card for the invite sheet; the tabs card is narrower. */
  variant?: 'default' | 'invite' | 'tabs';
  children: ReactNode;
}

/**
 * The card of every Links block: a non-modal dialog named by its title, opened
 * from the Share button, with a close button (and a delayed tooltip). Escape
 * closes it and focus returns to the button; a press outside closes it too.
 * Built on the Popover: it flips and shifts to stay inside the window.
 */
export function SharePopover({ open, onOpenChange, words, name, subtitle, variant = 'default', children }: SharePopoverProps) {
  const { t } = words;
  const titleId = `lk-t-${useId().replace(/:/g, '')}`;
  return (
    <Popover
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      placement="bottom"
      align="end"
      boundary="container"
      initialFocus={variant === 'tabs' ? '[role="tab"][aria-selected="true"]' : '[data-autofocus]'}
      aria-labelledby={titleId}
      className={clsx(styles.pop, variant === 'invite' && styles.popInv, variant === 'tabs' && styles.popTabs)}
      trigger={
        <FlatButton
          variant="primary"
          intent="neutral"
          size="xs"
          pill
          label={t('popovers.links.share')}
          leftIcon
          swapLeftIcon={<IconBase icon={iconLink} size={16} />}
          rightIcon={false}
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
        />
      }
    >
      <PopoverHead
        id={titleId}
        title={t('popovers.links.title', { name })}
        sub={subtitle}
        end={
          <ListTip label={t('common.close')}>
            <PopoverCloseButton onClick={() => onOpenChange(false)} />
          </ListTip>
        }
      />
      {children}
    </Popover>
  );
}
