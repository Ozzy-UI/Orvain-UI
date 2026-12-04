/* eslint-disable jsx-a11y/click-events-have-key-events --
   The options are not focusable on purpose: focus stays on the combobox (aria-activedescendant,
   WAI-ARIA APG), which owns the keyboard; the pointer clicks are the mouse path to the same pick. */
import { ModelTile } from '../../../ModelTile';
import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import {
  dropdownDemo,
  enDataDropdownBlocks,
  formatCredits,
  ModelPickerController,
  modelNames,
  type DDModel,
} from '@orvain/utils';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { FlatButton } from '../../../FlatButton';
import { FieldTrigger } from '../../../FieldTrigger';
import { useMessages } from '../../../../internal/useMessages';
import { LiveRegion } from '../../../LiveRegion';
import {
  DotTag,
  Gl,
  GlideHost,
  ModelMarks,
  Panel,
  useDemoOpen,
  useDismiss,
  useNarrow,
  usePresence,
  useStore,
} from '../DropdownParts';
import { Checkbox } from '../../../Checkbox';

export interface ModelPickerBlockProps {
  /** The models; the default is Auto, GPT, Opus and Gemini. */
  models?: DDModel[];
  /** The panel's title. */
  title?: string;
  /** The line under the title. */
  subtitle?: string;
  /** The keys that are on to start with. Default Auto. */
  defaultSelected?: string[];
  /** What is on changed. */
  onSelectedChange?: (keys: string[]) => void;
  /** Credits are shown times this unit. Default 1. */
  creditUnit?: number;
  /** Starts with the panel open. Default `true`; a block narrower than 560px starts closed. */
  defaultOpen?: boolean;
  className?: string;
}

const DEMO = dropdownDemo(false).models;

/**
 * Model picker (refined): a chip with the marks of what is on opens a sheet that
 * says what it does. Auto is the other choice, not one of the ticks: ticking a
 * model clears Auto, and clearing the last model falls back to Auto. The footer
 * shows what a message costs, rolling as you tick, and an ink Done. A multi-select
 * listbox (WAI-ARIA APG): arrows, Home, End, Space toggles, letters jump, Escape
 * closes to the chip. In a block narrower than 560px the panel is a bottom sheet.
 */
