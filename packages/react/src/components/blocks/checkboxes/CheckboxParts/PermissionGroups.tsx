import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Divider } from '../../../Divider';
import { RollText } from '../../../RollText';
import { IconBase } from '../../../Icon/IconBase';
import { ProgressRing } from '../../../ProgressRing';
import { iconChevronDown, iconCrown, iconLock, iconShield, iconUndo, type IconSource } from '@orvain/icons';
import {
  enDataCheckboxes,
  permissionChanges,
  permissionCount,
  permissionMark,
  permissionState,
  presetKeys,
  reducedMotion,
  togglePermissionGroup,
  type IconTone,
  type PermissionGroup,
  type PermissionItem,
  type PermissionPreset,
  type PermissionState,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { SegmentedControl } from '../../../SegmentedControl';
import { Badge } from '../../../Badge';
import { FieldLabel } from '../../../FieldLabel';
import { FieldHintText } from '../../../FieldHintText';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconSquare } from './IconSquare';
import { Panel } from './Panel';
import { PanelHeader } from './PanelHeader';
import { checkboxEvents, checkedProps, markProps, useAnnounce, useSaved } from './useCheckboxes';
import { styles } from './styles';
import { LiveRegion } from '../../../LiveRegion';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { AvatarGroup } from '../../../AvatarGroup';
import { Checkbox } from '../../../Checkbox';
import { Fold } from '../../../Fold';
import { SavedNote } from '../../../SavedNote';

export type PermissionLook = 'refined' | 'presets' | 'rings';

export interface PermissionPresetDef {
  key: string;
  label: string;
  /** The value it gives to every permission key it names. */
  grants: PermissionPreset;
  /** Avatars of the people on it. */
  people?: { initials: string | undefined; tone: IconTone }[];
  /** "4 editors" */
  peopleLabel?: string | undefined;
}

export interface PermissionGroupsProps {
  look: PermissionLook;
  title: string;
  description?: string | undefined;
  icon?: IconSource | undefined;
  groups: PermissionGroup<IconSource>[];
  /** `refined`: the footer line ("Applies to 4 editors"). */
  appliesTo?: string | undefined;
  /** `presets`: the roles to start from, and the one chosen at first. */
  presets?: PermissionPresetDef[] | undefined;
  defaultPreset?: string | undefined;
  /** `presets`: label of the role group for screen readers. */
  roleLabel?: string | undefined;
  /** `rings`: the summary sentence with `{count}` and `{total}` ("Editors can do {count} of {total} things"). */
  summary?: string | undefined;
  onChange?: (state: PermissionState) => void;
  className?: string | undefined;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function KidRow({ g, item, on, onToggle, showSensitive, changed }: { g: PermissionGroup<IconSource>; item: PermissionItem; on: boolean; onToggle: () => void; showSensitive: boolean; changed?: string | false | undefined }) {
  const t = useMessages(enDataCheckboxes);
  const id = useId();
  return (
    <div
      className={styles.row}
      {...checkedProps(on, { readOnly: item.readOnly, disabled: item.disabled })}
      aria-labelledby={id}
      aria-description={item.note}
      data-group={g.key}
      {...checkboxEvents(onToggle)}
    >
      <Checkbox decorative size={18} brand {...markProps(on, { readOnly: item.readOnly, disabled: item.disabled })} className={styles.mark} />
      <div className={styles.rowBd}>
        <FieldLabel
          className={styles.rowLbl}
          label={item.label}
          labelId={id}
          action={
            (showSensitive && item.sensitive) || changed ? (
              <span className={styles.badges}>
                {showSensitive && item.sensitive ? <Badge appearance="soft" intent="error" size="2xs" pill label={t('data.checkboxes.sensitive')} /> : null}
                {changed ? (
                  <span className={styles.chg}>
                    <Badge
                      appearance="soft"
                      intent="neutral"
                      size="2xs"
                      pill
                      className={styles.dtPop}
                      label={
                        <>
                          {t('data.checkboxes.changed')}
                          <VisuallyHidden> {changed}</VisuallyHidden>
                        </>
                      }
                    />
                  </span>
                ) : null}
              </span>
            ) : undefined
          }
        />
      </div>
      {item.note ? <FieldHintText className={styles.meta} aria-hidden="true" showIcon icon={<IconBase icon={item.readOnly ? iconLock : iconCrown} size={13} />} hint={item.note} /> : null}
    </div>
  );
}


/** The three permission lists: parent boxes that follow their children (APG tri-state) and set them. */
export function PermissionGroups({ look, title, description, icon = iconShield, groups, appliesTo, presets, defaultPreset, roleLabel, summary, onChange, className }: PermissionGroupsProps) {
  const t = useMessages(enDataCheckboxes);
  const presetsLook = look === 'presets';
  const rings = look === 'rings';
  const [role, setRole] = useState(defaultPreset ?? presets?.[0]?.key ?? '');
  const preset = presets?.find((p) => p.key === role);
  const [state, setState] = useState<PermissionState>(() => {
    const s = permissionState(groups);
    if (preset) Object.entries(preset.grants).forEach(([k, v]) => (s[k] = v));
    return s;
  });
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(groups.map((g, i) => [g.key, rings ? i === 0 : true])));
  const { say, text: liveText } = useAnnounce();
  const { saving, touch } = useSaved();
  const root = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const commit = (next: PermissionState) => {
    setState(next);
    onChange?.(next);
  };

