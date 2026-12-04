import { forwardRef } from 'react';
import { TextArea as TextAreaV1, type TextAreaProps as TextAreaV1Props } from './TextArea';
import { MessageComposer, type MessageComposerProps } from '../MessageComposer';

export type TextAreaVariant = 'v1' | 'v2' | 'v3';

/**
 * Props for the `TextArea` dispatcher. Discriminated by `variant`; defaults to
 * `'v1'` — the text field.
 *
 * V1 = the text field + counter (renamed/exposed as `TextAreaV1`).
 * V2 = the message composer: a box on a tray with attach, status, counter and send (handler `onValueChange`).
 * V3 = kept for compatibility; renders the V1 text field. The AI prompt composer
 * is the Prompt field blocks (`PromptFieldBlock`, `PromptInkBlock`, `PromptContextBlock`).
 *
 * For the rich-text editor (V4 in the old naming), use the separately-exported
 * `TextAreaWithToolbar` — it's a different component, not a TextArea variant.
 */
export type TextAreaGroupProps =
  | ({ variant?: 'v1' | 'v3' } & TextAreaV1Props)
  | ({ variant: 'v2' } & MessageComposerProps);

export const TextAreaGroup = forwardRef<HTMLTextAreaElement, TextAreaGroupProps>(
  (props, ref) => {
    // Strip the discriminator so it does not leak onto the leaf's DOM element.
    const { variant = 'v1', ...rest } = props as { variant?: TextAreaVariant };
    if (variant === 'v2') {
      return <MessageComposer ref={ref} {...(rest as unknown as MessageComposerProps)} />;
    }
    return <TextAreaV1 ref={ref} {...(rest as unknown as TextAreaV1Props)} />;
  },
);

TextAreaGroup.displayName = 'TextAreaGroup';
