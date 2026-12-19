import fade from '@orvain/styles/components/ScrollFade/ScrollFade.module.css';

/**
 * The ScrollFade mask class, for a list that already owns its scroller and only needs the edge fade
 * (set data-fade-start / data-fade-end from useScrollEdges). Imported through this module, not the
 * sheet, so the importer's own CSS still loads after ScrollFade's (no CSS order cycle).
 */
export const scrollFadeRootClass: string = fade.root as string;