  const toggleItem = (g: PermissionGroup<IconSource>, item: PermissionItem) => {
    if (item.disabled) return;
    if (item.readOnly) return say(item.note ?? t('data.checkboxes.readOnly'));
    commit({ ...state, [item.key]: !state[item.key] });
    touch();
  };
  const toggleGroup = (g: PermissionGroup<IconSource>) => {
    const next = togglePermissionGroup(g, state);
    commit(next);
    touch();
    say(t(permissionMark(g, state) === true ? 'data.checkboxes.allRemoved' : 'data.checkboxes.allGranted', { name: g.label }));
  };
  const toggleOpen = (g: PermissionGroup<IconSource>) => {
    const to = !open[g.key];
    // On a narrow card only one ring group stays open.
    const narrow = rings && (root.current?.clientWidth ?? 999) < 521;
    setOpen((o) => ({ ...(to && narrow ? Object.fromEntries(Object.keys(o).map((k) => [k, false])) : o), [g.key]: to }));
  };

  const applyPreset = async (key: string, reset = false) => {
    const p = presets?.find((x) => x.key === key);
    if (!p) return;
    setRole(key);
    const token = ++run.current;
    const keys = presetKeys(groups, p.grants).filter((k) => !!state[k] !== !!p.grants[k]);
    if (reducedMotion()) {
      commit({ ...state, ...Object.fromEntries(keys.map((k) => [k, !!p.grants[k]])) });
    } else {
      let cur = { ...state };
      for (const k of keys) {
        if (run.current !== token) return;
        cur = { ...cur, [k]: !!p.grants[k] };
        commit(cur);
        await wait(45);
      }
    }
    touch();
    say(t(reset ? 'data.checkboxes.resetTo' : 'data.checkboxes.presetApplied', { name: p.label }));
  };
  useEffect(() => () => void (run.current += 1), []);

  const changes = preset ? permissionChanges(groups, preset.grants, state) : [];
  const live = groups.flatMap((g) => g.items.filter((i) => !i.disabled));
  const granted = live.filter((i) => state[i.key]).length;

