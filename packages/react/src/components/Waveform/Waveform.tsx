import { forwardRef, useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { enGeneralMedia, formatMediaTime, mediaChapterAt, mediaWaveBars, type MediaChapter } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useIsClient } from '../../internal/useIsClient';
import { ChapterMarker } from '../ChapterMarker';
import { ChartState } from '../Chart/ChartState';
import { Text } from '../Text';
import { TimeLabel } from '../TimeLabel';
import { Tooltip } from '../Tooltip';
import { useSeekable } from '../useSeekable';
import styles from '@orvain/styles/components/Waveform/Waveform.module.css';

/** `scroll`: the wave slides under a fixed playhead (a player). `compact`: a chat-size wave that fills its line.
 *  `live`: a recording; the bars of `levels` come in from the right as levels are added. */
export type WaveformLayout = 'scroll' | 'compact' | 'live';

/** `scroll`: bars per second of audio (one bar every `--wave-pitch`, which the CSS sets from the spacing tokens). */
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
  /** `ready` (default), or `loading`, `empty` and `error`: the shared one-line state in the wave's place, same height. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
  /** The Retry pill of the `error` and `empty` states shows when this is set. */
  onRetry?: () => void;
}

/**
 * Waveform — bars from the real audio. In `scroll` it slides under a fixed
 * ink playhead with the chapters marked along it, and a drag scrubs; in
 * `compact` it fills its line at chat size and a press or a drag seeks. The
 * bars take `--waveform-ink` (default: the ink colour) for what has played.
 */
