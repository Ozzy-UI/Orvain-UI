import { REACTIONS } from '../../textareas/TaggingThreadBlock/reactions';

export const nfReactionLabel = (id: string): 'rxLove' | 'rxHaha' | 'rxNice' => (REACTIONS.find((r) => r.id === id)?.label ?? 'rxLove') as 'rxLove' | 'rxHaha' | 'rxNice';
