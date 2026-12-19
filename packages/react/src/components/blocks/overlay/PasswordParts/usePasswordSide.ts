import { useState } from 'react';
import { passwordSideFits } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import type { PasswordField } from './usePasswordField';

/**
 * Whether the side card fits beside the field: it does while the block leaves
 * room to the right of the box; on a tablet or phone it goes under the field.
 * Internal to the Password popover blocks.
 */
export function usePasswordSide(field: Pick<PasswordField, 'boxRef'>, cardWidth: number, gap = 14): 'right' | 'bottom' {
  const [side, setSide] = useState<'right' | 'bottom'>('right');
  const { boxRef } = field;
  useIsomorphicLayoutEffect(() => {
    const box = boxRef.current;
    const root = box?.closest<HTMLElement>('[data-password-root]');
    if (!box || !root) return undefined;
    const measure = () => {
      const room = root.getBoundingClientRect().right - box.getBoundingClientRect().right;
      setSide(passwordSideFits(room, cardWidth, gap) ? 'right' : 'bottom');
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(root);
    ro?.observe(box);
    return () => ro?.disconnect();
  }, [boxRef, cardWidth, gap]);
  return side;
}
