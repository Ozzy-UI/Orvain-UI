import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { Logo, type LogoTileSize } from '../../../Asset';
import { Text } from '../../../Text';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentLogoStackProps extends HTMLAttributes<HTMLSpanElement> {
  /** The apps, first to last. Each is a DS `Logo appearance="tile"`. */
  apps: LogoName[];
  /** The tile size, a Logo `tileSize`. Default `xs`. */
  tileSize?: LogoTileSize | undefined;
  /** Shows at most this many tiles, then `+N`. Default: all of them. */
  max?: number | undefined;
}

/**
 * The apps an agent works in, as a row of overlapping Logo tiles. The overlap is a
 * spacing token, a later tile sits over the one before it (no z-index maths, no ring
 * or halo), and `max` folds the rest into a quiet `+N`. Other attributes
 * (`data-rail-node`, `aria-label`...) go on the row. Internal.
 *
 * @example
 * <AgentLogoStack apps={['notion', 'slack', 'github']} tileSize="sm" max={3} />
 */
export function AgentLogoStack({ apps, tileSize = 'xs', max, className, ...rest }: AgentLogoStackProps) {
  const shown = max != null ? apps.slice(0, max) : apps;
  const more = apps.length - shown.length;
  return (
    <span className={clsx(shell.stack, className)} {...rest}>
      {shown.map((a) => (
        <Logo key={a} name={a} appearance="tile" tileSize={tileSize} />
      ))}
      {more > 0 && (
        <Text as="span" size={12} weight="medium" leading="none" tone="inherit" numeric className={shell.stackMore}>
          +{more}
        </Text>
      )}
    </span>
  );
}
