import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { authCodeOk } from '@orvain/utils';
import { iconWarningCircle } from './icons';
import { IconBase } from '../../../Icon/IconBase';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { CodeCells, cellsOf, EMPTY_CELLS, type CodeCellsHandle, type CodeState } from './CodeCells';
import { styles } from './shell';
import { useAlive, useShell, useT } from './shell';
import { useWait } from './hooks';

export interface CodeEntryHandle {
  focus: () => void;
  clear: () => void;
  /** Check what is typed now (the Verify button): a short message when fewer than six. */
  verify: () => void;
  /** The code lands cell by cell, then is checked (the autofill chip). */
  fill: (code: string) => Promise<void>;
}
export interface CodeEntryProps {
  label: string;
  describedBy?: string | undefined;
  /** Runs once the code checked out, after `okDelay`. */
  onOk: () => void;
  okDelay?: number;
  /** A check began (the sms chip leaves) / ended (a button stops spinning). */
  onChecking?: (checking: boolean) => void;
  /** Said once the code is accepted. */
  acceptedLive?: string | undefined;
  center?: boolean;
}

/** Six cells with the whole check: it submits by itself on the sixth digit, shows "Checking the code…", shakes and clears on the wrong code (000000 here) and turns green on the right one. */
export const CodeEntry = forwardRef<CodeEntryHandle, CodeEntryProps>(function CodeEntry({ label, describedBy, onOk, okDelay = 350, onChecking, acceptedLive, center = false }, ref) {
  const t = useT();
  const { say, alarm } = useShell();
  const wait = useWait();
  const alive = useAlive();
  const cells = useRef<CodeCellsHandle>(null);
  const [vals, setVals] = useState<string[]>([...EMPTY_CELLS]);
  const [state, setState] = useState<CodeState>('idle');
  const [shake, setShake] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'err' | 'busy'; text: string } | null>(null);
  const check = async (code: string) => {
    onChecking?.(true);
    setState('chk');
    setMsg({ kind: 'busy', text: t('data.signIn.checkingCode') });
    await wait(800);
    if (!alive.current) return;
    onChecking?.(false);
    if (!authCodeOk(code)) {
      const m = t('data.signIn.wrongCode');
      setState('err');
      setShake((n) => n + 1);
      setVals([...EMPTY_CELLS]);
      setMsg({ kind: 'err', text: m });
      alarm(m);
      setTimeout(() => cells.current?.focus(0), 0);
      return;
    }
    setState('ok');
    setMsg(null);
    if (acceptedLive) say(acceptedLive);
    await wait(okDelay);
    if (alive.current) onOk();
  };
  const short = () => {
    const m = t('data.signIn.enterAll');
    setMsg({ kind: 'err', text: m });
    alarm(m);
  };
  useImperativeHandle(ref, () => ({
    focus: () => cells.current?.focus(),
    clear: () => {
      setVals([...EMPTY_CELLS]);
      setState('idle');
      setMsg(null);
      setTimeout(() => cells.current?.focus(0), 0);
    },
    verify: () => {
      if (vals.every(Boolean)) void check(vals.join(''));
      else {
        short();
        cells.current?.focus();
      }
    },
    fill: async (code) => {
      setVals([...EMPTY_CELLS]);
      setState('idle');
      setMsg(null);
      const ds = [...code];
      for (let i = 0; i < ds.length; i += 1) {
        await wait(70);
        if (!alive.current) return;
        setVals((v) => v.map((c, j) => (j === i ? ds[i]! : c)));
      }
      await check(code);
    },
  }));
  const unerr = () => {
    setState('idle');
    setMsg(null);
  };
  return (
    <>
      <CodeCells ref={cells} cells={vals} onCells={(c) => setVals(c)} onComplete={(c) => void check(c)} onShort={short} onEdit={unerr} state={state} shake={shake} label={label} describedBy={describedBy} />
      <div className={clsx(styles.cmsg, msg?.kind === 'err' && styles.cmsgErr, center && styles.cmsgC)}>
        {msg ? (
          <>
            {msg.kind === 'busy' ? <SpinnerInline type="ring" size={12} className={styles.spin} aria-hidden="true" /> : <IconBase icon={iconWarningCircle} size={14} />}
            <span>{msg.text}</span>
          </>
        ) : null}
      </div>
    </>
  );
});

export { cellsOf };
