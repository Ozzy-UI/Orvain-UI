import type { AiMarkTint } from '../../../AiMark';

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
