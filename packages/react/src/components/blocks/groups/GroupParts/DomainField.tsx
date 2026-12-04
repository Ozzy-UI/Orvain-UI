import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { FlatButton } from '../../../FlatButton';
import { clsx } from 'clsx';
import { Input } from '../../../Input';
import { bgCheckDomain, bgCleanDomain, enButtonGroups } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useCopyDone } from '../../../../internal/useCopyDone';
import { GGlyph, groupDd as dd, groupStyles as styles, useMenuPop } from './GroupParts';
import { type DomainFieldProps, type DomainStatus } from './FieldPartsKit';

export function DomainField({
  defaultValue,
  follows = false,
  axis,
  onSave,
  say,
}: DomainFieldProps) {
  const t = useMessages(enButtonGroups);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const copyBtn = useRef<HTMLButtonElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [saved, setSaved] = useState(defaultValue);
  const [text, setText] = useState(defaultValue);
  const [status, setStatus] = useState<DomainStatus>('idle');
  // Copy: the segment's tick and the "Copied" flash hold for the copy time; a save shows the same tick.
  const domainCopy = useCopyDone();
  const [savedTick, setSavedTick] = useState(false);
  const copied = domainCopy.done || savedTick;
  const flash = domainCopy.done;
  const editing = follows && text !== saved;
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(savedTimer.current);
    },
    [],
  );
  const refocus = useRef(false);
  useEffect(() => {
    if (refocus.current && !editing) {
      refocus.current = false;
      copyBtn.current?.focus();
    }
  }, [editing]);

  const menu = useMenuPop({
    title: t('groups.domainActions'),
    anchorRef: anchor,
    width: 240,
    end: true,
    say,
    hints: { move: t('groups.move'), run: t('groups.run'), close: t('groups.close') },
    items: [
      {
        key: 'open',
        label: t('groups.openNewTab'),
        done: t('groups.openSays'),
        glyph: 'eye',
        node: t('groups.openNewTab'),
      },
      {
        key: 'change',
        label: t('groups.changeDomain'),
        done: '',
        glyph: 'edit',
        node: t('groups.changeDomain'),
      },
      {
        key: 'remove',
        label: t('groups.removeDomain'),
        done: t('groups.removeSays'),
        glyph: 'trash',
        node: t('groups.removeDomain'),
        sep: true,
        danger: true,
      },
    ],
    onRun: (k) => {
      if (k === 'change')
        requestAnimationFrame(() => {
          input.current?.focus();
          input.current?.select();
        });
    },
  });

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const v = bgCleanDomain(e.target.value);
    setText(v);
    if (!follows) return;
    clearTimeout(timer.current);
    if (v === saved) {
      setStatus('idle');
      return;
    }
    setStatus('checking');
    const reduce =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(() => setStatus(bgCheckDomain(v)), reduce ? 60 : 450);
  };
  const save = () => {
    if (status !== 'ok') return;
    setSaved(text);
    setStatus('saved');
    refocus.current = true;
    setSavedTick(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSavedTick(false), 1400);
    onSave?.(text);
    say(t('groups.savedSays', { domain: text }));
  };
  const cancel = () => {
    setText(saved);
    setStatus('idle');
    input.current?.focus();
    say(t('groups.discarded'));
  };
  const copy = () => {
    domainCopy.copy(text);
    say(t('groups.domainCopied'));
  };

  const message =
    status === 'checking'
      ? t('groups.checking')
      : status === 'ok'
        ? t('groups.available', { domain: text })
        : status === 'taken'
          ? t('groups.taken', { domain: text })
          : status === 'invalid'
            ? t('groups.domainFormat')
            : status === 'saved'
              ? t('groups.saved', { domain: saved })
              : t('groups.membersSignIn');
  const good = status === 'ok' || status === 'saved';
  const bad = status === 'taken' || status === 'invalid';
  const fid = `${id}-f`;
  return (
    <div className={styles.fld}>
      <div className={styles.fTop}>
        <label className={styles.fLab} htmlFor={`${id}-i`}>
          {t('groups.workspaceDomain')}
        </label>
        {axis ? <span className={clsx(dd.dt, styles.fAxis)}>{axis}</span> : null}
      </div>
      <div ref={anchor} className={dd.anchor}>
        <Input
          ref={input}
          id={`${id}-i`}
          size={44}
          value={text}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={fid}
          onChange={onInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && editing) save();
            if (e.key === 'Escape' && editing) {
              e.stopPropagation();
              cancel();
            }
          }}
          endAdornment={
            editing ? (
              <>
                <FlatButton variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false} className={clsx(styles.ib, styles.ibGhost)} onClick={cancel}>
                  {t('groups.cancel')}
                </FlatButton>
                <FlatButton
                  variant="primary"
                  intent="ink"
                  size="sm"
                  leftIcon={false}
                  rightIcon={false}
                  className={clsx(styles.ib, styles.ibSave)}
                  aria-disabled={status !== 'ok'}
                  onClick={save}
                >
                  {t('groups.save')}
                </FlatButton>
              </>
            ) : undefined
          }
          endSegment={
            editing ? undefined : (
              <>
                <FlatButton
                  ref={copyBtn}
                  variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false}
                  className={clsx(styles.seg, styles.segIcon)}
                  aria-label={t('groups.copyDomain')}
                  onClick={copy}
                >
                  {copied ? (
                    <span className={styles.okIcon}>
                      <GGlyph name="check" />
                    </span>
                  ) : (
                    <GGlyph name="copy" />
                  )}
                </FlatButton>
                <FlatButton
                  variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false}
                  className={clsx(styles.seg, styles.segIcon)}
                  aria-label={t('groups.moreDomain')}
                  {...menu.trigger}
                >
                  <GGlyph name="more" />
                </FlatButton>
              </>
            )
          }
        />
        {flash ? (
          <span className={styles.flash} aria-hidden="true">
            <GGlyph name="check" /> {t('groups.copied')}
          </span>
        ) : null}
        {menu.panel}
      </div>
      <div className={dd.fFoot} id={fid} aria-live="polite">
        <span
          key={status}
          className={clsx(
            dd.fm,
            good && styles.fmOk,
            bad && styles.fmErr,
            status !== 'idle' && styles.fmIn,
          )}
        >
          <GGlyph name={bad ? 'warn' : good ? 'check' : 'info'} />
          <span>{message}</span>
        </span>
      </div>
    </div>
  );
}
