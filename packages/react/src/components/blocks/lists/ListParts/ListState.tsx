import { ChartState } from '../../../Chart/ChartState';
import { ListZero } from './ListZero';

export interface ListStateProps {
  /** `loading` and `error` are the shared in-block state (ChartState); `empty` keeps the isometric picture. */
  state: 'loading' | 'empty' | 'error';
  /** The block's name, read while loading. */
  name?: string | undefined;
  /** The words of the empty look. */
  title: string;
  hint?: string | undefined;
  /** The words of the error look. Default "Couldn't load". */
  errorTitle?: string | undefined;
  errorText?: string | undefined;
  /** Try again was pressed in the error look. */
  onRetry?: (() => void) | undefined;
}

/** The body of a list card that has no rows to show: loading, empty or could not load. Internal to the list, notification and feed blocks. */
export function ListState({ state, name, title, hint, errorTitle, errorText, onRetry }: ListStateProps) {
  if (state === 'empty')
    return (
      <div role="status">
        <ListZero title={title} {...(hint !== undefined ? { hint } : {})} />
      </div>
    );
  return <ChartState family="rows" state={state} name={name} height="var(--orvain-chart-layout-state-height-md)" errorTitle={errorTitle} errorText={errorText} retry onRetry={onRetry} />;
}
