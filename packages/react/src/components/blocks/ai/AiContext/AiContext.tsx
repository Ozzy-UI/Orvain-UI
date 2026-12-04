import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { iconCheck, iconCloseSmall, iconWarning } from '@orvain/icons';
import { enGeneralAiContext, formatCompactCount } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { SourceTile } from '../../../../internal/SourceTile';
import { AiMark, type AiMarkSize, type AiMarkState } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Avatar } from '../../../Avatar';
import type { PersonaId } from '../../../Avatar/personas';
import { FlatButton } from '../../../FlatButton';
import { Link } from '../../../Link';
import { IconBase } from '../../../Icon/IconBase';
import { IconButton } from '../../../IconButton';
import { SegmentedProgress, type SegmentedProgressGroup, type SegmentedProgressStatus } from '../../../SegmentedProgress';
import { StepRow } from '../../../StepRow';
import { Switch } from '../../../Switch';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/ai/AiContext/AiContext.module.css';

/** `compact`: in the AiContextRing popover, with no footer. */
export type AiContextAppearance = 'default' | 'compact';
/** The rows that open: the files, and the conversation. */
export type AiContextRow = 'files' | 'conversation';

export interface AiContextPerson {
  name: string;
  initials?: string;
  src?: string;
  persona?: PersonaId;
}

/** A part of the set-up (instructions, tools, memory), led by where it came from. */
export interface AiContextPart {
  key: string;
  name: string;
  /** One quiet line ("9 tools from Stripe, Zendesk, Notion and Linear"). */
  description?: string;
  tokens: number;
  /** Led by these app tiles (the tools). */
  apps?: LogoName[];
  /** Led by this face (memory about you). Without apps or a person, the Rising star leads. */
  person?: AiContextPerson;
}

/** A file you gave it. */
export interface AiContextFile {
  key: string;
  app: LogoName;
  name: string;
  /** Where it came from ("Notion page · added 9:14"). */
  meta?: string;
  tokens: number;
}

/** A group of turns on one topic. */
export interface AiContextTurns {
  key: string;
  /** When it started ("9:12"). */
  at: string;
  title: string;
  turns: number;
  tokens: number;
  /** The group being written now: shown as Now, never summarised. */
  live?: boolean;
}

export interface AiContextSummaryLine {
  key: string;
  app?: LogoName;
  person?: AiContextPerson;
  text: string;
}

/** Older turns folded into one summary. */
export interface AiContextSummary {
  /** The span it covers ("9:12 – 12:05"). */
  at: string;
  turns: number;
  tokens: number;
  /** What it gave back. */
  freed: number;
  /** What was kept, led by where it came from. */
  lines?: AiContextSummaryLine[];
}

export interface AiContextProps extends HTMLAttributes<HTMLDivElement> {
  /** The model's window, in tokens. */
  window: number;
  /** The set-up, in order. */
  parts: AiContextPart[];
  files?: AiContextFile[];
  /** The conversation, oldest first. After a summary, only the turns since. */
  turns?: AiContextTurns[];
  /** Older turns, folded. */
  summary?: AiContextSummary;
  /** You, leading the conversation row beside the star. */
  you?: AiContextPerson;
  /** When the chat started ("9:12"). */
  since?: string;
  /** Files taken out (controlled): each shows as a receipt with Undo. */
  removedFiles?: string[];
  defaultRemovedFiles?: string[];
  onRemovedFilesChange?: (keys: string[]) => void;
  onRemoveFile?: (key: string) => void;
  onUndoRemove?: (key: string) => void;
  /** Summarising the older turns: the star thinks, they shimmer and their ticks dim. */
  summarizing?: boolean;
  /** Replying: the star writes. */
  replying?: boolean;
  onSummarize?: () => void;
  onUndoSummary?: () => void;
  /** Summarises older turns on its own at this share. Default 0.95. */
  autoSummarizeAt?: number;
  autoSummarize?: boolean;
  defaultAutoSummarize?: boolean;
  onAutoSummarizeChange?: (on: boolean) => void;
  /** Past this share it says Nearly full. Default 0.85. */
  nearAt?: number;
  /** For "about N turns left". Default 1400. */
  tokensPerTurn?: number;
  /** The open row (controlled). */
  open?: AiContextRow | null;
  defaultOpen?: AiContextRow | null;
  onOpenChange?: (row: AiContextRow | null) => void;
  onNewChat?: () => void;
  /** Default `default`. */
  appearance?: AiContextAppearance;
  /** Token counts ("142.4k"). */
  format?: (tokens: number) => string;
}

