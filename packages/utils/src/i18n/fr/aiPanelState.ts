import type { OrvainMessages } from '../types';

/** The empty line of the AI panels, in French. */
export const aiPanelState = {
  'general.aiPanelState.runEmptyTitle': 'Aucune exécution pour le moment',
  'general.aiPanelState.runEmptyText': 'Demandez quelque chose et cela s’affiche ici, étape par étape.',
  'general.aiPanelState.suggestionEmptyTitle': 'Aucune suggestion pour le moment',
  'general.aiPanelState.suggestionEmptyText': 'Quand une action vaut le coup, elle apparaît ici avec les preuves.',
  'general.aiPanelState.voiceEmptyTitle': 'Aucun appel pour le moment',
  'general.aiPanelState.voiceEmptyText': 'Quand un appel arrive, vous le suivez ici.',
  'general.aiPanelState.toolCallsEmptyTitle': 'Aucun appel d’outil pour le moment',
  'general.aiPanelState.toolCallsEmptyText': 'Chaque appel de l’assistant s’affiche ici.',
  'general.aiPanelState.writingEmptyTitle': 'Rien d’écrit pour le moment',
  'general.aiPanelState.writingEmptyText': 'Demandez un brouillon et il apparaît ici.',
  'general.aiPanelState.usageEmptyTitle': 'Aucune conversation pour le moment',
  'general.aiPanelState.usageEmptyText': 'Choisissez un modèle et posez votre question ; le coût reste visible.',
} satisfies Partial<OrvainMessages>;
