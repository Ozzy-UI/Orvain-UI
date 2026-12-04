import { forwardRef, useRef, type CSSProperties, type HTMLAttributes, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { enCommon, enGeneralMedia, enGeneralVoiceNote, formatMediaRate, formatMediaTime } from '@orvain/utils';
import { iconClose, iconMediaTranscript, iconPauseSolid, iconPlaySolid } from '@orvain/icons';
import { IconButton } from '../IconButton';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import { Waveform } from '../Waveform';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import { useMediaClock } from '../../internal/useMediaClock';
import kit from '@orvain/styles/internal/MediaKit.module.css';
import styles from '@orvain/styles/components/VoiceNote/VoiceNote.module.css';

const RATES = [1, 1.5, 2] as const;

/** `bubble` (default): a chat message, one sharp corner, its own fill and edge, the speed chip.
 *  `attachment`: a plain tile for a recorded note attached to a message or a form: even corners,
 *  one flat fill, the wave over the time, no speed chip.
 *  `card`: one line (play, a short wave, the time) on a raised card with an edge, for a note
 *  waiting in a composer; a remove × sits on its corner.
 *  `chip`: the same line in a small pill with an edge, for a note sent with a question. */
export type VoiceNoteAppearance = 'bubble' | 'attachment' | 'card' | 'chip';

export interface VoiceNoteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onRateChange'> {
  /** Length, in seconds. */
  duration: number;
  /** Loudness, 0 to 1, evenly spread over the note. */
  peaks: readonly number[];
  /** The recording; without it the wave and the time still play. */
  src?: string;
  /** The words, for Show as text. */
  text?: string;
  /** Playing (controlled). */
  playing?: boolean;
  /** Where playback is, in seconds (controlled). */
  time?: number;
  /** Playback rate (controlled). Steps 1×, 1.5×, 2×. */
  rate?: number;
  /** The words are showing (controlled). */
  textOpen?: boolean;
  /** Heard at least once; until then a dot sits by the time. Default false.
   *  The attachment look shows the dot only when this is passed as `false`; the card and chip never do. */
  heard?: boolean;
  /** `bubble` (default), `attachment` (a plain tile), `card` or `chip` (one line, see the type). */
  appearance?: VoiceNoteAppearance;
  /** Attachment look: a caption after the time ("Voice note"). */
  label?: string;
  /** Attachment and card looks: shows a remove ×. On the attachment tile, Delete or Backspace on the focused tile removes too. */
  onRemove?: () => void;
  /** The name of the remove button (default "Remove"). */
  removeLabel?: string;
  onPlayingChange?: (playing: boolean) => void;
  onTimeChange?: (time: number) => void;
  onRateChange?: (rate: number) => void;
  onTextOpenChange?: (open: boolean) => void;
  onHeardChange?: (heard: boolean) => void;
}

/**
 * VoiceNote — a voice message at chat size: play, a small wave you press to
 * seek, the time counting down, the speed, and the words when asked.
 */
