/** What every KPI metric block lets you change about its footer. */
export interface MetricBlockFooterProps {
  /** The note at the start of the footer ("Updated 2 min ago", "Sensor A-12 · every 5 s"). */
  text?: string;
  /** One quiet link at the end of the footer; omit to leave it out. */
  linkLabel?: string | undefined;
  href?: string | undefined;
  /** Called when the footer link is clicked. */
  onLinkClick?: (() => void) | undefined;
}

/** What every KPI metric block lets you change about its loading, empty and error states. */
export interface MetricBlockStateProps {
  /** Replaces the card body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  /** State message (empty, error): what is wrong in plain words. */
  stateTitle?: string | undefined;
  /** State second line (empty, error). */
  stateDescription?: string | undefined;
  /** State action label (empty: the fix; error: default "Retry"). */
  stateActionLabel?: string | undefined;
  /** Called by the state's action button. */
  onStateAction?: (() => void) | undefined;
}
