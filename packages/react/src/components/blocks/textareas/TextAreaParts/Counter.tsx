import { enDataTextAreaBlocks } from '@orvain/utils';
import { FieldHintText } from '../../../FieldHintText';
import { useMessages } from '../../../../internal/useMessages';

export interface CounterProps {
  length: number;
  max: number;
  from?: number;
  className?: string | undefined;
}

/** "212 / 280": the counter of the base Field Hint Text. Amber from 90%, "12 over" past the limit, hidden until `from` of the limit. */
export function Counter({ length, max, from = 0.8, className }: CounterProps) {
  const t = useMessages(enDataTextAreaBlocks);
  return (
    <FieldHintText
      className={className}
      announce={false}
      count={length}
      countMax={max}
      countFrom={from}
      countOverText={t('data.textAreaBlocks.counterOver', { n: (length - max).toLocaleString('en-US') })}
    />
  );
}
