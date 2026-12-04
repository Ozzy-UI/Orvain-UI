import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { COLOR_FORMATS, COLOR_FORMAT_HINT, type ColorFormat, enDataColor, hsvaText, parseColor, stepPercent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot } from './ColorRoot';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { BareInput } from '../../../BareInput';
import { ColorValueInput } from '../../../ColorValueInput';
import { ColorSwatch } from '../../../ColorSwatch';
import { NONE_FILL, checkerFill } from './swatchTypes';

/** The field is a pill. Color Value Input hands what it does not use to its Input, which takes `pill`. */
const PILL = { pill: true } as Record<string, unknown>;

export interface ColorFieldProps {
  model: ColorModel;
  /** Shows the Hex / RGB / HSL menu (default true). */
  formats?: boolean | undefined;
  /** Shows the opacity field. */
  alpha?: boolean | undefined;
  /** A swatch of the colour at the start. */
  lead?: boolean | undefined;
  /** A button drawn at the start in place of the lead swatch (opens a picker). */
  leadButton?: ReactNode | undefined;
  small?: boolean | undefined;
  label?: string | undefined;
  placeholder?: string | undefined;
  /** Replaces the hint line under the field (contrast against white, for example). */
  message?: string | undefined;
  /** Draws the field empty (the "no colour" state). */
  empty?: boolean | undefined;
  /** Extra controls at the end of the box (a copy button). */
  trailing?: ReactNode | undefined;
  className?: string | undefined;
}

/** The value field of a colour model: Color Value Input in its field look, with live validation (red after a pause, Esc restores) and the opacity field. */
export function ColorField({ model, formats = true, alpha, lead, leadButton, small, label, placeholder, message, empty, trailing, className }: ColorFieldProps) {
  const t = useMessages(enDataColor);
  const { say } = useColorRoot();
  const msgId = useId();
  const [fmt, setFmt] = useState<ColorFormat>('Hex');
  const [text, setText] = useState(() => hsvaText(model.c, 'Hex'));
  const [pct, setPct] = useState(() => String(Math.round(model.c.a * 100)));
  const [bad, setBad] = useState(false);
  const errTimer = useRef(0);
  const own = useRef<HTMLInputElement | null>(null);
  const val = hsvaText(model.c, fmt);

  // Echo the model into the text unless the change came from typing in this field.
  useEffect(() => {
    if (model.src !== 'field') {
      setText(val);
      setBad(false);
    }
    if (model.src !== 'pct') setPct(String(Math.round(model.c.a * 100)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.c, fmt]);
  useEffect(() => () => window.clearTimeout(errTimer.current), []);

  const clearErr = () => {
    window.clearTimeout(errTimer.current);
    setBad(false);
  };
  const showErr = () => setBad(true);
  const hint = bad ? COLOR_FORMAT_HINT[fmt] : message ?? '';

  const leadParts =
    lead || leadButton ? (
      <>
        {lead ? (
          <ColorSwatch interactive={false} className={styles.lead} fill={empty ? NONE_FILL : checkerFill(model.css())} />
        ) : null}
        {leadButton}
      </>
    ) : undefined;
  const formatLabel = t('data.color.format');

  return (
    <div className={clsx(styles.fld, className)}>
      <ColorValueInput
        ref={own}
        look="field"
        {...PILL}
        size={small ? 36 : 40}
        invalid={bad}
        formats={COLOR_FORMATS}
        showFormat={formats}
        type={fmt}
        onTypeChange={(f) => {
          setFmt(f as ColorFormat);
          clearErr();
        }}
        typeLabel={formatLabel}
        formatButtonLabel={`${formatLabel}: ${fmt}`}
        leading={leadParts}
        spellCheck={false}
        autoComplete="off"
        aria-label={label ?? t('data.color.value')}
        {...(hint ? { 'aria-describedby': msgId } : null)}
        {...(placeholder !== undefined ? { placeholder } : null)}
        value={empty ? '' : text}
        onChange={(e) => {
          const v = e.target.value;
          setText(v);
          const r = parseColor(v);
          if (r) {
            clearErr();
            model.setRgb(r.rgb, r.a, 'field', r.h);
          } else {
            window.clearTimeout(errTimer.current);
            if (v.trim()) errTimer.current = window.setTimeout(showErr, 450);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (parseColor(text)) {
              setText(val);
              model.commit('field');
              say(t('data.color.colourSet', { hex: model.hex }));
            } else {
              showErr();
            }
          } else if (e.key === 'Escape' && (bad || text !== val)) {
            e.preventDefault();
            e.stopPropagation();
            setText(val);
            clearErr();
            say(t('data.color.kept', { value: val }));
          }
        }}
        onBlur={() => {
          if (parseColor(text)) {
            if (text !== val) setText(val);
            model.commit('field');
          } else if (text.trim()) showErr();
        }}
        trailing={
          alpha || trailing ? (
            <>
              {alpha ? (
                // its own text field: keep Input's press-to-focus off it
                <span className={styles.pct} onPointerDown={(e) => e.stopPropagation()}>
                  <BareInput
                    size={32}
                    fitContent
                    textAlign="end"
                    suffix="%"
                    minChars={2}
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    aria-label={t('data.color.opacityPercent')}
                    value={empty ? '' : pct}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '');
                      setPct(v);
                      const n = parseInt(v, 10);
                      if (!Number.isNaN(n)) model.set({ a: Math.min(1, n / 100) }, 'pct');
                    }}
                    onKeyDown={(e) => {
                      const n = stepPercent(e.key, e.shiftKey, model.c.a * 100);
                      if (n != null) {
                        e.preventDefault();
                        model.set({ a: n / 100 });
                      } else if (e.key === 'Enter') model.commit('pct');
                    }}
                    onBlur={() => setPct(String(Math.round(model.c.a * 100)))}
                  />
                </span>
              ) : null}
              {trailing}
            </>
          ) : undefined
        }
      />
      {hint ? (
        <p id={msgId} className={clsx(styles.fMsg, bad && styles.fMsgErr)} role="status">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