const k1 = (n: number) => {
  const s = formatCompactCount(n);
  return /k$/.test(s) && !s.includes('.') ? s.replace('k', '.0k') : s;
};

/**
 * AiContext — what the assistant holds for a chat, and how much room is left.
 * One light card: the Rising star and the count; a ruler of fine ticks
 * (SegmentedProgress `ticks`, one per 2k), set-up then files then the
 * conversation, the free room as dots; then the parts as rows led by where
 * they came from. Point at a row and its ticks light. Remove a file and its
 * ticks drop to dots, then the ruler closes up and a receipt offers Undo.
 * Near the limit one note offers to summarise; the older turns fold into one
 * Summary row.
 */
export const AiContext = forwardRef<HTMLDivElement, AiContextProps>(
  (
    {
      window: size,
      parts,
      files = [],
      turns = [],
      summary,
      you,
      since,
      removedFiles,
      defaultRemovedFiles = [],
      onRemovedFilesChange,
      onRemoveFile,
      onUndoRemove,
      summarizing = false,
      replying = false,
      onSummarize,
      onUndoSummary,
      autoSummarizeAt = 0.95,
      autoSummarize: autoProp,
      defaultAutoSummarize = true,
      onAutoSummarizeChange,
      nearAt = 0.85,
      tokensPerTurn = 1400,
      open: openProp,
      defaultOpen = null,
      onOpenChange,
      onNewChat,
      appearance = 'default',
      format: formatProp,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiContext);
    const format = formatProp ?? k1;
    const [removed, setRemoved] = useControllableState({ value: removedFiles, defaultValue: defaultRemovedFiles, onChange: onRemovedFilesChange, name: 'AiContext' });
    const [auto, setAuto] = useControllableState({ value: autoProp, defaultValue: defaultAutoSummarize, onChange: onAutoSummarizeChange, name: 'AiContext' });
    const [open, setOpen] = useControllableState<AiContextRow | null>({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: 'AiContext' });
    const [going, setGoing] = useState<string | null>(null);
    const [focus, setFocus] = useState<string | null>(null);
    const [read, setRead] = useState(false);
    const goTimer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(goTimer.current), []);
    useEffect(() => {
      if (!summary) setRead(false);
    }, [summary]);

    const compact = appearance === 'compact';
    const kept = files.filter((f) => !removed.includes(f.key));
    const older = turns.filter((c) => !c.live);
    const setupK = parts.reduce((a, p) => a + p.tokens, 0);
    const filesK = kept.reduce((a, f) => a + f.tokens, 0);
    const chatK = (summary?.tokens ?? 0) + turns.reduce((a, c) => a + c.tokens, 0);
    const used = setupK + filesK + chatK;
    const share = size > 0 ? used / size : 0;
    const toAuto = autoSummarizeAt * size - used;
    const left = Math.max(0, Math.round(toAuto / tokensPerTurn));
    const near = share > nearAt && !summarizing;
    const turnCount = turns.reduce((a, c) => a + c.turns, 0);

    const star: AiMarkState = summarizing ? 'thinking' : replying ? 'responding' : 'idle';
    const sub = summarizing
      ? t('general.aiContext.sub.summarizing', { count: older.reduce((a, c) => a + c.turns, 0) })
      : replying
        ? t('general.aiContext.sub.replying')
        : near && !summary
          ? t('general.aiContext.sub.near')
          : t('general.aiContext.sub.idle');

    /* the ruler */
    const nameOf = (key: string | null) => {
      if (!key) return null;
      const [g, id] = key.split(':') as [string, string | undefined];
      if (g === 'p') {
        const p = parts.find((x) => x.key === id);
        return p ? { g: 'setup', name: p.name, k: p.tokens } : null;
      }
      if (g === 'f') {
        const f = kept.find((x) => x.key === id);
        return f ? { g: 'files', name: f.name, k: f.tokens } : null;
      }
      if (g === 't') {
        const c = turns.find((x) => x.key === id);
        return c ? { g: 'conversation', name: c.title, k: c.tokens } : null;
      }
      if (g === 's' && summary) return { g: 'conversation', name: t('general.aiContext.summaryTitle', { count: summary.turns }), k: summary.tokens };
      return null;
    };
    const focused = nameOf(focus);
    const groupK: Record<string, number> = { setup: setupK, files: filesK, conversation: chatK };
    const cap = (g: string, name: string) => (focused?.g === g ? { label: focused.name, value: format(focused.k) } : focus === g ? { label: name, value: format(groupK[g] ?? 0) } : { label: name });
    const turnStatus = (c: AiContextTurns): SegmentedProgressStatus => (summarizing && !c.live ? 'paused' : c.live && replying ? 'running' : 'done');
    const groups: SegmentedProgressGroup[] = [
      { key: 'setup', tone: 'muted', ...cap('setup', t('general.aiContext.group.setup')), segments: parts.map((p) => ({ key: `p:${p.key}`, status: 'done', weight: p.tokens, label: p.name })) },
      { key: 'files', tone: 'strong', ...cap('files', t('general.aiContext.group.files')), segments: kept.map((f) => ({ key: `f:${f.key}`, status: going === f.key ? 'skipped' : 'done', weight: f.tokens, label: f.name })) },
      {
        key: 'conversation',
        tone: 'sky',
        ...cap('conversation', t('general.aiContext.group.conversation')),
        segments: [
          ...(summary ? [{ key: 's:summary', status: 'done' as const, weight: summary.tokens, label: t('general.aiContext.summaryTitle', { count: summary.turns }) }] : []),
          ...turns.map((c) => ({ key: `t:${c.key}`, status: turnStatus(c), weight: c.tokens, label: c.title })),
        ],
      },
    ];
    const isGroup = focus === 'setup' || focus === 'files' || focus === 'conversation';
    const hover = (key: string) => ({ onPointerEnter: () => setFocus(key) });

    const remove = (key: string) => {
      onRemoveFile?.(key);
      setFocus(null);
      setGoing(key);
      clearTimeout(goTimer.current);
      const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      goTimer.current = setTimeout(() => {
        setGoing(null);
        setRemoved([...removed.filter((x) => x !== key), key]);
      }, still ? 0 : 650);
    };
    const undoRemove = (key: string) => {
      setRemoved(removed.filter((x) => x !== key));
      onUndoRemove?.(key);
    };
    const toggle = (row: AiContextRow) => setOpen(open === row ? null : row);

    const face = (p: AiContextPerson, cls: string | undefined) => (
      <Avatar {...(cls ? { className: cls } : {})} size={24} variant={p.src || p.persona ? 'imageWithBg' : 'text'} name={p.name} alt="" {...(p.src ? { src: p.src } : {})} {...(p.persona ? { persona: p.persona } : {})} {...(p.initials ? { initials: p.initials } : {})} />
    );
    const stack = (apps: LogoName[]) => (
      <span className={styles.stack} aria-hidden="true">
        {apps.slice(0, 4).map((a) => (
          <SourceTile key={a} app={a} size="xs" />
        ))}
      </span>
    );
    const starMark = (s: AiMarkState = 'idle', size: AiMarkSize = 'xs') => <AiMark appearance="star" size={size} state={s} />;
    const size_ = (n: number) => <AnimatedNumber className={styles.k} value={n} format={format} />;

    return (
      <div ref={ref} className={clsx(styles.root, className)} data-appearance={appearance} data-near={near || undefined} onPointerLeave={() => setFocus(null)} {...rest}>
        <header className={styles.head}>
          <AiMark appearance="star" size={compact ? 'xsm' : 'sm'} state={star} />
          <div className={styles.titles}>
            <Text as="h3" size={14} weight="semiBold" leading={20} tone="inherit" family="inherit" className={styles.title}>{t('general.aiContext.title')}</Text>
            <Text size={12} weight="inherit" leading={18} tone="inherit" family="inherit" className={styles.subtitle} key={sub}>
              <AiShimmerText active={summarizing || replying}>{sub}</AiShimmerText>
            </Text>
          </div>
        </header>

        <div className={styles.num}>
          <span className={styles.big}>
            <AnimatedNumber value={used} format={format} />
            <small>{t('general.aiContext.of', { window: formatCompactCount(size) })}</small>
          </span>
          <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={styles.left}>
            <AnimatedNumber className={styles.pct} value={Math.round(share * 100)} format={(v) => `${Math.round(v)}%`} />
            <span>{toAuto <= 0 ? t('general.aiContext.summarizingShort') : t('general.aiContext.turnsLeft', { count: share > nearAt ? left : Math.max(1, Math.round(left / 5) * 5) })}</span>
          </Text>
        </div>

        <SegmentedProgress
          className={styles.ruler}
          appearance="ticks"
          groups={groups}
          max={size}
          ticks={100}
          threshold={autoSummarizeAt}
          thresholdLabel={t('general.aiContext.threshold', { pct: Math.round(autoSummarizeAt * 100) })}
          thresholdWarm={near}
          highlight={isGroup ? null : focus}
          activeGroup={isGroup ? focus : null}
          freeLabel={t('general.aiContext.free', { size: format(Math.max(0, size - used)) })}
          label={t('general.aiContext.ruler', { used: format(used), window: formatCompactCount(size) })}
          onSegmentHover={(key) => key && setFocus(key)}
        />

        {near && !summary && onSummarize && (
          <div className={styles.near} role="status">
            <IconBase icon={iconWarning} size={14} aria-hidden="true" />
            <p>
              <b>{t('general.aiContext.nearTitle')}</b> {t('general.aiContext.nearText', { count: left })}
            </p>
            <FlatButton variant="primary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={onSummarize}>
              {t('general.aiContext.summarizeNow')}
            </FlatButton>
          </div>
        )}

        <ul className={styles.rows}>
          {parts.map((p) => (
            <StepRow
              key={p.key}
              className={styles.row}
              quiet
              railNode={null}
              tile={p.apps?.length ? stack(p.apps) : p.person ? face(p.person, styles.rowFace) : starMark()}
              title={p.name}
              meta={p.description}
              aside={size_(p.tokens)}
              lit={focus === `p:${p.key}`}
              {...hover(`p:${p.key}`)}
            />
          ))}
          {files.length > 0 && (
            <StepRow
              className={styles.row}
              quiet
              railNode={null}
              tile={stack(kept.map((f) => f.app))}
              title={t('general.aiContext.files')}
              meta={kept.length === 1 ? t('general.aiContext.filesSubOne') : t('general.aiContext.filesSub', { count: kept.length })}
              aside={size_(filesK)}
              open={open === 'files'}
              onToggle={() => toggle('files')}
              lit={focus === 'files' || focused?.g === 'files'}
              {...hover('files')}
            >
              <ul className={styles.subs}>
                {files.map((f) =>
                  removed.includes(f.key) ? (
                    <li key={f.key} className={styles.sub} data-receipt="">
                      <SourceTile app={f.app} size="sm" muted />
                      <span className={styles.lb}>
                        <s>{f.name}</s>
                        <span>{t('general.aiContext.removed')}</span>
                      </span>
                      <Text as="span" size={12} weight="medium" leading={16} tone="inherit" family="inherit" className={styles.freed}>
                        <IconBase icon={iconCheck} size={11} aria-hidden="true" />
                        {t('general.aiContext.freed', { size: format(f.tokens) })}
                      </Text>
                      <Link tone="ink" size={12} onClick={() => undoRemove(f.key)}>
                        {t('general.aiContext.undo')}
                      </Link>
                    </li>
                  ) : (
                    <li key={f.key} className={styles.sub} data-going={going === f.key || undefined} data-lit={focus === `f:${f.key}` || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus(`f:${f.key}`))}>
                      <SourceTile app={f.app} size="sm" />
                      <span className={styles.lb}>
                        <b>{f.name}</b>
                        {f.meta != null && <span>{f.meta}</span>}
                      </span>
                      <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric className={styles.sk}>{format(f.tokens)}</Text>
                      <IconButton icon={iconCloseSmall} size={24} shape="round" className={styles.x} aria-label={t('general.aiContext.removeFile', { name: f.name })} onClick={() => remove(f.key)} />
                    </li>
                  ),
                )}
              </ul>
            </StepRow>
          )}
          {(turns.length > 0 || summary) && (
            <StepRow
              className={styles.row}
              quiet
              railNode={null}
              tile={
                <span className={styles.pair} aria-hidden="true">
                  {you ? face(you, styles.rowFace) : null}
                  {starMark(replying ? 'responding' : 'idle')}
                </span>
              }
              title={t('general.aiContext.conversation')}
              meta={summary ? t('general.aiContext.afterSummary', { count: turnCount }) : since ? t('general.aiContext.conversationSub', { count: turnCount, at: since }) : t('general.aiContext.turns', { count: turnCount })}
              aside={
                <>
                  {!compact && !summary && !summarizing && onSummarize && (
                    <FlatButton className={styles.sumBtn} variant="secondary" intent="neutral" surface="raised" size="2xs" pill leftIcon={false} rightIcon={false} onClick={onSummarize}>
                      {t('general.aiContext.summarize')}
                    </FlatButton>
                  )}
                  {size_(chatK)}
                </>
              }
              open={open === 'conversation'}
              onToggle={() => toggle('conversation')}
              lit={focus === 'conversation' || focused?.g === 'conversation'}
              {...hover('conversation')}
            >
              <ul className={styles.subs}>
                {summary && (
                  <li className={styles.sub} data-summary="" data-lit={focus === 's:summary' || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus('s:summary'))}>
                    <span className={styles.at}>{summary.at.split(' ')[0]}</span>
                    <span className={styles.lb}>
                      <b>{t('general.aiContext.summaryTitle', { count: summary.turns })}</b>
                      <span>{summary.at}</span>
                    </span>
                    <Text as="span" size={12} weight="medium" leading={16} tone="inherit" family="inherit" className={styles.freed}>
                      <IconBase icon={iconCheck} size={11} aria-hidden="true" />
                      {t('general.aiContext.freed', { size: format(summary.freed) })}
                    </Text>
                    <span className={styles.links}>
                      {summary.lines?.length ? (
                        <Link tone="ink" size={12} aria-expanded={read} onClick={() => setRead(!read)}>
                          {read ? t('general.aiContext.hide') : t('general.aiContext.read')}
                        </Link>
                      ) : null}
                      {onUndoSummary && (
                        <Link tone="ink" size={12} onClick={onUndoSummary}>
                          {t('general.aiContext.undo')}
                        </Link>
                      )}
                    </span>
                    {read && summary.lines?.length ? (
                      <div className={styles.kept}>
                        {summary.lines.map((l) => (
                          <p key={l.key}>
                            <span className={styles.glyph}>{l.app ? <SourceTile app={l.app} size="xs" /> : l.person ? face(l.person, styles.lineFace) : starMark('idle', '2xs')}</span>
                            {l.text}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </li>
                )}
                {turns.map((c) => {
                  const run = summarizing && !c.live;
                  return (
                    <li key={c.key} className={styles.sub} data-run={run || undefined} data-lit={focus === `t:${c.key}` || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus(`t:${c.key}`))}>
                      <span className={styles.at} data-now={c.live || undefined}>
                        {c.live ? t('general.aiContext.now') : c.at}
                      </span>
                      <span className={styles.lb}>
                        <b>{run ? <AiShimmerText>{c.title}</AiShimmerText> : c.title}</b>
                        <span>
                          {t('general.aiContext.turns', { count: c.turns })}
                          {c.live && replying ? ` · ${t('general.aiContext.writing')}` : ''}
                        </span>
                      </span>
                      <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric className={styles.sk}>{format(c.tokens)}</Text>
                    </li>
                  );
                })}
              </ul>
            </StepRow>
          )}
        </ul>

        {!compact && (
          <footer className={styles.foot}>
            <Switch labelLayout="beside" size="sm" label={t('general.aiContext.autoSummarize', { pct: Math.round(autoSummarizeAt * 100) })} checked={auto} onCheckedChange={setAuto} />
            {onNewChat && (
              <Link tone="ink" size={12} onClick={onNewChat}>
                {t('general.aiContext.newChat')}
              </Link>
            )}
          </footer>
        )}
      </div>
    );
  },
);
AiContext.displayName = 'AiContext';