export function ModelPickerBlock({
  models = DEMO.models,
  title,
  subtitle,
  defaultSelected,
  onSelectedChange,
  creditUnit = 1,
  defaultOpen = true,
  className,
}: ModelPickerBlockProps) {
  const t = useMessages(enDataDropdownBlocks);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const list = useRef(models);
  list.current = models;
  const cb = useRef(onSelectedChange);
  cb.current = onSelectedChange;
  const names = (ms: readonly DDModel[]) =>
    modelNames(ms, t('data.dropdownBlocks.models'), t('data.dropdownBlocks.and'));
  const [ctrl] = useState(
    () =>
      new ModelPickerController(
        {
          models: () => list.current,
          on: (n) => n,
          off: (n) => n,
          names: (ms) => ms.map((m) => m.name).join(', '),
        },
        { sel: defaultSelected ?? ['auto'], open: defaultOpen },
      ),
  );
  ctrl.options.names = names;
  ctrl.options.on = (n, ns) => t('data.dropdownBlocks.modelOn', { name: n, names: ns });
  ctrl.options.off = (n, ns) => t('data.dropdownBlocks.modelOff', { name: n, names: ns });
  const s = useStore(ctrl);
  const narrow = useNarrow(rootRef);
  const { mounted, leaving } = usePresence(s.open);
  const sel = ctrl.selected();
  const lead = sel[0] ?? models[0]!;

  const touch = useDemoOpen(
    defaultOpen,
    narrow,
    () => ctrl.open(false),
    () => ctrl.close(false),
  );
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    cb.current?.(s.sel);
  }, [s.sel]);
  const restore = useRef(s.restore);
  useEffect(() => {
    if (restore.current !== s.restore) {
      restore.current = s.restore;
      chipRef.current?.focus({ preventScroll: true });
    }
  }, [s.restore]);
  const handled = useRef(s.focusTick);
  useEffect(() => {
    if (handled.current === s.focusTick || !mounted) return;
    handled.current = s.focusTick;
    anchorRef.current
      ?.querySelectorAll<HTMLElement>('[role="option"]')
      .item(s.active)
      ?.focus({ preventScroll: true });
  }, [s.focusTick, s.active, mounted]);
  useDismiss(s.open, [anchorRef], () => ctrl.close(false));

  const onlyAuto = s.sel.length === 1 && s.sel[0] === 'auto';
  const autoModel = models.find((m) => m.key === 'auto');
  const tid = `${id}-t`;

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, className)}
      onPointerDownCapture={touch}
      onKeyDownCapture={touch}
      style={{ '--dd-stage': '500px' } as React.CSSProperties}
    >
      <div className={styles.mp}>
        <div className={styles.anch} ref={anchorRef}>
          <FieldTrigger
            ref={chipRef}
            size="xs"
            className={styles.chipt}
            haspopup="listbox"
            expanded={s.open}
            aria-label={t('data.dropdownBlocks.modelsChip', { names: names(sel) })}
            onClick={(e) => {
              if (s.open) ctrl.close(false);
              else ctrl.open(e.detail === 0 || narrow);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                ctrl.open(true);
              }
            }}
          >
            <ModelMarks
              marks={(sel.length ? sel : [lead]).map((m) => m.mark)}
              {...(s.added ? { added: s.sel.indexOf(s.added) } : null)}
            />
            <span className={styles.lbl}>{names(sel)}</span>
            <Gl name="chev" className={styles.chev} />
          </FieldTrigger>
          {mounted ? (
            <Panel
              leaving={leaving}
              floating
              labelledBy={tid}
              onScrim={() => ctrl.close(true)}
              onKeyDown={(e) => e.key === 'Escape' && (e.preventDefault(), ctrl.close(true))}
            >
              <div className={styles.mhead}>
                <span className={styles.tx}>
                  <b id={tid}>{title ?? DEMO.title}</b>
                  <span>{subtitle ?? DEMO.subtitle}</span>
                </span>
              </div>
              <GlideHost
                itemSelector='[role="option"]'
                follow
                className={styles.lst}
                role="listbox"
                aria-multiselectable="true"
                aria-labelledby={tid}
                onKeyDown={(e) => {
                  const r = ctrl.key(e.nativeEvent);
                  if (r !== 'none') e.preventDefault();
                  if (r === 'stop') e.stopPropagation();
                }}
              >
                {models.map((m, i) => (
                  <div
                    key={m.key}
                    role="option"
                    tabIndex={i === s.active ? 0 : -1}
                    data-key={m.key}
                    className={styles.mrow}
                    aria-selected={s.sel.includes(m.key)}
                    onFocus={() => ctrl.hover(i)}
                    onClick={() => {
                      ctrl.focusOption(i);
                      ctrl.toggle(m.key);
                    }}
                  >
                    <ModelTile model={m.mark} className={styles.mt} />
                    <span className={styles.tx}>
                      <b>
                        {m.name}
                        {m.tag ? <DotTag tint={m.tag[1]}>{m.tag[0]}</DotTag> : null}
                      </b>
                      <span className={styles.m}>{m.description}</span>
                    </span>
                    <Checkbox decorative size={18} brand checked={s.sel.includes(m.key)} className={styles.cbx} />
                  </div>
                ))}
              </GlideHost>
              <div className={styles.mfoot}>
                <span className={styles.cost} aria-live="polite">
                  {onlyAuto ? (
                    <>
                      {autoModel?.name ?? t('data.dropdownBlocks.autoLabel')} ·{' '}
                      <b className={styles.tn}>
                        {formatCredits(autoModel ?? { credits: [1, 4] }, creditUnit)}
                      </b>{' '}
                      {t('data.dropdownBlocks.creditsAMessage')}
                    </>
                  ) : (
                    <>
                      <b className={styles.tn}>{s.sel.length}</b>{' '}
                      {s.sel.length === 1
                        ? t('data.dropdownBlocks.reply')
                        : t('data.dropdownBlocks.repliesSideBySide')}{' '}
                      ·{' '}
                      <b>
                        <RollText look="chars" value={formatCredits({ credits: s.cost }, creditUnit)} className={styles.rollText} />
                      </b>{' '}
                      {t('data.dropdownBlocks.creditsAMessage')}
                    </>
                  )}
                </span>
                <FlatButton
                  variant="primary"
                  intent="neutral"
                  size="xs"
                  pill
                  leftIcon={false}
                  rightIcon={false}
                  onClick={() => ctrl.close(true)}
                >
                  {t('data.dropdownBlocks.done')}
                </FlatButton>
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
      <LiveRegion key={s.announceN} role="status" message={s.announce} />
    </div>
  );
}
