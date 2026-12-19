import { forwardRef } from 'react';
import { AiMark, type AiMarkProps, type AiMarkTint } from '../../../AiMark';

/** Anything that names a model's colour: a tint itself, or a model object (`AiModel`, `AiUsageModel`...). */
export type AiModelTintSource = AiMarkTint | { tint?: AiMarkTint | undefined } | null | undefined;

const TINTS: ReadonlySet<string> = new Set<AiMarkTint>(['sky', 'mint', 'violet', 'amber']);

/**
 * aiModelTint — the one model to Star colour map. A model carries a `tint`
 * (`sky` default, `mint`, `violet`, `amber`); an unknown or missing one is `sky`.
 * Only the Star takes a model's colour, never a row or a chip around it.
 */
export function aiModelTint(model: AiModelTintSource): AiMarkTint {
  if (!model) return 'sky';
  const tint = typeof model === 'string' ? model : model.tint;
  return tint && TINTS.has(tint) ? tint : 'sky';
}

export interface AiModelMarkProps extends Omit<AiMarkProps, 'tint' | 'shape' | 'appearance' | 'icon' | 'color'> {
  /** The model (or its tint) whose colour the star takes. Default `sky`. */
  model?: AiModelTintSource;
  /** The star inside a circle, the shape of a face next to people. Default true (`false` draws the tile). */
  round?: boolean | undefined;
}

/**
 * AiModelMark — the Rising star in a model's colour: `<AiMark appearance="star">` tinted with
 * `aiModelTint(model)`. Use it wherever a model is shown (picker rows, usage, headers).
 */
export const AiModelMark = forwardRef<HTMLSpanElement, AiModelMarkProps>(({ model, round = true, size = 'sm', ...rest }, ref) => (
  <AiMark ref={ref} appearance="star" size={size} tint={aiModelTint(model)} shape={round ? 'round' : 'tile'} {...rest} />
));
AiModelMark.displayName = 'AiModelMark';
