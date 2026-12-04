import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { Input } from '../../../Input';
import { type CSSProperties, useId, useState } from 'react';
import { GlideBox } from './GlideBox';
import { Ic } from './Ic';
import { IconTile } from '../../../IconTile';
import { MediaTile } from '../../../MediaTile';

export function IntegrationsPanel() {
  const { content, t } = useNavbarEnv();
  const g = content.panels.integrations;
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const hits = g.items.filter((x) => !q || x.name.toLowerCase().includes(q));
  const inputId = useId();
  return (
    <div className={styles.inp}>
      <Input
        id={inputId}
        size={40}
        appearance="filled"
        leadingIcon={<Ic n="search" />}
        aria-label={t('data.navbar.filterIntegrations')}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={g.placeholder.replace('{count}', String(g.items.length))}
        autoComplete="off"
        spellCheck={false}
      />
      <GlideBox className={clsx(styles.itiles, styles.hlh)} resetKey={q}>
        {g.items.map((x) => (
          <MediaTile
            key={x.name}
            as="button"
            surface="card"
            align="center"
            size="sm"
            sharedHighlight
            className={styles.itile}
            media={
              <IconTile appearance="flat" intent="black" size={36} shape="rounded" className={clsx(styles.itSq, x.dark && styles.itSqDk)} style={x.color ? ({ '--icon-tile-bg': x.color } as CSSProperties) : undefined}>
                <Ic n={x.icon} size={18} />
              </IconTile>
            }
            label={x.name}
            data-pl
            data-gi
            data-go={x.name}
            hidden={!!q && !x.name.toLowerCase().includes(q)}
          />
        ))}
        {hits.length === 0 ? (
          <p className={styles.inone}>
            {t('data.navbar.noIntegration', { query: query.trim() })}{' '}
            <span className={styles.lnkText}><FlatButton pill variant="quiet" size="2xs" bare inherit iconMotion="nudge" leftIcon={false} data-pl data-go={g.request} swapRightIcon={<Ic n="arrowR" size={14} />}>{g.request}</FlatButton></span>
          </p>
        ) : null}
      </GlideBox>
    </div>
  );
}
