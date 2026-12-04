import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import {
  dropdownDemo,
  enDataDropdownBlocks,
  SelectOnlyController,
  type DDFieldContent,
  type DDOption,
} from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { FieldTrigger } from '../../../FieldTrigger';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { TooltipTrigger } from '../../../Tooltip';
import { IconButton } from '../../../IconButton';
import { useMessages } from '../../../../internal/useMessages';
import { LiveRegion } from '../../../LiveRegion';
import { ScrollFade } from '../../../ScrollFade';
import {
  DD_GLYPHS,
  DotTag,
  Gl,
  KeyFoot,
  Hint,
  Panel,
  useDemoOpen,
  useDismiss,
  useGlideTo,
  useGlider,
  useNarrow,
  usePresence,
  useStore,
} from '../DropdownParts';

export interface DropdownFieldBlockProps {
  /** The words around the box (label, hint, tooltip, footer, error, placeholder). */
  content?: Partial<DDFieldContent>;
  /** The options; the default is the demo list. */
  options?: DDOption[];
  /** The picked option's key (controlled). */
  value?: string;
  /** The picked option's key to start with (uncontrolled). Nothing picked by default. */
  defaultValue?: string;
  /** An option was picked. */
  onChange?: (key: string) => void;
  /** Starts with the list open. Default `true`; a block narrower than 560px starts closed. */
  defaultOpen?: boolean;
  className?: string;
}

const DEMO = dropdownDemo(false).lists;

/**
 * Dropdown field (refined): a labelled, required field that opens its list in a
 * popover card. A select-only combobox (WAI-ARIA APG): focus stays on the field,
 * the arrows, Home, End and type-ahead move, Enter or Tab picks, Escape closes.
 * Closing without a pick turns the footer and the box to the error tokens and sets
 * `aria-invalid`. In a block narrower than 560px the list is a bottom sheet.
 */