export const Waveform = forwardRef<HTMLDivElement, WaveformProps>(
  ({ peaks = [], duration = 0, time = 0, levels = [], chapters = [], layout = 'scroll', bars, scrubbing, onSeek, onScrubbingChange, label, state = 'ready', onRetry, className, style, ...rest }, ref) => {
    const t = useMessages(enGeneralMedia);
    const client = useIsClient();
    const d = Math.max(0, duration);
    const scroll = layout === 'scroll';
    const live = layout === 'live';
    const rootEl = useRef<HTMLDivElement | null>(null);
    // `compact`: how many bars fit with a gap of at least one bar's width between them; fewer bars when the line is narrow.
    const [fit, setFit] = useState<number | null>(null);
    const wave = useMemo(
      () => (scroll ? mediaWaveBars(peaks, d, { perSecond: PER_SECOND }) : (live ? [] : mediaWaveBars(peaks, d, { count: Math.min(bars ?? 30, fit ?? Infinity), floor: 0.2 }))),
      [peaks, d, scroll, live, bars, fit],
    );
    useEffect(() => {
      const el = rootEl.current;
      if (layout !== 'compact' || !el || typeof ResizeObserver === 'undefined') return undefined;
      const read = () => {
        const bar = el.querySelector('i')?.getBoundingClientRect().width ?? 0;
        if (bar > 0 && el.clientWidth > 0) setFit(Math.max(4, Math.floor(el.clientWidth / (bar * 2))));
      };
      read();
      const ro = new ResizeObserver(read);
      ro.observe(el);
      return () => ro.disconnect();
    }, [layout, state, peaks.length]);
    const [dragState, setDrag] = useState(false);
    const drag = useRef<{ x: number; t: number } | null>(null);
    const dragging = scrubbing ?? dragState;
    const clampT = (v: number) => Math.min(d, Math.max(0, v));
    const trackRef = useRef<HTMLDivElement | null>(null);
    const lineRef = useRef<HTMLSpanElement | null>(null);
    const tipRef = useRef<HTMLDivElement | null>(null);

    const now = mediaChapterAt(chapters, time);
    const chapter = chapters[now];
    const valueText = chapter
      ? t('general.media.timeIn', { time: formatMediaTime(time), duration: formatMediaTime(d), chapter: chapter.label })
      : t('general.media.timeOf', { time: formatMediaTime(time), duration: formatMediaTime(d) });

    // Slider semantics (role, ARIA, keys) for both layouts; `compact` also takes its pointer handling.
    const seekable = useSeekable({ value: clampT(time), max: d, step: 5, onSeek, valueText, disabled: live });
    const setRoot = (node: HTMLDivElement | null) => {
      (seekable.ref as { current: HTMLElement | null }).current = node;
      rootEl.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
    };

    // `scroll`: the wave slides, so a drag moves time by the distance (the wave's own width per second, measured, not copied).
    const setDragging = (on: boolean) => {
      setDrag(on);
      onScrubbingChange?.(on);
    };
    const secondsPerPixel = () => {
      const w = trackRef.current?.getBoundingClientRect().width ?? 0;
      return w && d ? d / w : 0;
    };
    const scrollPointer = {
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        drag.current = { x: e.clientX, t: time };
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
      },
      onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
        if (!drag.current) return;
        onSeek?.(clampT(drag.current.t - (e.clientX - drag.current.x) * secondsPerPixel()));
      },
      onPointerUp: () => {
        if (!drag.current) return;
        drag.current = null;
        setDragging(false);
      },
      onPointerCancel: () => {
        if (!drag.current) return;
        drag.current = null;
        setDragging(false);
      },
    };

    // The playhead's pill is a DS Tooltip held open over the line, placed by useFloating.
    const tip = useFloating({ open: client && scroll && d > 0, anchor: lineRef, floating: tipRef, side: 'top', align: 'center', offset: 4 });

    if (state !== 'ready')
      return (
        <div ref={ref} data-layout={layout} data-state={state} {...rest} className={clsx(styles.stateBox, className)} style={style}>
          <ChartState className={clsx(styles.state, state !== 'loading' && styles.stateTall)} dense={state === 'loading'} tile state={state} family="line" illustration="files-filled-floor" name={label} retry={!!onRetry} onRetry={onRetry} />
        </div>
      );

    if (live) {
      // A recording: no seeking, the newest level on the right; each new bar grows in there and pushes the rest left.
      const n = bars ?? 80;
      const from = Math.max(0, levels.length - n);
      return (
        <div ref={ref} aria-hidden="true" data-layout={layout} {...rest} className={clsx(styles.root, className)} style={style}>
          {levels.slice(from).map((h, j) => (
            <i key={from + j} className={styles.bar} data-on="" style={{ '--h': Math.max(0.12, Math.min(1, h)).toFixed(3) } as CSSProperties} />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={setRoot}
        data-layout={layout}
        data-scrubbing={dragging ? '' : undefined}
        aria-label={label ?? t('general.media.seek')}
        {...seekable.props}
        {...rest}
        className={clsx(styles.root, className)}
        style={style}
        {...(scroll ? scrollPointer : {})}
      >
        {scroll ? (
          <>
            <div
              ref={trackRef}
              className={styles.track}
              style={{ '--t': clampT(time).toFixed(2), '--d': d, '--bps': PER_SECOND.toFixed(3) } as CSSProperties}
              aria-hidden="true"
            >
              {wave.map((b, j) => (
                <i key={j} className={styles.bar} data-on={b.t <= time ? '' : undefined} style={{ '--bt': b.t.toFixed(3), '--h': b.h.toFixed(3) } as CSSProperties} />
              ))}
              {chapters.map((c, i) => (
                <span key={c.key} className={styles.mark} style={{ '--bt': c.start } as CSSProperties}>
                  <ChapterMarker number={i + 1} label={c.label} current={i === now} />
                </span>
              ))}
            </div>
            <div className={styles.head} aria-hidden="true">
              <span ref={lineRef} className={styles.line} />
            </div>
            {client && d > 0
              ? createPortal(
                  <Tooltip ref={tipRef} placement={tip?.side === 'bottom' ? 'top-center' : 'bottom-center'} className={clsx(floatingClass, styles.tip)} aria-hidden="true">
                    <span className={styles.pill}>
                      <TimeLabel value={time} size="xs" onMedia />
                      {dragging && chapter ? (
                        <Text key={chapter.key} as="span" size={12} tone="inherit" className={styles.where}>
                          {chapter.label}
                        </Text>
                      ) : null}
                    </span>
                  </Tooltip>,
                  document.body,
                )
              : null}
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