export const VoiceNote = forwardRef<HTMLDivElement, VoiceNoteProps>(
  (
    {
      duration,
      peaks,
      src,
      text,
      playing: playingProp,
      time: timeProp,
      rate: rateProp,
      textOpen: textProp,
      heard: heardProp,
      appearance = 'bubble',
      label,
      onRemove,
      removeLabel,
      onPlayingChange,
      onTimeChange,
      onRateChange,
      onTextOpenChange,
      onHeardChange,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralVoiceNote, enGeneralMedia, enCommon);
    const [playing, setPlaying] = useControllableState({ value: playingProp, defaultValue: false, onChange: onPlayingChange, name: 'VoiceNote playing' });
    const [time, setTime] = useControllableState({ value: timeProp, defaultValue: 0, onChange: onTimeChange, name: 'VoiceNote time' });
    const [rate, setRate] = useControllableState({ value: rateProp, defaultValue: 1, onChange: onRateChange, name: 'VoiceNote rate' });
    const [textOpen, setTextOpen] = useControllableState({ value: textProp, defaultValue: false, onChange: onTextOpenChange, name: 'VoiceNote textOpen' });
    const [heard, setHeard] = useControllableState({ value: heardProp, defaultValue: false, onChange: onHeardChange, name: 'VoiceNote heard' });
    const audio = useRef<HTMLAudioElement | null>(null);
    const d = Math.max(0, duration);

    useMediaClock({ playing, time, duration: d, rate }, setTime, () => setPlaying(false), audio);

    const toggle = () => {
      if (playing) return setPlaying(false);
      if (time >= d - 0.1) setTime(0);
      setHeard(true);
      setPlaying(true);
    };
    const started = playing || time > 0;
    const attachment = appearance === 'attachment';
    const line = appearance === 'card' || appearance === 'chip';
    const plain = appearance !== 'bubble';
    // the × shows on the attachment tile and the card; only the attachment tile is one focusable group
    const removable = (attachment || appearance === 'card') && !!onRemove;
    const group = attachment && removable;
    // The plain looks have no "new message" dot unless the caller says it is unheard.
    const unheard = plain ? heardProp === false && !heard : !heard;
    const clock = formatMediaTime(started ? d - time : d);
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      rest.onKeyDown?.(e);
      if (group && !e.defaultPrevented && (e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
        e.preventDefault();
        onRemove?.();
      }
    };
    const play = (
      <IconButton
        size={attachment ? 40 : appearance === 'card' ? 32 : appearance === 'chip' ? 24 : 36}
        shape="round"
        {...(line ? { look: 'primary' as const } : undefined)}
        className={line ? styles.linePlay : styles.play}
        aria-label={playing ? t('general.voiceNote.pause') : t('general.voiceNote.play', { duration: formatMediaTime(d) })}
        onClick={toggle}
      >
        <span className={kit.pair}>
          <IconBase icon={iconPlaySolid} size={line ? 13 : 16} data-off={playing ? '' : undefined} />
          <IconBase icon={iconPauseSolid} size={line ? 13 : 16} data-off={playing ? undefined : ''} />
        </span>
      </IconButton>
    );
    const wave = (
      <Waveform
        layout="compact"
        className={plain ? styles.wave : undefined}
        peaks={peaks}
        duration={d}
        time={time}
        onSeek={(v) => {
          setHeard(true);
          setTime(v);
        }}
      />
    );
    return (
      <div
        ref={ref}
        data-playing={playing ? '' : undefined}
        data-text={textOpen ? '' : undefined}
        data-appearance={plain ? appearance : undefined}
        data-removable={removable ? '' : undefined}
        {...(group ? { role: 'group', tabIndex: 0, 'aria-label': [label, formatMediaTime(d)].filter(Boolean).join(', ') } : undefined)}
        {...rest}
        {...(group ? { onKeyDown } : undefined)}
        className={clsx(kit.palette, styles.root, className)}
      >
        <div className={styles.note}>
          {play}
          {attachment ? (
            <span className={styles.body}>
              {wave}
              <span className={styles.caption} data-unheard={unheard ? '' : undefined} title={unheard ? t('general.voiceNote.unheard') : undefined}>
                <span className={styles.time}>{clock}</span>
                {label ? ` · ${label}` : null}
              </span>
            </span>
          ) : line ? (
            <>
              {wave}
              <span className={styles.time}>{clock}</span>
            </>
          ) : (
            <>
              {wave}
              <span className={styles.meta} data-unheard={unheard ? '' : undefined} title={unheard ? t('general.voiceNote.unheard') : undefined}>
                <span className={styles.time}>{clock}</span>
                <FlatButton
                  variant="secondary"
                  intent="neutral"
                  size="3xs"
                  leftIcon={false}
                  rightIcon={false}
                  className={styles.rate}
                  aria-label={t('general.media.speedValue', { rate: formatMediaRate(rate) })}
                  onClick={() => setRate(RATES[(RATES.indexOf(rate as (typeof RATES)[number]) + 1) % RATES.length]!)}
                >
                  <span key={rate} className={kit.swap}>
                    {formatMediaRate(rate)}
                  </span>
                </FlatButton>
              </span>
            </>
          )}
          {removable ? (
            <IconButton size={attachment ? 20 : 24} look="primary" shape="round" className={styles.remove} aria-label={removeLabel ?? t('common.remove')} onClick={onRemove}>
              {attachment ? <IconBase icon={iconClose} size={11} strokeWidth={2.2} /> : <IconBase icon={iconClose} size={12} />}
            </IconButton>
          ) : null}
        </div>
        {text ? (
          <>
            <div className={kit.fold} data-open={textOpen ? '' : undefined} aria-hidden={textOpen ? undefined : true}>
              <div>
                <p className={styles.text}>
                  {text.split(' ').map((w, i) => (
                    <span key={i} className={styles.word} style={{ '--d': `${i * 22}ms` } as CSSProperties}>
                      {w}{' '}
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <button type="button" className={styles.toggle} aria-expanded={textOpen} onClick={() => setTextOpen(!textOpen)}>
              <IconBase icon={iconMediaTranscript} size={14} />
              <span key={String(textOpen)} className={kit.swap}>
                {textOpen ? t('general.voiceNote.hideText') : t('general.voiceNote.showText')}
              </span>
            </button>
          </>
        ) : null}
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- a hidden source for the note; its words are the Text panel */}
        {src ? <audio ref={audio} src={src} preload="none" hidden /> : null}
      </div>
    );
  },
);
VoiceNote.displayName = 'VoiceNote';
