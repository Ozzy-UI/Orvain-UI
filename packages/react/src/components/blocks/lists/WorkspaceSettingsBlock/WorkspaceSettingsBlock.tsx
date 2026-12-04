/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions -- arrow keys bubble up from the focusable rows inside, and Escape from the confirmation's own buttons */
import { useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { iconSettings, type IconSource } from '@orvain/icons';
import { enDataLists } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { ListRow } from '../../../ListRow';
import { Switch } from '../../../Switch';
import { inertProps } from '../../../../internal/inert';
import { useMessages } from '../../../../internal/useMessages';
import { ListTile } from '../ListParts/ListTile';
import { ListToast } from '../ListParts/ListToast';
import { rowArrows, useSlidingHighlight } from '../ListParts/useSlidingHighlight';
import type { SettingsGroupData, SettingsRowData } from '../ListParts/types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/WorkspaceSettingsBlock/WorkspaceSettingsBlock.module.css';
import { LiveRegion } from '../../../LiveRegion';
import { Fold } from '../../../Fold';
import { Divider } from '../../../Divider';
import { Text } from '../../../Text';

export interface WorkspaceSettingsBlockProps {
  /** Heading of the card ("Workspace settings"). */
  title: string;
  /** The line under the heading. */
  description?: string;
  /** The header's icon square. Default: the settings hexagon. */
  icon?: IconSource;
  groups: SettingsGroupData[];
  /** A row opened (link rows). The block marks it as the current page. */
  onOpen?: (id: string) => void;
  /** A switch row toggled. */
  onSwitchChange?: (id: string, checked: boolean) => void;
  /** A danger row confirmed. */
  onDelete?: (id: string) => void;
  /** Undo after a confirmed danger row. */
  onUndoDelete?: (id: string) => void;
  className?: string;
}

/**
 * Settings list: grouped rows (icon square, title, one line, the current value
 * on the trailing edge) under an ink-square header, with one highlight that
 * slides to the row under the pointer or focus. A link row opens its page and
 * is marked as the current one with a flat brand tint. A switch row is the
 * switch as a whole (one tab stop, Space toggles) and its line says what is
 * on. A danger row opens an inline confirmation in a red wash; nothing is
 * removed on the first click and Undo follows. Up, Down, Home and End move
 * between the rows.
 */
export function WorkspaceSettingsBlock({ title, description, icon = iconSettings, groups, onOpen, onSwitchChange, onDelete, onUndoDelete, className }: WorkspaceSettingsBlockProps) {
  const t = useMessages(enDataLists);
  const uid = useId();
  const all = groups.flatMap((g) => g.items);
  const [current, setCurrent] = useState<string | null>(null);
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(all.filter((r) => r.kind === 'switch').map((r) => [r.id, !!r.defaultChecked])));
  const [openDanger, setOpenDanger] = useState<string | null>(null);
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const [toast, setToast] = useState<{ id: string; message: string } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const hl = useSlidingHighlight();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef(new Map<string, HTMLElement | null>());

  const toggle = (r: SettingsRowData) => {
    const next = !on[r.id];
    setOn((s) => ({ ...s, [r.id]: next }));
    setAnnouncement(t(next ? 'data.lists.switchOn' : 'data.lists.switchOff', { name: r.title }));
    onSwitchChange?.(r.id, next);
  };
  const closeDanger = (id: string) => {
    setOpenDanger(null);
    window.setTimeout(hl.refresh, 320);
    rowRefs.current.get(id)?.focus();
  };

  const renderRow = (r: SettingsRowData) => {
    const kind = r.kind ?? 'link';
    const tone = r.tone ?? 'grey';
    const tile = <ListTile icon={r.icon} tone={tone === 'grey' ? 'grey' : tone} />;
    const titleId = `${uid}-${r.id}-t`;
    const lineId = `${uid}-${r.id}-d`;
    if (kind === 'switch') {
      const checked = !!on[r.id];
      const line = checked ? (r.descriptionOn ?? r.description) : (r.descriptionOff ?? r.description);
      return (
        <div
          key={r.id}
          ref={(el) => void rowRefs.current.set(r.id, el)}
          role="switch"
          tabIndex={0}
          className={parts.row}
          data-lrow=""
          data-nav=""
          aria-checked={checked}
          aria-labelledby={titleId}
          aria-describedby={lineId}
          onClick={() => toggle(r)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              toggle(r);
            }
          }}
        >
          {tile}
          <span className={parts.rowText}>
            <Text as="span" size={14} weight="semiBold" tone="inherit" id={titleId}>
              {r.title}
            </Text>
            <Text as="span" size={12} tone="muted" id={lineId}>
              {line}
            </Text>
          </span>
          {/* the switch is the row's picture of its state: inert, so the row is the one control */}
          <span className={parts.rowEnd} {...inertProps(true)}>
            <Switch size="sm" checked={checked} tabIndex={-1} aria-hidden="true" className={parts.toggle} />
          </span>
        </div>
      );
    }
    if (kind === 'danger') {
      const open = openDanger === r.id;
      const done = gone.has(r.id);
      const panelId = `${uid}-${r.id}-c`;
      return (
        <div key={r.id} className={clsx(styles.danger, open && styles.dangerOpen)}>
          <ListRow
            ref={(el) => void rowRefs.current.set(r.id, el)}
            className={parts.lrow}
            tone="danger"
            leading={tile}
            title={r.title}
            description={done ? (r.doneDescription ?? r.description) : r.description}
            data-lrow=""
            data-nav=""
            data-danger=""
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => {
              if (done) {
                setAnnouncement(r.doneDescription ?? '');
                return;
              }
              setOpenDanger(open ? null : r.id);
              if (!open) setAnnouncement(t('data.lists.confirmDeletion'));
              window.setTimeout(hl.refresh, 320);
            }}
          />
          <Fold id={panelId} open={open} fade>
            <div
              className={styles.confirm}
              role="group"
              aria-label={t('data.lists.confirmDeletion')}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  closeDanger(r.id);
                }
              }}
            >
              {r.confirmText ? <p>{r.confirmText}</p> : null}
              <div className={styles.actions}>
                <FlatButton variant="secondary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={() => closeDanger(r.id)}>
                  {t('data.lists.cancel')}
                </FlatButton>
                <FlatButton
                  variant="primary"
                  intent="error"
                  size="xs"
                  pill
                  leftIcon={false}
                  rightIcon={false}
                  onClick={() => {
                    setOpenDanger(null);
                    setGone((s) => new Set(s).add(r.id));
                    setToast({ id: r.id, message: r.doneMessage ?? r.title });
                    rowRefs.current.get(r.id)?.focus();
                    window.setTimeout(hl.refresh, 320);
                    onDelete?.(r.id);
                  }}
                >
                  {r.confirmLabel ?? r.title}
                </FlatButton>
              </div>
            </div>
          </Fold>
        </div>
      );
    }
    return (
      <ListRow
        key={r.id}
        ref={(el) => void rowRefs.current.set(r.id, el)}
        className={clsx(parts.lrow, current === r.id && parts.rowCurrent)}
        leading={tile}
        title={r.title}
        description={r.description}
        meta={r.value ? <span className={parts.rowValue}>{r.value}</span> : undefined}
        chevron
        data-lrow=""
        data-nav=""
        aria-current={current === r.id ? 'true' : undefined}
        onClick={() => {
          setCurrent(r.id);
          setAnnouncement(t('data.lists.opened', { name: r.title }));
          onOpen?.(r.id);
        }}
      />
    );
  };

  return (
    <section className={clsx(parts.root, className)}>
      <div className={parts.card}>
        <div className={parts.hd}>
          <ListTile icon={icon} tone="ink" />
          <div className={parts.hdText}>
            <h3 className={parts.hdTitle}>{title}</h3>
            {description ? <p className={parts.hdLine}>{description}</p> : null}
          </div>
        </div>
        <Divider className={parts.hr} decorative={false} />
        <div
          ref={(el) => {
            boxRef.current = el;
            hl.boxRef.current = el;
          }}
          className={parts.slide}
          {...hl.boxProps}
          onKeyDown={(e) => {
            const n = rowArrows(boxRef.current, e.key, document.activeElement);
            if (n) {
              e.preventDefault();
              n.focus();
            }
          }}
        >
          <span ref={hl.hlRef} className={parts.hl} aria-hidden="true" />
          {groups.map((g, gi) => (
            <div key={g.label}>
              <div className={parts.groupLabel}>
                <span className={parts.ovl} id={`${uid}-g${gi}`}>
                  {g.label}
                </span>
              </div>
              <div className={parts.group} role="group" aria-labelledby={`${uid}-g${gi}`}>
                {g.items.map(renderRow)}
              </div>
            </div>
          ))}
        </div>
        {toast ? (
          <ListToast
            undoable
            message={toast.message}
            onUndo={() => {
              const id = toast.id;
              setGone((s) => {
                const n = new Set(s);
                n.delete(id);
                return n;
              });
              setToast(null);
              setAnnouncement(t('data.lists.restored'));
              onUndoDelete?.(id);
            }}
            onDone={() => setToast(null)}
          />
        ) : null}
        <LiveRegion role="status" message={announcement} />
      </div>
    </section>
  );
}
