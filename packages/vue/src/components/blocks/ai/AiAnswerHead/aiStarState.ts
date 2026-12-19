import type { AiMarkState } from '../../../AiMark';

const STAR: Record<string, AiMarkState> = {
  // working things out
  working: 'thinking',
  thinking: 'thinking',
  searching: 'thinking',
  reading: 'thinking',
  checking: 'thinking',
  rechecking: 'thinking',
  applying: 'thinking',
  adding: 'thinking',
  revising: 'thinking',
  running: 'thinking',
  stopping: 'thinking',
  // putting the answer on the page
  writing: 'responding',
  rendering: 'responding',
  streaming: 'responding',
  responding: 'responding',
  building: 'responding',
  editing: 'responding',
  // finished
  done: 'done',
  applied: 'done',
  added: 'done',
  ready: 'done',
  review: 'done',
  draft: 'done',
  kept: 'done',
  // needs the person
  waiting: 'waiting',
  needs: 'waiting',
  yours: 'waiting',
  blocked: 'waiting',
  // listening
  listening: 'listening',
};

/**
 * aiStarState — the one status to Star state map. Working words (`thinking`,
 * `searching`, `reading`, `checking`, `applying`...) think; writing words
 * (`writing`, `rendering`, `streaming`...) respond; `done`, `applied`, `review`,
 * `ready` close the eyes; `waiting` / `needs` look out with the warm dot;
 * `listening` listens. Anything else (`idle`, `empty`, `failed`, `stopped`,
 * `paused`) rests.
 */
export function aiStarState(status: string | null | undefined): AiMarkState {
  return (status && STAR[status]) || 'idle';
}
