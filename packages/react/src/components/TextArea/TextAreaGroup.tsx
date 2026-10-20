import { forwardRef } from 'react';
import { TextArea as TextAreaV1, type TextAreaProps as TextAreaV1Props } from './TextArea';
import { MessageComposer, type MessageComposerProps } from '../MessageComposer';
import { AiPromptBox, type AiPromptBoxProps } from '../AiPromptBox';

export type TextAreaVariant = 'v1' | 'v2' | 'v3';

/**
 * Props for the `TextArea` dispatcher. Discriminated by `variant`; defaults to
 * `'v3'` — the newest canonical version (hint header + footer button grid).
 *
 * V1 = basic textarea + counter (renamed/exposed as `TextAreaV1`).
 * V2 = textarea + tagged users + multi-button modes (renamed handler `onValueChange`).
 * V3 = textarea + integration hint row + multi-slot action grid.
 *
 * For the rich-text editor (V4 in the old naming), use the separately-exported
 * `TextAreaWithToolbar` — it's a different component, not a TextArea variant.
 */
export type TextAreaGroupProps =
  | ({ variant: 'v1' } & TextAreaV1Props)
  | ({ variant: 'v2' } & MessageComposerProps)
  | ({ variant?: 'v3' } & AiPromptBoxProps);

export const TextAreaGroup = forwardRef<HTMLTextAreaElement, TextAreaGroupProps>(
  (props, ref) => {
    // Strip the discriminator so it does not leak onto the leaf's DOM element.
    const { variant = 'v3', ...rest } = props as { variant?: TextAreaVariant };
    if (variant === 'v1') {
      return <TextAreaV1 ref={ref} {...(rest as unknown as TextAreaV1Props)} />;
    }
    if (variant === 'v2') {
      return <MessageComposer ref={ref} {...(rest as unknown as MessageComposerProps)} />;
    }
    return <AiPromptBox ref={ref} {...(rest as unknown as AiPromptBoxProps)} />;
  },
);

TextAreaGroup.displayName = 'TextAreaGroup';
