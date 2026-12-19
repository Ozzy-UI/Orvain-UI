<script setup lang="ts">
import { computed } from 'vue';
import type { CanvasPortType } from '@orvain/utils';
import CanvasPort, { type CanvasPortMode, type CanvasPortShape, type CanvasPortSide } from '../Canvas/CanvasPort.vue';

/** `start` / `end` follow the reading direction. */
export type CanvasNodePortSide = 'top' | 'bottom' | 'start' | 'end';
export type CanvasNodePortMode = CanvasPortMode;

/** CanvasNodePort — a port on an edge of a node (or of a row inside it): the shared CanvasPort, wired by id. */
export interface CanvasNodePortProps {
  /** The rail id: BranchRail links join ports by it (`data-rail-node`). */
  portId: string;
  /** Which edge of its row or card. */
  side: CanvasNodePortSide;
  /** What it carries; the shape says so (circle text, rounded square data, diamond image). Leave it out for a plain step port. */
  type?: CanvasPortType;
  /** A wire is attached. */
  wired?: boolean;
  /** Work has passed through it (ink). */
  reached?: boolean;
  /** Hidden until it is wired (a step's free ports). */
  hiddenWhenFree?: boolean;
  mode?: CanvasNodePortMode;
  /** `fire` as data leaves, `got` as it arrives. */
  pulse?: 'fire' | 'got' | null;
  /** Wires start here: the cursor turns into a crosshair. */
  interactive?: boolean;
}

const SIDE: Record<CanvasNodePortSide, CanvasPortSide> = { top: 'top', bottom: 'bottom', start: 'start', end: 'end' };
const SHAPE: Record<CanvasPortType, CanvasPortShape> = { text: 'circle', data: 'square', image: 'diamond' };

const props = withDefaults(defineProps<CanvasNodePortProps>(), {
  wired: false,
  reached: false,
  hiddenWhenFree: false,
  interactive: false,
});
const side = computed(() => SIDE[props.side]);
const shape = computed(() => (props.type ? SHAPE[props.type] : 'circle'));
</script>

<template>
  <CanvasPort
    :side="side"
    :shape="shape"
    :wired="wired"
    :reached="reached"
    :concealed="hiddenWhenFree && !wired"
    :mode="mode"
    :pulse="pulse"
    :interactive="interactive"
    :data-canvas-port="portId"
    :data-rail-node="portId"
    :data-type="type"
  />
</template>
