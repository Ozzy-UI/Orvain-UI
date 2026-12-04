import { FlatButton } from '../../../FlatButton';

/** An ink pill (FlatButton primary ink) that can wake or sleep and confirm in green: `done` shows `doneLabel` with a tick. */
export interface InkButtonProps {
  label: string;
  doneLabel?: string | undefined;
  done?: boolean | undefined;
  disabled?: boolean | undefined;
  onPress: () => void;
  className?: string | undefined;
}

export function InkButton({ label, doneLabel, done, disabled, onPress, className }: InkButtonProps) {
  return (
    <FlatButton
      variant="primary"
      intent="neutral"
      size="sm"
      pill
      leftIcon={false}
      rightIcon={false}
      done={!!done}
      {...(doneLabel ? { doneLabel } : {})}
      softDisabled={!!disabled && !done}
      {...(className ? { className } : {})}
      onClick={() => !disabled && !done && onPress()}
    >
      {label}
    </FlatButton>
  );
}
