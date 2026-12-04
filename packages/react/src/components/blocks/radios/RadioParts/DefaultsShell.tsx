import { useId, useState } from 'react';
import { iconSettings, type IconSource } from '@orvain/icons';
import { clsx } from 'clsx';
import { enDataRadios, ROLL_TEXT_MARK } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { Panel, useAnnounce } from '../../checkboxes/CheckboxParts';
import { ChoiceGroup, type DefaultsGroup, type DefaultsLayout } from './ChoiceGroup';
import { ChoiceMedia } from './ChoiceMedia';
import { RadioHeader } from './RadioHeader';
import { SaveFooter } from './SaveFooter';
import { useDraft } from './useRadioGroup';
import { rs } from './styles';
import { LiveRegion } from '../../../LiveRegion';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

export interface DefaultsShellProps {
  width: 620 | 760 | 776;
  layout: DefaultsLayout;
  title: string;
  description?: string;
  icon?: IconSource;
  groups: DefaultsGroup[];
  /** Footer line while everything is saved. */
  savedNote?: string;
  /** The live sentence above the groups (compact layout): the first two groups fill it. */
  sentence?: { lead?: string; between?: string; end?: string } | undefined;
  onSave?: (values: Record<string, string>) => void;
  className?: string | undefined;
}

/** The shared frame of the workspace-defaults blocks: header, groups, a footer that counts unsaved changes. */
export function DefaultsShell({ width, layout, title, description, icon = iconSettings, groups, savedNote, sentence, onSave, className }: DefaultsShellProps) {
  const t = useMessages(enDataRadios);
  const head = useId();
  const { say, text } = useAnnounce();
  const d = useDraft(Object.fromEntries(groups.map((g) => [g.key, g.defaultValue])));
  const [swapped, setSwapped] = useState(false);
  const pick = (key: string, v: string) => {
    d.set(key, v);
    setSwapped(true);
    const g = groups.find((x) => x.key === key)!;
    say(t('data.radios.selected', { name: g.options.find((o) => o.value === v)!.label }));
  };
  const tokens = groups.slice(0, 2).map((g) => g.options.find((o) => o.value === d.draft[g.key])!);
  return (
    <Panel width={width} className={className} aria-labelledby={head}>
      <LiveRegion role="status" message={text} />
      <RadioHeader icon={icon} title={title} description={description} headingId={head} />
      <div className={rs.bd}>
        {sentence ? (
          <p className={rs.sent} aria-live="polite">
            {sentence.lead ?? t('data.radios.sentenceLead')}{' '}
            {tokens.map((o, i) => (
              <span key={i}>
                <span key={`${i}-${o.value}`} className={clsx(rs.tok, swapped && rs.tokIn)}>
                  <ChoiceMedia choice={o} size={22} />
                  <span className={rs.tokNm}>{o.label}</span>
                </span>
                {i === 0 ? ` ${sentence.between ?? t('data.radios.sentenceBetween')} ` : <span className={rs.sentEnd}>{sentence.end ?? t('data.radios.sentenceEnd')}</span>}
              </span>
            ))}
          </p>
        ) : null}
        {groups.map((g) => (
          <ChoiceGroup key={g.key} group={g} value={d.draft[g.key]!} layout={layout} onChange={(v) => pick(g.key, v)} onBlocked={say} />
        ))}
      </div>
      <SaveFooter
        dirty={d.dirty > 0}
        onSave={() => {
          d.commit();
          onSave?.(d.draft);
        }}
        onCancel={() => {
          d.revert();
          say(t('data.radios.discarded'));
        }}
      >
        {d.dirty ? <RollText look="digits" sentence={t(d.dirty === 1 ? 'data.radios.unsavedOne' : 'data.radios.unsaved', { count: ROLL_TEXT_MARK })} value={d.dirty} strong className={rollClass} /> : (savedNote ?? t('data.radios.allSaved'))}
      </SaveFooter>
    </Panel>
  );
}
