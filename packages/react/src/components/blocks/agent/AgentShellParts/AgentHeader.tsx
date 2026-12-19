import { isValidElement, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { AiMark, type AiMarkState, type AiMarkTint } from '../../../AiMark';
import { Logo } from '../../../Asset';
import { Fold } from '../../../Fold';
import { KeyValueItem, KeyValueList } from '../../../KeyValueList';
import { Text } from '../../../Text';
import { AgentPill } from './AgentPill';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** One big light numeral in the header: its value, an optional unit ("/6"), its label. */
export interface AgentHeaderKpi {
  key: string;
  /** The figure: text or a node (an `AnimatedNumber`). Shown in tabular figures. */
  value: ReactNode;
  /** A smaller, muted tail after the value ("/6", "%"). */
  unit?: ReactNode | undefined;
  label: ReactNode;
  /** `waiting` colours the figure amber, `muted` greys it. */
  tone?: 'waiting' | 'muted' | undefined;
}

/** The run pill: its state and words. `attrs` land on the pill (a `data-*`, a `role`). */
export interface AgentHeaderPillSpec {
  /** `running`, `waiting`, `failed`, `done` or `clock` (see AgentPill). */
  tone: string;
  label: ReactNode;
  attrs?: HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string | undefined> | undefined;
}

/** "Working in" tiles: a label and the apps at work. `attrs` land on the tile row. */
export interface AgentHeaderNow {
  label: ReactNode;
  apps: LogoName[];
  attrs?: HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string | undefined> | undefined;
}

export interface AgentHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The star on the left: `{ state, tint }` for the default round AiMark, or any node (a Logo tile, an Avatar). */
  mark?: ReactNode | { state?: AiMarkState | undefined; tint?: AiMarkTint | undefined } | undefined;
  title: ReactNode;
  subtitle?: ReactNode | undefined;
  /** `waiting` or `failed` colours the subtitle. */
  subtitleTone?: string | undefined;
  /** The run state of the block (`running`, `waiting`, `paused`, `done`, `idle`, `failed`); set as `data-tone` on the header. */
  tone?: string | undefined;
  /** The run pill: `{ tone, label, attrs? }`, or your own node. The default pill has `role="status"` (not the `clock` one). */
  pill?: AgentHeaderPillSpec | ReactNode | undefined;
  /** After the pill: the fold toggle (AgentFoldToggle), a SegmentedControl, buttons. */
  actions?: ReactNode | undefined;
  /** The big light numerals under the top row. */
  kpis?: AgentHeaderKpi[] | undefined;
  /** The apps at work, on the right of the numerals. */
  now?: AgentHeaderNow | undefined;
  /** Extra rows under the numerals, above the strip. */
  children?: ReactNode;
  /** The progress strip at the bottom (a SegmentedProgress `tone="ink"`). */
  strip?: ReactNode | undefined;
  /** Folded: the numerals, children and strip close in place; only the top row stays. */
  folded?: boolean | undefined;
  /** The block is loading or failed: only the title and the actions stay, no subtitle, pill or figures. */
  blank?: boolean | undefined;
}

const isPillSpec = (p: unknown): p is AgentHeaderPillSpec =>
  typeof p === 'object' && p !== null && !isValidElement(p) && 'tone' in p && 'label' in p;
const isMarkSpec = (m: unknown): m is { state?: AiMarkState; tint?: AiMarkTint } =>
  typeof m === 'object' && m !== null && !isValidElement(m) && !Array.isArray(m);

/**
 * The ink header of an agent block: a round AiMark, title and subtitle, a soft pill and
 * actions in the top row; then the big light numerals with the apps at work, extra rows
 * and a progress strip, which fold away with `folded`. No glow, no ring: a flat ink
 * surface. Every agent block's header fits it with no header CSS of its own. Internal.
 *
 * @example
 * <AgentHeader
 *   mark={{ state: 'thinking' }} title="Launch run" subtitle="Writing the pricing page" tone="running"
 *   pill={{ tone: 'running', label: 'Running' }}
 *   actions={<AgentFoldToggle folded={folded} onToggle={toggle} />}
 *   kpis={[{ key: 'cost', value: '$2.40', label: 'Spent' }, { key: 'steps', value: 3, unit: '/6', label: 'Steps' }]}
 *   now={{ label: 'Working in', apps: ['notion'] }} strip={<SegmentedProgress tone="ink" segments={segments} />}
 *   folded={folded}
 * />
 */
export function AgentHeader({
  mark,
  title,
  subtitle,
  subtitleTone,
  tone,
  pill,
  actions,
  kpis,
  now,
  children,
  strip,
  folded,
  blank,
  className,
  ...rest
}: AgentHeaderProps) {
  const markNode =
    mark == null || isMarkSpec(mark) ? (
      <AiMark appearance="star" size="md" shape="round" state={mark?.state ?? 'idle'} {...(mark?.tint ? { tint: mark.tint } : {})} />
    ) : (
      (mark as ReactNode)
    );
  const pillNode = isPillSpec(pill) ? (
    <AgentPill tone={pill.tone} {...(pill.tone === 'clock' ? {} : { role: 'status' })} {...pill.attrs}>
      {pill.label}
    </AgentPill>
  ) : (
    pill
  );
  const hasBody = !blank && ((kpis != null && kpis.length > 0) || now != null || children != null || strip != null);
  return (
    <div className={clsx(shell.header, className)} data-tone={tone} data-folded={folded ? '' : undefined} {...rest}>
      <div className={shell.top}>
        {markNode}
        <div className={shell.titles}>
          <Text as="span" size={14} weight="semiBold" leading="inherit" tone="inherit" family="inherit" truncate className={shell.title}>
            {title}
          </Text>
          {subtitle != null && !blank && (
            <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate className={shell.sub} data-tone={subtitleTone}>
              {subtitle}
            </Text>
          )}
        </div>
        {!blank && pillNode}
        {actions}
      </div>
      {hasBody && (
        <Fold open={!folded} fade>
          {((kpis != null && kpis.length > 0) || now != null) && (
            <div className={shell.kpis}>
              {kpis != null && kpis.length > 0 && (
                <KeyValueList className={shell.kpiList} size="xl" valueFirst>
                  {kpis.map((k) => (
                    <KeyValueItem key={k.key} label={k.label} data-tone={k.tone}>
                      {k.value}
                      {k.unit != null && <span className={shell.kpiUnit}>{k.unit}</span>}
                    </KeyValueItem>
                  ))}
                </KeyValueList>
              )}
              {now != null && (
                <div className={shell.now}>
                  <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={shell.nowLabel}>
                    {now.label}
                  </Text>
                  <span className={shell.nowTiles} data-tone={tone} {...now.attrs}>
                    {now.apps.map((a) => (
                      <Logo key={a} name={a} appearance="tile" tileSize="sm" />
                    ))}
                  </span>
                </div>
              )}
            </div>
          )}
          {children}
          {strip != null && <div className={shell.strip}>{strip}</div>}
        </Fold>
      )}
    </div>
  );
}
