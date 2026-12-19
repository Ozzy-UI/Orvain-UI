import { forwardRef, useEffect, useRef, type HTMLAttributes, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { enGeneralMedia, formatMediaRate, handleMenuKeydown, MEDIA_RATES, focusMenuItem, setMenuRovingItem } from '@orvain/utils';
import { FlatButton } from '../FlatButton';
import { Menu } from '../Menu';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { RollText } from '../RollText';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import styles from '@orvain/styles/components/SpeedControl/SpeedControl.module.css';

/** `cycle` (default): a press steps to the next rate. `menu`: a press opens the list of rates. */
export type SpeedControlMode = 'cycle' | 'menu';

/** `card` (default): a pill FlatButton on a card. `onMedia`: the glass version for a film. */
export type SpeedControlTone = 'card' | 'onMedia';

export interface SpeedControlProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onChange' | 'onRateChange'> {
  /** Playback rate. Default 1. */
  rate?: number | undefined;
  /** The rates it steps through or lists. Default `MEDIA_RATES`. */
  rates?: readonly number[] | undefined;
  /** Default `cycle`. */
  mode?: SpeedControlMode | undefined;
  /** Default `card`. */
  tone?: SpeedControlTone | undefined;
  /** Menu mode: the menu is open (controlled, for docs); leave undefined to let the chip run it. */
  open?: boolean | undefined;
  onRateChange?: ((rate: number) => void) | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

/** The rate after `rate` in `rates`, wrapping round; the first one bigger when `rate` is not in the list. */
export function nextRate(rate: number, rates: readonly number[]): number {
  if (!rates.length) return rate;
  const at = rates.indexOf(rate);
  if (at >= 0) return rates[(at + 1) % rates.length]!;
  return rates.find((r) => r > rate) ?? rates[0]!;
}

/**
 * SpeedControl — the playback speed chip: a pill FlatButton showing "1.5×"
 * (RollText). In `cycle` mode a press steps to the next rate; in `menu` mode it
 * opens the shared white Menu of rates (the same list as every menu), placed next to the chip.
 */
export const SpeedControl = forwardRef<HTMLSpanElement, SpeedControlProps>(
  ({ rate = 1, rates = MEDIA_RATES, mode = 'cycle', tone = 'card', open: openProp, onRateChange, onOpenChange, className, ...rest }, ref) => {
    const t = useMessages(enGeneralMedia);
    const [open, setOpen] = useControllableState({ value: openProp, defaultValue: false, onChange: onOpenChange, name: 'SpeedControl open' });
    const isOpen = mode === 'menu' && open;
    const rootRef = useRef<HTMLSpanElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { present } = usePresence(isOpen, menuRef);
    useFloating({ open: present, anchor: rootRef, floating: menuRef, offset: 8, side: 'top', align: 'end' });
    useDismiss({ open: isOpen, ignore: [rootRef, menuRef], onDismiss: () => setOpen(false) });

    // Focus lands on the chosen rate when the menu opens.
    useEffect(() => {
      const menu = menuRef.current;
      if (!isOpen || !menu) return;
      const items = [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
      const at = items.findIndex((el) => el.getAttribute('aria-checked') === 'true');
      focusMenuItem(menu, at >= 0 ? at : 'first');
      setMenuRovingItem(menu);
    }, [isOpen, present]);

    const word = (r: number) => (r === 1 ? t('general.media.normal') : formatMediaRate(r));
    const onMedia = tone === 'onMedia';
    const press = () => {
      if (mode === 'cycle') onRateChange?.(nextRate(rate, rates));
      else setOpen(!isOpen);
    };
    const menuKey = (e: KeyboardEvent<HTMLDivElement>) => {
      if (menuRef.current) handleMenuKeydown(e.nativeEvent, menuRef.current);
    };

    return (
      <span ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as { current: HTMLSpanElement | null }).current = node;
      }} data-tone={tone} {...rest} className={clsx(onMedia && styles.onMedia, styles.root, className)}>
        <FlatButton
          variant={onMedia ? 'tertiary' : 'secondary'}
          size="3xs"
          pill
          leftIcon={false}
          rightIcon={false}
          intent={onMedia ? 'inverseOnDark' : 'neutral'}
          aria-label={t('general.media.speedValue', { rate: formatMediaRate(rate) })}
          {...(mode === 'menu' ? { 'aria-haspopup': 'menu' as const, 'aria-expanded': isOpen } : {})}
          onClick={press}
        >
          <RollText value={formatMediaRate(rate)} />
        </FlatButton>
        {present ? (
          <Menu ref={menuRef} aria-label={t('general.media.speed')} className={clsx(floatingClass, styles.menu)} onKeyDown={menuKey}>
            {rates.map((r) => (
              <DropdownMenuItem
                key={r}
                selection="single"
                checked={r === rate}
                label={word(r)}
                onClick={() => {
                  onRateChange?.(r);
                  setOpen(false);
                }}
              />
            ))}
          </Menu>
        ) : null}
      </span>
    );
  },
);
SpeedControl.displayName = 'SpeedControl';
