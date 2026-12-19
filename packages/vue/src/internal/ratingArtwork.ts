import type { IconDefinition } from '@orvain/icons';

// Rating state artwork: the value itself (a full, half or partial star / heart),
// not icons. Hearts are Figma "Rating Items [1.0]" (5288:2929) on the 20-unit
// frame in currentColor; the icon set keeps the empty `rating-heart` outline.
// Stars are the one rating star (below), on its 24-unit frame.
const art = (name: string, body: string): IconDefinition => ({ name, viewBox: '0 0 20 20', body });

/** The one rating heart (Figma 5288:2921) on the 20-unit frame: every heart of the rating family draws this path. */
export const RATING_HEART_PATH =
  'M8.34067 16.7391C8.73858 17.0163 10 17.7083 10 17.7083C10 17.7083 11.2614 17.0163 11.6593 16.7391C12.4541 16.1853 13.5171 15.3943 14.5825 14.4458C15.6453 13.4997 16.7273 12.3823 17.548 11.1752C18.3648 9.97375 18.9583 8.63042 18.9583 7.24528C18.9583 4.54335 16.957 2.29167 14.1667 2.29167C12.8402 2.29167 11.5552 2.7189 10 4.13737C8.44483 2.7189 7.15987 2.29167 5.83333 2.29167C3.04297 2.29167 1.04171 4.54335 1.04167 7.24528C1.04167 8.63042 1.63521 9.97375 2.45198 11.1752C3.27271 12.3823 4.35473 13.4997 5.41748 14.4458C6.48289 15.3943 7.54588 16.1853 8.34067 16.7391Z';
/** The outline of the heart emoji art (HeartArt) on a 24-unit frame: only the empty base under a heart filled to a level uses it, so the base hugs the art exactly. */
export const RATING_HEART_ART_PATH =
  'M12 21C6.5 16.9 2.5 13.4 2.5 8.8 2.5 5.9 4.7 3.7 7.4 3.7c1.9 0 3.6 1.1 4.6 2.7 1-1.6 2.7-2.7 4.6-2.7 2.7 0 4.9 2.2 4.9 5.1 0 4.6-4 8.1-9.5 12.2Z';
/** Style=Solid heart (5288:2921). */
export const ratingHeartFilled = art('rating-heart-filled', `<path fill="currentColor" d="${RATING_HEART_PATH}"/>`);
/** Style=Half heart (5288:2923). */
export const ratingHeartHalf = art('rating-heart-half', '<path fill="currentColor" d="M10 5C8.33333 3.33333 7.08333 2.91667 5.83333 2.91667C3.42105 2.91667 1.66667 4.85469 1.66667 7.24537C1.66667 10.8623 6.32452 14.8817 8.67558 16.6397C9.07117 16.9356 9.53558 17.0834 10 17.0834"/><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8.67558 16.6397C6.32452 14.8817 1.66667 10.8623 1.66667 7.24537C1.66667 4.85469 3.42105 2.91667 5.83333 2.91667C7.08333 2.91667 8.33333 3.33333 10 5C11.6667 3.33333 12.9167 2.91667 14.1667 2.91667C16.5789 2.91667 18.3333 4.85469 18.3333 7.24537C18.3333 10.8623 13.6755 14.8817 11.3244 16.6397C10.5333 17.2313 9.46675 17.2313 8.67558 16.6397ZM8.67558 16.6397C9.07117 16.9356 9.53558 17.0834 10 17.0834"/>');
/** Style=Twotone heart (5288:2922). */
export const ratingHeartTwotone = art('rating-heart-twotone', '<path opacity="0.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8.67558 16.6397C6.32452 14.8817 1.66667 10.8623 1.66667 7.24537C1.66667 4.85469 3.42105 2.91667 5.83333 2.91667C7.08333 2.91667 8.33333 3.33333 10 5C11.6667 3.33333 12.9167 2.91667 14.1667 2.91667C16.5789 2.91667 18.3333 4.85469 18.3333 7.24537C18.3333 10.8623 13.6755 14.8817 11.3244 16.6397C10.5333 17.2313 9.46675 17.2313 8.67558 16.6397Z"/><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M10 5C8.33333 3.33333 7.08333 2.91667 5.83333 2.91667C3.42105 2.91667 1.66667 4.85469 1.66667 7.24537C1.66667 10.8623 6.32452 14.8817 8.67558 16.6397C9.07117 16.9356 9.53558 17.0834 10 17.0834"/>');

/** The one rating star (owner call 2026-11-24): the rating blocks' star on a 24-unit
 *  frame, filled and stroked in one tone (1.5 round join). It draws 15.8px in a 20px slot.
 *  Every star of the rating family (RatingStarsRow, RatingIcon, RatingBar, RatingCell,
 *  RatingDisplayStyle and the rating blocks) uses this path. */
export const RATING_STAR_PATH =
  'M8.55777 9.24279L3.59846 9.07237C2.53491 9.03582 2.08698 10.4011 2.96911 10.9907L7.08241 13.7397C7.48544 14.0091 7.6516 14.5156 7.48541 14.9681L5.78925 19.5866C5.42549 20.5771 6.59818 21.4209 7.43692 20.7722L11.3479 17.7474C11.7311 17.451 12.2689 17.451 12.6521 17.7474L16.5631 20.7722C17.4018 21.4209 18.5745 20.5771 18.2108 19.5866L16.5146 14.9681C16.3484 14.5156 16.5146 14.0091 16.9176 13.7397L21.0309 10.9907C21.913 10.4011 21.4651 9.03582 20.4015 9.07237L15.4422 9.24279C14.9563 9.25948 14.5213 8.94647 14.3872 8.48362L13.0183 3.75979C12.7248 2.74673 11.2752 2.74674 10.9817 3.75979L9.61282 8.48362C9.4787 8.94647 9.04369 9.25948 8.55777 9.24279Z';
const STAR = (paint: string) => `<path ${paint} stroke-width="1.5" stroke-linejoin="round" d="${RATING_STAR_PATH}"/>`;
/** The start half of the star, clipped by a nested 12-unit-wide frame (no ids needed). */
const HALF = (paint: string) => `<svg width="12" height="24" viewBox="0 0 12 24" overflow="hidden">${STAR(paint)}</svg>`;
const ON = 'fill="currentColor" stroke="currentColor"';
const EMPTY = 'style="fill:var(--orvain-color-rating-empty);stroke:var(--orvain-color-rating-empty)"';
const star = (name: string, body: string): IconDefinition => ({ name, viewBox: '0 0 24 24', body });

/** Style=Solid star: the selected value. */
export const ratingStarFilled = star('rating-star-filled', STAR(ON));
/** Style=Outline star: the empty star as a line (unpicked RatingBar / RatingIcon outline). */
export const ratingStarOutline = star('rating-star-outline', STAR('fill="none" stroke="currentColor"'));
/** Style=Half star: the empty star with its start half filled. */
export const ratingStarHalf = star('rating-star-half', STAR(EMPTY) + HALF(ON));
/** Style=Twotone star: a faded outline with a full-strength start half. */
export const ratingStarTwotone = star('rating-star-twotone', STAR('fill="none" stroke="currentColor" opacity="0.4"') + HALF('fill="none" stroke="currentColor"'));
