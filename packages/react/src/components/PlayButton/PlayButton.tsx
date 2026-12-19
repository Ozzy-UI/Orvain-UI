import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { enGeneralMedia } from '@orvain/utils';
import { iconMediaReplay, iconPauseSolid, iconPlaySolid } from '@orvain/icons';
import { IconButton, type IconButtonMatchSize, type IconButtonSize } from '../IconButton';
import { useMessages } from '../../internal/useMessages';

/** `sm` 24, `md` 36 (default), `lg` 54: the IconButton box. */
export type PlayButtonSize = 'sm' | 'md' | 'lg';

/** `ink` (default): the card button, a solid ink IconButton (`primary`, intent `ink`). `onMedia`: an IconButton `glass`, for a picture or a film. */
export type PlayButtonLook = 'ink' | 'onMedia';

export interface PlayButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onChange'> {
  /** Playing now: the glyph is pause and the name "Pause". */
  playing?: boolean | undefined;
  /** Playback reached the end: the glyph is a replay and the name "Play again". */
  ended?: boolean | undefined;
  /** Default `md`. */
  size?: PlayButtonSize | undefined;
  /** Default `ink`. */
  look?: PlayButtonLook | undefined;
  /** The press asks for this state: pause while playing, otherwise play (also from the end). */
  onPlayingChange?: ((playing: boolean) => void) | undefined;
}

const BOX: Record<PlayButtonSize, IconButtonSize> = { sm: 24, md: 36, lg: 54 };
/** The solid ink button is a FlatButton twin, which has no 54 step: its large one is the 48 `md`. */
const INK_BOX: Record<PlayButtonSize, IconButtonSize | IconButtonMatchSize> = { sm: 24, md: 36, lg: 'md' };

/**
 * PlayButton — the one play / pause button of the media parts and blocks. A
 * round IconButton whose glyph and name follow the state: play, pause, and a
 * replay named "Play again" once playback has ended.
 */
export const PlayButton = forwardRef<HTMLButtonElement, PlayButtonProps>(
  ({ playing = false, ended = false, size = 'md', look = 'ink', onPlayingChange, onClick, className, ...rest }, ref) => {
    const t = useMessages(enGeneralMedia);
    const on = playing && !ended;
    const name = ended ? t('general.media.playAgain') : playing ? t('general.media.pause') : t('general.media.play');
    return (
      <IconButton
        ref={ref}
        size={look === 'onMedia' ? BOX[size] : INK_BOX[size]}
        shape="round"
        look={look === 'onMedia' ? 'glass' : 'primary'}
        {...(look === 'onMedia' ? {} : { intent: 'ink' as const })}
        icon={ended ? iconMediaReplay : on ? iconPauseSolid : iconPlaySolid}
        aria-label={name}
        data-playing={on ? '' : undefined}
        {...rest}
        className={className}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onPlayingChange?.(!on);
        }}
      />
    );
  },
);
PlayButton.displayName = 'PlayButton';
