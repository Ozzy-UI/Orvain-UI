import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';

/** The states every text-area block takes, as the text inputs do. */
export interface TaFieldStateProps {
  /** Grey fill, faint text; every control and send are off. */
  disabled?: boolean;
  /** Grey fill; the text stays selectable but cannot change, and the tools are off. */
  readOnly?: boolean;
  /** Draws the error border (and `errorText` under the box). */
  error?: boolean;
  /** The message under the box while `error` is set (FieldHintText). */
  errorText?: string;
}

/** The root classes of a block's state. */
export const taStateClass = ({ disabled, readOnly, error }: TaFieldStateProps) => clsx(disabled && styles.isDisabled, readOnly && !disabled && styles.isReadOnly, error && styles.isError);
