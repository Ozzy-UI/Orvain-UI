import { useEffect } from 'react';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ColorArea } from '../ColorKit/ColorArea';
import { ColorField } from '../ColorKit/ColorField';
import { Panel } from '../ColorKit/Panel';
import { Hr } from '../ColorKit/Hr';
import { ContrastSection } from '../ColorKit/ContrastSection';
import { type SwatchData } from '../ColorKit/swatchTypes';
import { ColorSwatches } from '../ColorKit/ColorSwatches';
import { CopyButton } from '../ColorKit/CopyButton';
import { Sampler } from '../ColorKit/Sampler';
import { PaintTypeSeg } from '../ColorKit/PaintTypeSeg';
import { usePaintStops } from '../ColorKit/usePaintStops';
import { StopsSection } from '../ColorKit/StopsSection';
import { useColorModel } from '../ColorKit/useColorModel';

export interface ColorPickerBlockProps {
  /** The starting colour, `#RRGGBB`. */
  defaultColor?: string;
  recent?: SwatchData[];
  saved?: SwatchData[];
  width?: number;
  /** Fires with `#RRGGBB` and the opacity (0-1) as the picked colour changes. */
  onColorChange?: ((hex: string, opacity: number) => void) | undefined;
  className?: string | undefined;
}

export const PICKER_RECENT: SwatchData[] = ['#005CF8', '#FF8A1E', '#EC0D33', '#22C55E', '#FACC15', '#8B5CF6', '#38BDF8', '#4C4C4C'].map((hex) => ({ hex }));
export const PICKER_SAVED: SwatchData[] = [{ hex: '#005CF8', name: 'Brand primary' }, { hex: '#0B1F6B', name: 'Navy' }, { hex: '#FF9AC4', name: 'Blush' }];

export interface BodyProps { defaultColor: string; recent: SwatchData[]; saved: SwatchData[]; onColorChange: ColorPickerBlockProps['onColorChange'] }

function Body({ defaultColor, recent, saved, onColorChange }: BodyProps) {
  const model = useColorModel({ hex: defaultColor });
  const paint = usePaintStops(model);
  const t = useMessages(enDataColor);
  useEffect(() => {
    onColorChange?.(model.hex, model.c.a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.c]);
  return (
    <>
      <PaintTypeSeg paint={paint} model={model} />
      <StopsSection paint={paint} />
      <ColorArea model={model} height={168} />
      <Sampler model={model} />
      <ColorField model={model} alpha trailing={<CopyButton get={() => (model.c.a < 1 ? model.css() : model.hex)} label={t('data.color.copyValue')} tip={t('data.color.copyValue')} small />} />
      <Hr />
      <ContrastSection model={model} />
      <Hr />
      <ColorSwatches model={model} label={t('data.color.recent')} list={recent} recent />
      <ColorSwatches model={model} label={t('data.color.savedColours')} list={saved} save />
    </>
  );
}

/** Colour picker: paint type, stops, area, eyedropper beside hue and opacity, the value field, contrast on a background you choose, recent and saved colours. */
export function ColorPickerBlock({ defaultColor = '#005CF8', recent = PICKER_RECENT, saved = PICKER_SAVED, width = 340, onColorChange, className }: ColorPickerBlockProps) {
  return (
    <Panel width={width} className={className}>
      <Body defaultColor={defaultColor} recent={recent} saved={saved} onColorChange={onColorChange} />
    </Panel>
  );
}
