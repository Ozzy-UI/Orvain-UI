import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { iconMagicWandRounded } from '@orvain/icons';
import styles from '@orvain/styles/components/ModelTile/ModelTile.module.css';
import { Logo } from '../Asset';
import { IconTile } from '../IconTile';

/** The model: `auto` (Orvain picks per message), `gpt` (OpenAI), `claude` (Anthropic) or `gemini` (Google). */
export type ModelTileModel = 'auto' | 'gpt' | 'claude' | 'gemini';
/** `xs` 20px, `sm` 24px, `md` 28px, `lg` 32px. */
export type ModelTileSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ModelTileProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Which model the tile stands for. */
  model: ModelTileModel;
  /** Tile size (default `lg`, 32px). */
  size?: ModelTileSize;
  /** Accessible name (`GPT-5.3`). Without it the tile is decorative (`aria-hidden`): the row or button beside it names the model. */
  label?: string;
}

/** The logo set's model logos. */
const MODEL_LOGO: Record<Exclude<ModelTileModel, 'auto'>, LogoName> = { gpt: 'openai', claude: 'claude', gemini: 'google-gemini' };

const SIZE_CLASS: Record<ModelTileSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

/**
 * ModelTile: the square that stands for an AI model in a model menu or a
 * prompt box. A provider is its logo on the logo set's tile (`Logo
 * appearance="tile"`); Auto is the magic wand on the brand-blue `IconTile`.
 * Decorative by default; pass `label` when the tile is the only thing that
 * names the model.
 */
export const ModelTile = forwardRef<HTMLSpanElement, ModelTileProps>(({ model, size = 'lg', label, className, ...rest }, ref) => (
  <span
    ref={ref}
    role={label ? 'img' : undefined}
    aria-label={label || undefined}
    aria-hidden={label ? undefined : true}
    className={clsx(styles.root, SIZE_CLASS[size], className)}
    data-model={model}
    {...rest}
  >
    {model === 'auto' ? (
      <IconTile icon={iconMagicWandRounded} appearance="flat" intent="brand" className={styles.auto} />
    ) : (
      <Logo name={MODEL_LOGO[model]} appearance="tile" tileSize="fill" />
    )}
  </span>
));

ModelTile.displayName = 'ModelTile';
