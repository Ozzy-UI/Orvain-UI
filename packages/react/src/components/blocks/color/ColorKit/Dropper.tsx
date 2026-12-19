import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { iconEyedropper } from '@orvain/icons';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './ColorRoot';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { IconButton } from '../../../IconButton';
const NUDGE_MS = 400;

export interface DropperProps { model: ColorModel }

/** The browser's EyeDropper where it exists, an honest message where not. */
export function Dropper({ model }: DropperProps) {
  const t = useMessages(enDataColor);
  const { say, showTip } = useColorRoot();
  const tip = useTip();
  const [nudge, setNudge] = useState(false);
  // Known only in the browser: the server draws the button as if the picker were there.
  const [has, setHas] = useState(true);
  useEffect(() => setHas('EyeDropper' in window), []);
  return (
    <IconButton
      icon={iconEyedropper}
      look="soft"
      shape="round"
      className={clsx(nudge && styles.nudge)}
      softDisabled={!has}
      aria-label={t('data.color.pickFromScreen')}
      {...tip(has ? t('data.color.pickFromScreenTip') : t('data.color.needsChrome'))}
      onClickCapture={(e) => {
        if (has) return;
        setNudge(true);
        window.setTimeout(() => setNudge(false), NUDGE_MS);
        showTip(e.currentTarget, 0, t('data.color.needsChrome'));
        say(t('data.color.needsChromeLong'));
      }}
      onClick={async () => {
        try {
          const r = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open();
          model.setHex(r.sRGBHex, null, 'drop');
          model.commit('drop');
          say(t('data.color.pickedHex', { hex: r.sRGBHex.toUpperCase() }));
        } catch {
          /* dismissed */
        }
      }}
    />
  );
}
