import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { enCommon, enGeneralMedia, enGeneralVoiceNote, formatMediaTime } from '@orvain/utils';
import { iconClose, iconMediaTranscript } from '@orvain/icons';
import { Badge } from '../Badge';
import { Card, type CardRadius, type CardVariant } from '../Card';
import { ChartState } from '../Chart/ChartState';
import { FlatButton } from '../FlatButton';
import { Fold } from '../Fold';
import { IconBase } from '../Icon/IconBase';
import { IconButton } from '../IconButton';
import { PlayButton, type PlayButtonSize } from '../PlayButton';
import { RollText } from '../RollText';
import { SpeedControl } from '../SpeedControl';
import { Text } from '../Text';
import { TimeLabel } from '../TimeLabel';
import { Waveform } from '../Waveform';
import { usePlayback } from '../usePlayback';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/VoiceNote/VoiceNote.module.css';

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
  /** Playback rate (controlled). Cycles through the shared media rates. */
  rate?: number;
  /** The words are showing (controlled). */
  textOpen?: boolean;
  /** Heard at least once; until then a soft "Not heard yet" badge sits by the time. Default false.
   *  The attachment look shows the badge only when this is passed as `false`; the card and chip never do. */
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
  /** `ready` (default), or `loading`, `empty` and `error`: the shared one-line state on the note's card. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
  /** The Retry pill of the `error` and `empty` states shows when this is set. */
  onRetry?: () => void;
}

/** The look of each appearance, from the library's own parts. */
const LOOK: Record<VoiceNoteAppearance, { variant: CardVariant; radius: CardRadius; play: PlayButtonSize }> = {
  bubble: { variant: 'soft', radius: 'xl', play: 'md' },
  attachment: { variant: 'flat', radius: 'lg', play: 'md' },
  card: { variant: 'lifted', radius: 'lg', play: 'md' },
  chip: { variant: 'bordered', radius: 'xl', play: 'sm' },
};

/**
 * VoiceNote — a voice message at chat size: play, a small wave you press to
 * seek, the time counting down, the speed, and the words when asked. One
 * `appearance` picks the look: a Card around the same row.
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
      state = 'ready',
      onRetry,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralVoiceNote, enGeneralMedia, enCommon);
    const d = Math.max(0, duration);
    const audio = useRef<HTMLAudioElement | null>(null);
    const { playing, time, rate, ended, setTime, setRate, toggle } = usePlayback({
      duration: d,
      playing: playingProp,
      time: timeProp,
      rate: rateProp,
      onPlayingChange,
      onTimeChange,
      onRateChange,
      element: audio,
      name: 'VoiceNote',
    });
    const [textOpen, setTextOpen] = useControllableState({ value: textProp, defaultValue: false, onChange: onTextOpenChange, name: 'VoiceNote textOpen' });
    const [heard, setHeard] = useControllableState({ value: heardProp, defaultValue: false, name: 'VoiceNote heard' });
    const foldId = useId();

    const press = () => {
      if (!playing) setHeard(true);
      toggle();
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
    const look = LOOK[appearance];
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      rest.onKeyDown?.(e);
      if (group && !e.defaultPrevented && (e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
        e.preventDefault();
        onRemove?.();
      }
    };
    const clock = <TimeLabel kind={started ? 'remaining' : 'elapsed'} value={started ? d - time : d} now={playing} size="xs" />;
    const dot = unheard ? <Badge appearance="soft" intent="neutral" size="2xs" pill label={t('general.voiceNote.unheard')} data-unheard="" className={styles.unheard} /> : null;
    const wave = (
      <Waveform
        layout="compact"
        className={styles.wave}
        peaks={peaks}
        duration={d}
        time={time}
        onSeek={(v) => {
          setHeard(true);
          setTime(v);
        }}
      />
    );
    if (state !== 'ready')
      return (
        <div ref={ref} data-appearance={plain ? appearance : undefined} {...rest} className={clsx(styles.root, className)}>
          <Card variant={look.variant} radius={look.radius} padding="none" className={styles.note}>
            <ChartState className={clsx(styles.state, state !== 'loading' && styles.stateTall)} dense={state === 'loading'} tile state={state} family="line" illustration="files-filled-floor" name={label} retry={!!onRetry} onRetry={onRetry} />
          </Card>
        </div>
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
        className={clsx(styles.root, className)}
      >
        <Card variant={look.variant} radius={look.radius} padding="none" className={styles.note}>
          <PlayButton
            size={look.play}
            className={styles.play}
            playing={playing}
            ended={ended}
            aria-label={playing ? t('general.voiceNote.pause') : t('general.voiceNote.play', { duration: formatMediaTime(d) })}
            onPlayingChange={press}
          />
          {attachment ? (
            <span className={styles.body}>
              {wave}
              <span className={styles.caption}>
                {dot}
                {clock}
                {label ? (
                  <Text as="span" size={12} weight="medium" tone="muted">
                    {` · ${label}`}
                  </Text>
                ) : null}
              </span>
            </span>
          ) : line ? (
            <>
              {wave}
              {clock}
            </>
          ) : (
            <>
              {wave}
              <span className={styles.meta}>
                {dot}
                {clock}
                <SpeedControl rate={rate} onRateChange={setRate} />
              </span>
            </>
          )}
          {removable ? (
            <IconButton
              size={attachment ? 20 : 24}
              look={attachment ? 'tertiary' : 'inverse'}
              shape="round"
              className={styles.remove}
              icon={iconClose}
              aria-label={removeLabel ?? t('common.remove')}
              onClick={onRemove}
            />
          ) : null}
        </Card>
        {text ? (
          <>
            <Fold open={textOpen} fade id={foldId}>
              <Text as="p" size={14} tone="secondary" className={styles.text}>
                {text}
              </Text>
            </Fold>
            <FlatButton
              variant="quiet"
              size="3xs"
              pill
              leftIcon
              rightIcon={false}
              swapLeftIcon={<IconBase icon={iconMediaTranscript} size={14} />}
              aria-expanded={textOpen}
              aria-controls={foldId}
              onClick={() => setTextOpen(!textOpen)}
            >
              <RollText value={textOpen ? t('general.voiceNote.hideText') : t('general.voiceNote.showText')} />
            </FlatButton>
          </>
        ) : null}
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- a hidden source for the note; its words are the Text panel */}
        {src ? <audio ref={audio} src={src} preload="none" hidden /> : null}
      </div>
    );
  },
);
VoiceNote.displayName = 'VoiceNote';