  return (
    <Panel width={683} className={clsx(rings && styles.rings, className)}>
      <LiveRegion role="status" message={liveText} />
      <PanelHeader icon={icon} title={title} description={description} />
      {presetsLook && presets ? (
        <div className={styles.rolebar}>
          <SegmentedControl
            size="2xs"
            pill
            fit="content"
            fullWidth={false}
            aria-label={roleLabel ?? title}
            value={changes.length > 0 ? 'custom' : role}
            items={[...presets.map((p) => ({ value: p.key, label: p.label })), ...(changes.length > 0 ? [{ value: 'custom', label: t('data.checkboxes.custom') }] : [])]}
            onValueChange={(v) => v !== 'custom' && applyPreset(v)}
          />
          {changes.length > 0 && preset ? (
            <>
              <FlatButton variant="tertiary" intent="neutral" size="2xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconUndo} size={12} />} onClick={() => applyPreset(role, true)}>
                {t('data.checkboxes.reset')}
              </FlatButton>
            </>
          ) : null}
          {preset?.people?.length ? (
            <span className={styles.avs}>
              <AvatarGroup
                variant="default"
                size={28}
                max={preset.people.length}
                avatars={preset.people.map((p, i) => ({ id: p.initials ?? String(i), variant: 'text', tone: (['brand', 'violet', 'success', 'warning'] as const)[i % 4]!, ...(p.initials ? { initials: p.initials } : {}) }))}
                aria-hidden="true"
              />
              <span>{preset.peopleLabel}</span>
            </span>
          ) : null}
        </div>
      ) : null}
      {rings && summary ? (
        <div className={styles.summary}>
          <span className={styles.summaryLine}>
            {summary.split(/\{count\}/).map((part, i, a) => (
              <span key={i}>
                {part.replace('{total}', String(live.length))}
                {i < a.length - 1 ? <b><RollText look="digits" value={granted} className={styles.roll} /></b> : null}
              </span>
            ))}
          </span>
          <span className={styles.lvlbar} aria-hidden="true">
            {live.map((i, n) => (
              <i key={i.key} className={n < granted ? styles.lvlOn : undefined} />
            ))}
          </span>
        </div>
      ) : null}
      <Divider className={styles.hr} />
      <div className={styles.pg} ref={root}>
        {groups.map((g, gi) => {
          const mark = permissionMark(g, state);
          const [n, total] = permissionCount(g, state);
          const kidsId = `${g.key}-${gi}-kids`;
          const isOpen = !!open[g.key];
          return (
            <div key={g.key} style={{ display: 'contents' }}>
              {gi > 0 && !rings ? <div className={styles.gsep} /> : null}
              <div className={clsx(styles.gcard, rings && isOpen && styles.gcardOpen, rings && styles.gcardRing)}>
                <div className={styles.grpH}>
                  <div
                    className={styles.row}
                    {...checkedProps(mark)}
                    aria-controls={kidsId}
                    aria-label={t('data.checkboxes.groupAll', { name: g.label })}
                    {...checkboxEvents(() => toggleGroup(g))}
                  >
                    <Checkbox decorative size={18} brand {...markProps(mark)} className={styles.mark} />
                    {rings ? (
                      <>
                        <IconSquare icon={g.icon} tone={g.tone} size="sm" />
                        <div className={styles.rowBd}>
                          <FieldLabel className={styles.rowLbl} label={g.label} hint={g.description} />
                        </div>
                        <span className={styles.ring} aria-hidden="true">
                          <ProgressRing value={n} max={total} size={34} radius={14} strokeWidth={3} />
                          <span className={styles.ringN}>{n}/{total}</span>
                        </span>
                        <VisuallyHidden>{t('data.checkboxes.countOf', { count: n, total })}</VisuallyHidden>
                      </>
                    ) : (
                      <>
                        <div className={styles.rowBd}>
                          <FieldLabel className={styles.rowLbl} label={g.label} />
                        </div>
                        <span className={styles.count}>{t('data.checkboxes.countOf', { count: n, total })}</span>
                      </>
                    )}
                  </div>
                  <IconButton icon={iconChevronDown} size={32} look="tertiary" shape="round" className={styles.disc} aria-expanded={isOpen} aria-controls={kidsId} aria-label={t('data.checkboxes.showGroup', { name: g.label })} onClick={() => toggleOpen(g)} />
                </div>
                <Fold open={isOpen} id={kidsId} className={styles.kids}>
                  <div className={styles.kidsIn} role="group" aria-label={g.label}>
                    {g.items.map((item) => (
                      <KidRow
                        key={item.key}
                        g={g}
                        item={item}
                        on={!!state[item.key]}
                        onToggle={() => toggleItem(g, item)}
                        showSensitive={rings}
                        changed={presetsLook && changes.includes(item.key) ? t('data.checkboxes.changedFrom', { name: preset!.label }) : false}
                      />
                    ))}
                  </div>
                </Fold>
              </div>
            </div>
          );
        })}
      </div>
      {look === 'refined' ? (
        <footer className={styles.ft}>
          <span>{appliesTo}</span>
          <span className={styles.ftEnd}>
            <SavedNote variant="dot" role="status" className={styles.saved} saving={saving} label={t('data.checkboxes.saved')} savingLabel={t('data.checkboxes.saving')} />
          </span>
        </footer>
      ) : null}
      {presetsLook && preset ? (
        <footer className={styles.ft}>
          <span>
            {changes.length
              ? t(changes.length === 1 ? 'data.checkboxes.changesOne' : 'data.checkboxes.changesMany', { count: changes.length, name: preset.label })
              : t('data.checkboxes.matchesPreset', { name: preset.label })}
          </span>
          <span className={styles.ftEnd}>
            <SavedNote variant="dot" role="status" className={styles.saved} saving={saving} label={t('data.checkboxes.saved')} savingLabel={t('data.checkboxes.saving')} />
          </span>
        </footer>
      ) : null}
    </Panel>
  );
}
