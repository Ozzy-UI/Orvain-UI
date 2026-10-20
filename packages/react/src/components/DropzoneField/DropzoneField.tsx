import {
  Children,
  Fragment,
  forwardRef,
  useId,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import styles from '@orvain/styles/components/DropzoneField/DropzoneField.module.css';

/** Wiring the field hands to its body so the drop zone's input is labelled and described. */
export interface DropzoneFieldBodyProps {
  /** `id` for the drop zone's native `<input type="file">` (the label's `for`). */
  inputId: string;
  /** Space-separated ids of the hint and footer, for `aria-describedby`. */
  describedBy: string;
  /** True when the field shows an error. */
  invalid: boolean;
}

export interface DropzoneFieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Field label. Defaults to Figma's "Upload/Add attachments". */
  label?: ReactNode;
  /** Show the red required asterisk. */
  required?: boolean;
  /** Show the "(Optional)" mark. */
  optional?: boolean;
  /** Hint under the label. */
  hint?: ReactNode;
  /** Footer helper text (shown when there is no `error`). */
  helper?: ReactNode;
  /** Right-aligned footer text. */
  aside?: ReactNode;
  /** Error message — turns the footer red and announces it. */
  error?: ReactNode;
  /** `id` of the body's file input; generated when omitted. */
  inputId?: string;
  /** Body: nodes, or a function receiving the input wiring. */
  children?: ReactNode | ((body: DropzoneFieldBodyProps) => ReactNode);
}

/**
 * Figma "Upload DOCS/Field" (node 4931:54026): header + body + footer,
 * 8px apart. The body is the drop zone and/or file rows.
 */
export const DropzoneField = forwardRef<HTMLDivElement, DropzoneFieldProps>(
  (
    {
      label = 'Upload/Add attachments',
      required,
      optional,
      hint,
      helper,
      aside,
      error,
      inputId,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const id = useId();
    const hintId = `${id}-hint`;
    const footerId = `${id}-footer`;
    const resolvedInputId = inputId ?? `${id}-input`;
    const hasError = error !== undefined && error !== null && error !== false;
    const describedBy = [hint ? hintId : null, footerId].filter(Boolean).join(' ');

    return (
      <div ref={ref} className={clsx(styles.field, className)} data-upload-field="" {...rest}>
        <div className={styles.header}>
          <div className={styles.labelRow}>
            <label className={styles.fieldLabel} htmlFor={resolvedInputId}>{label}</label>
            {required && <span className={styles.required} aria-hidden="true">*</span>}
            {optional && <span className={styles.optional}>(Optional)</span>}
            <span className={styles.infoIcon} aria-hidden="true"><IconBase icon={iconInfoCircle} size={16} /></span>
          </div>
          {hint && <p className={styles.hint} id={hintId}>{hint}</p>}
        </div>

        {typeof children === 'function'
          ? children({ inputId: resolvedInputId, describedBy, invalid: hasError })
          : children}

        <div className={styles.fieldFooter} id={footerId} data-error={hasError ? '' : undefined}>
          <span className={styles.footerIcon} aria-hidden="true"><IconBase icon={iconInfoCircle} size={16} /></span>
          <span className={styles.footerText} role={hasError ? 'alert' : undefined}>
            {hasError ? error : helper}
          </span>
          {aside && <span className={styles.footerAside}>{aside}</span>}
        </div>
      </div>
    );
  },
);

DropzoneField.displayName = 'DropzoneField';

/** Figma field list box: 1px #F2F2F2, radius 12, padding 9, rows divided by hairlines. */
export const UploadFieldList = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...rest }, ref) => {
    const items = Children.toArray(children);
    return (
      <div ref={ref} className={clsx(styles.list, className)} {...rest}>
        {items.map((child, i) => (
          <Fragment key={i}>
            {i > 0 && <hr aria-hidden="true" />}
            {child}
          </Fragment>
        ))}
      </div>
    );
  },
);

UploadFieldList.displayName = 'UploadFieldList';

/** Vertical stack of full-width items, 8px apart. */
export const UploadFieldStack = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.stack, className)} {...rest} />
  ),
);

UploadFieldStack.displayName = 'UploadFieldStack';
