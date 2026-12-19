import { forwardRef, type ReactNode } from 'react';
import { enDataErrorState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { EmptyState, type EmptyStateProps } from '../EmptyState';
import { STATE_PRESETS, statePresetCopy } from '../EmptyState/statePresets';

export type ErrorStateProps = Omit<EmptyStateProps, 'title'> & {
  /** Heading; the preset supplies a default (`data.errorState.title`). */
  title?: ReactNode;
};

/** Visual preset of EmptyState for failures. */
export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  ({ illustration = STATE_PRESETS.error.illustration, title, ...rest }, ref) => {
    const t = useMessages(enDataErrorState);
    return (
      <EmptyState ref={ref} illustration={illustration} title={title ?? statePresetCopy('error', t).title} {...rest} />
    );
  },
);
ErrorState.displayName = 'ErrorState';
