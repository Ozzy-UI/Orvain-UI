import { forwardRef, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import { enGeneralMedia, formatMediaTime, mediaChapterAt, mediaWaveBars, type MediaChapter } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import kit from '@orvain/styles/internal/MediaKit.module.css';
import styles from '@orvain/styles/components/Waveform/Waveform.module.css';

/** `scroll`: the wave slides under a fixed playhead (a player). `compact`: a chat-size wave that fills its line.
 *  `live`: a recording; the bars of `levels` come in from the right as levels are added. */
export type WaveformLayout = 'scroll' | 'compact' | 'live';

/** `scroll`: pixels per second of audio. */
const PX = 26;
/** `scroll`: bars per second (a 6px pitch). */
const PER_SECOND = 13 / 3;

export interface WaveformProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Loudness, 0 to 1, evenly spread over the duration (any length). Not used by `live`. */
  peaks?: readonly number[];
  /** Length, in seconds. Not used by `live`. */
  duration?: number;
  /** Where playback is, in seconds. Not used by `live`. */
  time?: number;
  /** `live`: the levels so far, 0 to 1, oldest first; append one as the recorder hears it. */
  levels?: readonly number[];
  /** `scroll`: chapters marked along the wave and named on the playhead while scrubbing. */
  chapters?: MediaChapter[];
  /** Default `scroll`. */
  layout?: WaveformLayout;
  /** `compact`: how many bars. Default 30. `live`: how many of the newest levels are drawn. Default 80. */
  bars?: number;
  /** `scroll`: dragging (controlled, or forced for docs); the playhead names the chapter. */
  scrubbing?: boolean;
  /** Seek: a drag (`scroll`), a press (`compact`) or the arrow keys. */
  onSeek?: (time: number) => void;
  /** `scroll`: a drag starts or ends (pause while it runs, resume after). */
  onScrubbingChange?: (scrubbing: boolean) => void;
  /** Accessible name. Default "Seek". */
  label?: string;
}

/**
 * Waveform — bars from the real audio. In `scroll` it slides under a fixed
 * ink playhead with the chapters marked along it, and a drag scrubs; in
 * `compact` it fills its line at chat size and a press or a drag seeks.
 */
export const Waveform = forwardRef<HTMLDivElement, WaveformProps>(
  ({ peaks = [], duration = 0, time = 0, levels = [], chapters = [], layout = 'scroll', bars, scrubbing, onSeek, onScrubbingChange, label, className, style, ...rest }, ref) => {
    const t = useMessages(enGeneralMedia);
    const d = Math.max(0, duration);
    const scroll = layout === 'scroll';
    const live = layout === 'live';
    const wave = useMemo(
      () => (scroll ? mediaWaveBars(peaks, d, { perSecond: PER_SECOND }) : (live ? [] : mediaWaveBars(peaks, d, { count: bars ?? 30, floor: 0.2 }))),
      [peaks, d, scroll, live, bars],
    );
    const [dragState, setDrag] = useState(false);
    const drag = useRef<{ x: number; t: number } | null>(null);
    const dragging = scrubbing ?? dragState;
    const clampT = (v: number) => Math.min(d, Math.max(0, v));

    const setDragging = (on: boolean) => {
      setDrag(on);
      onScrubbingChange?.(on);
    };
    /** `compact`: a press seeks where it lands, and a drag keeps seeking. */
    const press = useRef(false);
    const seekAt = (e: PointerEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      if (r.width) onSeek?.(clampT(((e.clientX - r.left) / r.width) * d * 0.999));
    };
    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      if (scroll) {
        drag.current = { x: e.clientX, t: time };
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
        return;
      }
      e.currentTarget.setPointerCapture?.(e.pointerId);
      press.current = true;
      seekAt(e);
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
      if (press.current) {
        seekAt(e);
        return;
      }
      if (!drag.current) return;
      onSeek?.(clampT(drag.current.t - (e.clientX - drag.current.x) / PX));
    };
    const end = () => {
      press.current = false;
      if (!drag.current) return;
      drag.current = null;
      setDragging(false);
    };
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
      if (!step && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      onSeek?.(e.key === 'Home' ? 0 : e.key === 'End' ? d : clampT(time + step));
    };

    if (live) {
      // A recording: no seeking, the newest level on the right; each new bar grows in there and pushes the rest left.
      const n = bars ?? 80;
      const from = Math.max(0, levels.length - n);
      return (
        <div ref={ref} aria-hidden="true" data-layout={layout} {...rest} className={clsx(kit.palette, styles.root, className)} style={style}>
          {levels.slice(from).map((h, j) => (
            <i key={from + j} className={styles.bar} style={{ '--h': Math.max(0.12, Math.min(1, h)).toFixed(3) } as CSSProperties} />
          ))}
        </div>
      );
    }

    const now = mediaChapterAt(chapters, time);
    const chapter = chapters[now];
    return (
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={label ?? t('general.media.seek')}
        aria-valuemin={0}
        aria-valuemax={Math.round(d)}
        aria-valuenow={Math.round(clampT(time))}
        aria-valuetext={
          chapter
            ? t('general.media.timeIn', { time: formatMediaTime(time), duration: formatMediaTime(d), chapter: chapter.label })
            : t('general.media.timeOf', { time: formatMediaTime(time), duration: formatMediaTime(d) })
        }
        data-layout={layout}
        data-scrubbing={dragging ? '' : undefined}
        {...rest}
        className={clsx(kit.palette, styles.root, className)}
        style={style}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={onKeyDown}
      >
        {scroll ? (
          <>
            <div className={styles.track} style={{ '--x': (clampT(time) * PX).toFixed(1), inlineSize: `${Math.ceil(d * PX)}px` } as CSSProperties} aria-hidden="true">
              {wave.map((b, j) => (
                <i
                  key={j}
                  className={styles.bar}
                  data-on={b.t <= time ? '' : undefined}
                  style={{ left: `${(b.t * PX - 1.5).toFixed(1)}px`, '--h': b.h.toFixed(3) } as CSSProperties}
                />
              ))}
              {chapters.map((c, i) => (
                <span key={c.key} className={styles.mark} data-on={i === now ? '' : undefined} style={{ left: `${c.start * PX}px` }}>
                  <b>{i + 1}</b>
                  {c.label}
                </span>
              ))}
            </div>
            <div className={styles.head} aria-hidden="true">
              <span className={styles.line} />
              <span className={styles.pill}>
                <b className={styles.at}>{formatMediaTime(time)}</b>
                {dragging && chapter ? (
                  <span key={chapter.key} className={clsx(styles.where, kit.swap)}>
                    {chapter.label}
                  </span>
                ) : null}
              </span>
            </div>
          </>
        ) : (
          wave.map((b, j) => (
            <i key={j} className={styles.bar} aria-hidden="true" data-on={d > 0 && j < Math.floor((time / d) * wave.length + 1e-6) ? '' : undefined} style={{ '--h': b.h.toFixed(3) } as CSSProperties} />
          ))
        )}
      </div>
    );
  },
);
Waveform.displayName = 'Waveform';
