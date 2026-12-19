import { ModelTile, type ModelTileModel, type ModelTileSize } from '../../../ModelTile';
import { AiMark, type AiMarkSize } from '../../../AiMark';

/** The Star's diameter at each tile size: 20, 24, 28, 32px. */
const STAR: Record<ModelTileSize, AiMarkSize> = { xs: 'xs', sm: 'xsm', md: 'sm', lg: 'md' };

export interface ModelFaceProps {
  model: ModelTileModel;
  size?: ModelTileSize;
  className?: string;
}

/** A model's face in the dropdown blocks: a provider is its logo tile; Auto is the AI avatar, the Star in a full circle. */
export function ModelFace({ model, size = 'lg', className }: ModelFaceProps) {
  if (model === 'auto') return <AiMark appearance="star" shape="round" size={STAR[size]} className={className} />;
  return <ModelTile model={model} size={size} className={className} />;
}