export function DropdownFieldBlock({
  content,
  options = DEMO.options,
  value,
  defaultValue,
  onChange,
  defaultOpen = true,
  className,
}: DropdownFieldBlockProps) {
  const t = useMessages(enDataDropdownBlocks);
  const c = { ...DEMO.field, ...content };
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const scrRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLSpanElement>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const opts = useRef(options);
  opts.current = options;
  const indexOf = (k: string | undefined) =>
    k == null ? -1 : options.findIndex((o) => o.key === k);
  const [ctrl] = useState(
    () =>
      new SelectOnlyController(
        {
          labels: () => opts.current.map((o) => o.title),
          onChange: (i) => changeRef.current?.(opts.current[i]!.key),
        },
        { sel: indexOf(value ?? defaultValue), open: defaultOpen },
      ),
  );
  ctrl.options.labels = () => opts.current.map((o) => o.title);
  const s = useStore(ctrl);
  const narrow = useNarrow(rootRef);
  const { mounted, leaving } = usePresence(s.open);

  const controlledIndex = value === undefined ? undefined : indexOf(value);
  useEffect(() => {
    if (controlledIndex !== undefined) ctrl.setSel(controlledIndex);
  }, [ctrl, controlledIndex]);
  // A block that turns narrow closes the list (it would reopen as a sheet).
  const touch = useDemoOpen(
    defaultOpen,
    narrow,
    () => ctrl.open(null, false),
    () => ctrl.close(false, true),
  );
  const restore = useRef(s.restore);
  useEffect(() => {
    if (restore.current !== s.restore) {
      restore.current = s.restore;
      boxRef.current?.focus({ preventScroll: true });
    }
  }, [s.restore]);
  useDismiss(s.open, [anchorRef], () => ctrl.close(false));

  const rows = () =>
    listRef.current
      ? Array.from(listRef.current.querySelectorAll<HTMLElement>('[role="option"]'))
      : [];
  const glider = useGlider(
    listRef,
    glRef,
    { itemSelector: '[role="option"]', onClass: styles.glOn! },
    mounted,
  );
  useGlideTo(glider, scrRef, rows, s.active, mounted && s.open, s.kb);

  const sel = s.sel >= 0 ? options[s.sel] : undefined;
  const err = s.touched && s.sel < 0 && !s.open;
  const lb = `${id}-lb`;

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, className)}
      onPointerDownCapture={touch}
      onKeyDownCapture={touch}
      style={{ '--dd-stage': '580px', paddingTop: 44 } as React.CSSProperties}
    >
      <div className={styles.col}>
        <div className={clsx(styles.fld, err && styles.fldErr)}>
          <div className={styles.fTop}>
            <span className={styles.fLab} id={`${id}-l`}>
              {c.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </span>
            <TooltipTrigger content={c.tip} theme="dark" placement="top-left">
            <IconButton
              size={24}
              icon={DD_GLYPHS.info}
              aria-label={t('data.dropdownBlocks.aboutField')}
            />
          </TooltipTrigger>
          </div>
          <p className={styles.fHint} id={`${id}-h`}>
            {c.hint}
          </p>
          <div className={styles.anchor} ref={anchorRef}>
            <FieldTrigger
              ref={boxRef}
              size="xs"
              className={styles.box}
              state={err ? 'error' : 'default'}
              role="combobox"
              haspopup="listbox"
              expanded={s.open}
              controls={lb}
              aria-labelledby={`${id}-l`}
              aria-describedby={`${id}-h ${id}-f`}
              aria-required="true"
              aria-invalid={err ? true : undefined}
              aria-activedescendant={s.open && s.active >= 0 ? `${lb}-${s.active}` : undefined}
              onClick={() => ctrl.toggle()}
              onKeyDown={(e) => {
                const r = ctrl.key(e.nativeEvent);
                if (r !== 'none') e.preventDefault();
                if (r === 'stop') e.stopPropagation();
              }}
            >
              <span className={styles.boxV}>
                {sel ? (
                  <>
                    <Gl name={sel.glyph} />
                    <span className={styles.vt}>{sel.title}</span>
                  </>
                ) : (
                  <span className={clsx(styles.vt, styles.ph)}>{c.placeholder}</span>
                )}
              </span>
              <Gl name="chev" className={styles.chev} />
            </FieldTrigger>
            {mounted ? (
              <Panel
                leaving={leaving}
                floating
                sheetTitle={c.label}
                onScrim={() => ctrl.close(true)}
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('[role="option"]')) e.preventDefault();
                }}
              >
                {/* the scroller is the listbox, so the popup scrolls with the keyboard through the active option */}
                <ScrollFade ref={scrRef} edges="end" size={36} className={styles.scr} role="listbox" id={lb} aria-labelledby={`${id}-l`}>
                  <div ref={listRef} className={clsx(styles.gh, styles.lst)}>
                    <span ref={glRef} className={styles.gl} aria-hidden="true" />
                    {options.map((o, i) => (
                      <DropdownMenuItem
                        key={o.key}
                        id={`${lb}-${i}`}
                        rowSize={44}
                        roomy
                        wrap
                        bare
                        role="option"
                        aria-selected={i === s.sel}
                        tabIndex={-1}
                        label={<span className={styles.t}>{o.title}</span>}
                        {...(o.tag ? { tag: <DotTag>{o.tag}</DotTag> } : {})}
                        secondLine={o.description}
                        showSubLabel={false}
                        showCheckbox={false}
                        leading={<Gl name={o.glyph} />}
                        trailing={i === s.sel ? <Gl name="check" /> : undefined}
                        className={clsx(styles.act, s.kb && i === s.active && styles.actKb)}
                        onMouseDown={(e) => e.preventDefault()}
                        onPointerMove={() => ctrl.setActive(i, false)}
                        onClick={() => ctrl.commit(i, true)}
                      />
                    ))}
                  </div>
                </ScrollFade>
                <KeyFoot className={styles.hintKeys}>
                  <Hint keys={['↑', '↓']}>{t('data.dropdownBlocks.move')}</Hint>
                  <Hint keys={['↵']}>{t('data.dropdownBlocks.pick')}</Hint>
                  <Hint keys={['esc']}>{t('data.dropdownBlocks.close')}</Hint>
                </KeyFoot>
              </Panel>
            ) : null}
          </div>
          <div id={`${id}-f`} className={clsx(styles.fFoot, s.open && !narrow && styles.fFootOpen)}>
            <span className={styles.fm}>
              <Gl name={err ? 'warn' : 'info'} />
              <span>{err ? c.error : c.footer}</span>
            </span>
            <span className={clsx(styles.fn, styles.tn)}>
              {err
                ? t('data.dropdownBlocks.required')
                : t('data.dropdownBlocks.actionCount', { n: options.length })}
            </span>
          </div>
        </div>
      </div>
      <LiveRegion key={s.announceN} role="status" message={s.announce} />
    </div>
  );
}
