import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { UploadLineMotion, type UploadLineFrame, type UploadLineStatus, type UploadState } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadLineProps {
  /** 0 to 100. */
  pct: number;
  /** What the transfer is doing: drives running, slack (paused), error and the finish. */
  state: UploadState;
  /** Accessible name of the progress bar. */
  label: string;
  /** The line is drawing a transfer in flight (streak and halo run). */
  live?: boolean;
  /** A kink where a file of the batch broke (the line stays brand up to it). */
  kinked?: boolean;
  /** Contract into the start, then call `onFinished` (the check takes over). */
  finish?: boolean;
  onFinished?: () => void;
  /** A faint full-width track behind the line. */
  track?: boolean;
  /** The line sits on a dark fill: the streak is white. */
  onDark?: boolean;
  className?: string;
  /** How high the running line rides above the foot, px. */
  lift?: number;
  /** Where the slack line comes to rest, px above the foot. */
  rest?: number;
  /** How far the line sags when paused. */
  sag?: number;
  /** Stroke width. */
  sw?: number;
  /** Inset of the stroke from the host's ends. */
  inset?: number;
  /** Diameter of the comet head (0 for none). */
  head?: number;
  /** A streak travels along the line while it runs. */
  streak?: boolean;
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMPTY: UploadLineFrame = { width: 1, height: 12, main: '', err: '', streak: '', head: null, headHidden: true };
const STATUS: UploadLineStatus = { tone: 'brand', slack: false, kinked: false, healing: false };

/**
 * The upload progress line: 2px on a track, a comet head and a streak while it
 * runs, slack when paused (it sags, springs flat and greys), a kink where it
 * broke, and a contraction into a check at the end. The shared piece of the
 * file-upload family: rows, tiles, the failure card and (later) the batch card
 * all draw it. Internal to the upload blocks.
 */
export function UploadLine({ pct, state, label, live, kinked = false, finish = false, onFinished, track = false, onDark = false, className, lift, rest, sag, sw, inset, head, streak }: UploadLineProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef<UploadLineMotion | null>(null);
  const [frame, setFrame] = useState<UploadLineFrame>(EMPTY);
  const [status, setStatus] = useState<UploadLineStatus>(STATUS);
  const first = useRef(true);
  const prev = useRef<UploadState>(state);
  const done = useRef(onFinished);
  const prevKink = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const m = new UploadLineMotion({ lift, rest, sag, sw, inset, head, streak, reducedMotion: reduced }, setFrame, setStatus);
    motionRef.current = m;
    m.setWidth(host.clientWidth);
    const ro = new ResizeObserver(() => m.setWidth(host.clientWidth));
    ro.observe(host);
    return () => {
      ro.disconnect();
      m.destroy();
      motionRef.current = null;
      first.current = true;
    };
  }, [lift, rest, sag, sw, inset, head, streak]);

  useEffect(() => {
    done.current = onFinished;
  });

  useEffect(() => {
    motionRef.current?.set(pct);
  }, [pct, frame.width]);

  useEffect(() => {
    const m = motionRef.current;
    if (!m) return;
    const was = prev.current;
    prev.current = state;
    if (first.current) {
      first.current = false;
      if (state === 'queued') m.tone('muted');
      else if (state === 'paused') m.pause(false);
      else if (state === 'failed') {
        m.pause(false);
        m.tone('err');
      } else if (state === 'done' || state === 'canceled') m.tone('gone');
      return;
    }
    if (state === was) return;
    if (state === 'paused') m.pause();
    else if (state === 'uploading') m.resume('brand', was === 'paused' || was === 'failed');
    else if (state === 'failed') {
      m.pause();
      m.tone('err');
    } else if (state === 'done') m.tone('gone');
    else if (state === 'queued') m.tone('muted');
    else if (state === 'canceled') m.tone('gone');
  }, [state, frame.width]);

  useEffect(() => {
    const m = motionRef.current;
    if (!m || prevKink.current === kinked) return;
    prevKink.current = kinked;
    m.kink(kinked);
  }, [kinked, frame.width]);

  useEffect(() => {
    const m = motionRef.current;
    if (!m || !finish) return;
    m.set(100);
    m.contract(() => done.current?.());
  }, [finish]);

  const showHead = !!head && frame.head && !frame.headHidden;
  return (
    <div
      ref={hostRef}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      data-tone={status.tone}
      className={clsx(styles.lnh, live && !status.slack && styles.lnhLive, status.slack && styles.lnhSlack, status.kinked && styles.lnhKinked, track && styles.lnhTrack, track && (state === 'done') && styles.lnhTrackOff, onDark && styles.lnhOn, className)}
    >
      <svg className={styles.lns} aria-hidden="true" width={frame.width} height={frame.height} viewBox={`0 0 ${frame.width} ${frame.height}`}>
        <path className={styles.lm} d={frame.main} strokeWidth={sw ?? 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path className={styles.le} d={frame.err} strokeWidth={sw ?? 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {streak ? <path className={styles.lk} d={frame.streak} strokeWidth={sw ?? 2} fill="none" strokeLinecap="round" pathLength={100} /> : null}
        {showHead && frame.head ? (
          <g className={styles.lhd} transform={`translate(${frame.head.x.toFixed(1)} ${frame.head.y.toFixed(2)})`}>
            <circle className={styles.lha} r={(head ?? 0) * 0.9} cx={0} cy={0} />
            <circle className={styles.ldt} r={(head ?? 0) / 2} cx={0} cy={0} />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
