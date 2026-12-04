import { useEffect, useRef } from 'react';
import { CodeEntry, type CodeEntryHandle } from './CodeEntry';
import { useResend } from './hooks';
import { AuthField } from './AuthField';
import { ResendLine } from './ResendLine';
import { BoldText } from './BoldText';
import { Link } from '../../../Link';
import { useShell, useT, styles } from './shell';

export interface CodeStepProps {
  /** The number the code went to, as typed. */
  num: string;
  onBack: () => void;
  onOk: () => void;
}

/** The Code direction's swap: the number above with Change, six cells, the hint and the resend clock. */
export function CodeStep({ num, onBack, onOk }: CodeStepProps) {
  const t = useT();
  const { say } = useShell();
  const cells = useRef<CodeEntryHandle>(null);
  const { left, restart } = useResend();
  useEffect(() => {
    cells.current?.focus();
    say(t('data.signIn.liveCodeTo', { num }));
    // announced once when the step opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <AuthField
      id="code"
      label={t('data.signIn.codeWord')}
      labelFor={false}
      foot={
        <>
          {t('data.signIn.codeHint')}{' '}
          <ResendLine
            left={left}
            onResend={() => {
              cells.current?.clear();
              restart();
              say(t('data.signIn.liveCodeAgain'));
            }}
          />
        </>
      }
    >
      <div className={styles.cardin}>
        <div className={styles.otpH}>
          <BoldText text={t('data.signIn.enterCodeTo', { num: '{num}' })} values={{ num }} />
          <Link size={12} className={styles.lnk} onClick={onBack}>
            {t('data.signIn.change')}
          </Link>
        </div>
        <CodeEntry ref={cells} label={t('data.signIn.codeSentTo', { num })} onOk={onOk} />
      </div>
    </AuthField>
  );
}
