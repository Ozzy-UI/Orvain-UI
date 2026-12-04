<script setup lang="ts">
import { computed, Fragment, onMounted, onUpdated, type CSSProperties, type VNode } from 'vue';
import { clsx } from 'clsx';
import Avatar, { type AvatarProps } from '../Avatar/Avatar.vue';
import { avatarPersonas } from '../Avatar/personas';
import { RollText } from '../RollText';
import styles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/**
 * Figma "Size" property of Avatar Group [1.0] — the avatar diameter in px.
 * The counter is `size + 4` (2px ring each side).
 */
export type AvatarGroupSize = 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Code only: `tight` overlaps the faces by 8px at any size, cuts each out of the
 * surface behind (`--avatar-cutout`) with a 2px ring and draws the +N counter as
 * a pill the faces' own height that tucks under the last face.
 *
 * `pill`: Figma "Compact Avatar Group [1.0]": the faces (2px overlap, first on
 * top) and a "+N" label inside a pill on the surface. Sizes 24 / 32 / 40
 * (default 40), `max` 3 by default, `appearance` and `shadow` apply.
 */
export type AvatarGroupVariant = 'default' | 'tight' | 'pill';

/** `variant="pill"` only: solid (no stroke) or outline (1px subtle inside stroke). */
export type AvatarGroupAppearance = 'solid' | 'outline';

/**
 * Code only: how the +N reads. `default` is the variant's own counter (Figma's
 * disc, or tight's pill); `text` is plain "+N" a small gap after the last face
 * (`--ag-counter-gap`, default 6px), in the font and colour the group sits in.
 * `chip` is a quiet grey chip the faces' own height, a small gap (4px) after the
 * last face. `face` is a seat of the faces' own size: a quiet disc with a hairline,
 * cut out of the surface like a `ring` face.
 */
export type AvatarGroupCounter = 'default' | 'text' | 'chip' | 'face';

/**
 * Code only: what a seat in the group shows. `in` (default) is the face.
 * `out`: the face is not in the group: folded to nothing and not counted; with
 * `motion` it grows in from the gap when its state changes, and folds away again.
 * `empty`: a dashed empty seat nobody holds yet (no face is drawn).
 * `leaving`: the face is on its way out: grey and faded.
 * `waiting`: a face waiting to join: faded with a warm ring, a small gap after
 * the others; it fills in and closes the gap when its state turns `in`.
 * Give the group a `size` when you use states.
 */
export type AvatarGroupItemState = 'in' | 'out' | 'empty' | 'leaving' | 'waiting';

/**
 * Per-avatar config when consumers pass `avatars` as data.
 */
export type AvatarGroupItem = AvatarProps & {
  /** Stable unique identifier for list keying. Falls back to array index when omitted. */
  id?: string;
  /**
   * `variant="pill"` only: the avatar's accent colour (e.g. its memoji /
   * illustration background). Figma's "adaptive" verified badge takes this
   * colour. Defaults to the persona's badge colour for non-photo persona
   * avatars; an explicit `verifiedBadgeColor` always wins.
   */
  accentColor?: string;
  /** Code only. Default `in`. See `AvatarGroupItemState`. Not on `pill`. */
  state?: AvatarGroupItemState;
};

export interface AvatarGroupProps {
  /** Avatar configs to render. Use this OR the default slot — not both. */
  avatars?: ReadonlyArray<AvatarGroupItem>;
  /**
   * Figma "Size" (avatar diameter in px). Drives the avatars, overlap and
   * counter together. Omit to keep the responsive default, which follows
   * the Avatar's viewport breakpoints (32 → 100).
   */
  size?: AvatarGroupSize;
  /** Default `default` (Figma's overlap and counter). */
  variant?: AvatarGroupVariant;
  /** Code only: how far each face slides over the one before it, in px.
   *  Overrides the size's (or `tight`'s) overlap. */
  overlap?: number;
  /** Code only: cuts each face out of the surface behind with a 2px ring
   *  (`--avatar-cutout`, white by default), as `tight` does. */
  ring?: boolean;
  /** Code only. Default `default`. See `AvatarGroupCounter`. */
  counter?: AvatarGroupCounter;
  /** Code only: the stack opens a little (each overlap eases to `--ag-spread`,
   *  default 4px) while the group, or an ancestor marked `data-avatar-spread`
   *  (a card it sits on), is hovered or holds focus. Not on `pill`. */
  spreadOnHover?: boolean;
  /** Code only: each face has its own motion. A face that joins after the group is
   *  on screen pops in, a face whose `state` changes grows in or folds away in place
   *  (its neighbours move over calmly), and the +N counter pops in and rolls its
   *  digits. Still under reduced motion. Not on `pill`; turns `spreadOnHover` off. */
  motion?: boolean;
  /** Code only, with `motion`: the index of the face that bobs once (a nudge before
   *  it is removed, say). An index past the last face shown bobs the +N counter. */
  nudge?: number;
  /** Maximum avatars displayed before collapsing into the +N counter. Figma default: 4 (3 for `pill`). */
  max?: number;
  /** `variant="pill"` only. Default `solid`. */
  appearance?: AvatarGroupAppearance;
  /** `variant="pill"` only: Figma's soft drop shadow. `false` keeps the pill flat
   *  (a 1px hairline edge; outline keeps its own stroke). Default `true`. */
  shadow?: boolean;
  /** Whether to render the trailing +N counter when overflow is detected (the pill
   *  always shows it when there is overflow or a `moreLabel`). */
  showMore?: boolean;
  /** Total avatar count used to compute `+N`. Defaults to inferred. */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  /** Overrides merged into every rendered `<Avatar>` (data-driven mode only). */
  avatarProps?: Partial<AvatarProps> & { style?: CSSProperties };
}

const props = withDefaults(defineProps<AvatarGroupProps>(), {
  variant: 'default',
  max: undefined,
  appearance: 'solid',
  shadow: true,
  ring: false,
  counter: 'default',
  spreadOnHover: false,
  motion: false,
  nudge: undefined,
  showMore: true,
});
const { ariaLabel } = useAriaLabel();

const slots = defineSlots<{
  /** `<Avatar>` instances, or any round item (a flag, a logo): each child takes a seat. Mirrors React `children`. Use this OR `avatars`. */
  default?(): VNode[];
}>();

// A `v-for` in the slot arrives as one Fragment: its children are the faces.
const flatten = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((n) => (n != null && n.type === Fragment && Array.isArray(n.children) ? flatten(n.children as VNode[]) : [n]));

const slotChildren = computed<VNode[]>(() => {
  const nodes = flatten(slots.default?.() ?? []);
  // Filter empty/comment nodes; keep real elements/components.
  return nodes.filter((n) => {
    if (n == null) return false;
    if (typeof n.type === 'symbol') return false; // Comment / text placeholder
    return true;
  });
});

const dataDriven = computed(() => !!props.avatars && props.avatars.length > 0);
const isPill = computed(() => props.variant === 'pill');
const seatCount = computed(() =>
  dataDriven.value ? (props.avatars?.length ?? 0) : slotChildren.value.length,
);
// A face whose state is `out` holds a folded seat but is not in the group.
const isOut = (a: AvatarGroupItem) => !isPill.value && a.state === 'out';
const itemCount  = computed(() =>
  dataDriven.value ? (props.avatars ?? []).filter((a) => !isOut(a)).length : seatCount.value,
);
const max = computed(() => props.max ?? (isPill.value ? 3 : 4));
const visibleCount = computed(() => Math.min(seatCount.value, Math.max(0, max.value)));
const shownCount = computed(() =>
  dataDriven.value ? (props.avatars ?? []).slice(0, visibleCount.value).filter((a) => !isOut(a)).length : visibleCount.value,
);
const effectiveTotal = computed(() => props.total ?? itemCount.value);
const remaining = computed(() => Math.max(0, effectiveTotal.value - shownCount.value));
const renderCounter = computed(() =>
  isPill.value ? remaining.value > 0 || props.moreLabel != null : props.showMore && remaining.value > 0,
);
const counterText = computed(() => props.moreLabel ?? `+${remaining.value}`);

// Each seat: its key, its state and what is bound to its Avatar (not the group's own fields).
const visibleAvatars = computed(() =>
  dataDriven.value
    ? (props.avatars ?? []).slice(0, visibleCount.value).map(({ accentColor: _accent, state, ...item }, i) => ({
        key: `a-${item.id ?? i}`,
        state,
        bind: { ...item, ...(props.size !== undefined ? { size: props.size } : {}), ...props.avatarProps },
      }))
    : [],
);
const childKey = (child: VNode, i: number) => `c-${child.key != null ? String(child.key) : i}`;

// Seats pop in only once the group itself is on screen: decided once per seat, when
// it first shows, so the faces the group starts with stay still.
let ready = false;
const born = new Map<string, boolean>();
onMounted(() => {
  ready = true;
});
function pops(key: string): boolean {
  if (!props.motion) return false;
  let pop = born.get(key);
  if (pop === undefined) {
    pop = ready;
    born.set(key, pop);
  }
  return pop;
}
onUpdated(() => {
  const live = new Set([...visibleAvatars.value.map((a) => a.key), ...visibleSlotChildren.value.map(childKey)]);
  for (const key of born.keys()) if (!live.has(key)) born.delete(key);
});
const visibleSlotChildren = computed(() =>
  dataDriven.value ? [] : slotChildren.value.slice(0, visibleCount.value),
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.variant === 'tight' && styles.tight,
    props.ring && styles.ring,
    props.counter === 'text' && styles.counterText,
    props.counter === 'chip' && styles.counterChip,
    props.counter === 'face' && styles.counterFace,
    props.spreadOnHover && !props.motion && styles.spread,
    props.motion && styles.motion,
  ),
);
const rootStyle = computed(() =>
  props.overlap !== undefined ? ({ '--ag-overlap': `${props.overlap}px` } as CSSProperties) : undefined,
);

function itemZ(i: number): number {
  return i + 1;
}

/* ── Pill ── */
const pillSize = computed(() => props.size ?? 40);

/** Pill: Figma's adaptive verified badge: explicit colour → accent → persona accent. */
function resolveBadgeColor(item: AvatarProps, accentColor?: string): string | undefined {
  if (item.verifiedBadgeColor !== undefined) return item.verifiedBadgeColor;
  if (accentColor !== undefined) return accentColor;
  // Persona accent only where the persona background shows (the photo
  // variant brings its own background, so it keeps the brand colour).
  const variant = item.variant ?? 'image';
  if (item.persona && variant !== 'image') {
    return avatarPersonas[item.persona]?.verifiedBadgeColor;
  }
  return undefined;
}

const pillAvatars = computed<AvatarProps[]>(() => {
  if (!dataDriven.value) return [];
  return (props.avatars ?? []).slice(0, visibleCount.value).map(({ accentColor, state: _state, ...item }) => {
    const merged: AvatarProps = { ...item, size: pillSize.value, ...props.avatarProps };
    const badgeColor = resolveBadgeColor(merged, accentColor);
    return badgeColor !== undefined ? { ...merged, verifiedBadgeColor: badgeColor } : merged;
  });
});

// With nothing visible (max = 0) the group is just the total, not "0 people and N more".
const pillAriaLabel = computed(() =>
  visibleCount.value === 0
    ? `${remaining.value} ${remaining.value === 1 ? 'person' : 'people'}`
    : `${visibleCount.value} ${visibleCount.value === 1 ? 'person' : 'people'}` +
      (remaining.value > 0 ? ` and ${remaining.value} more` : ''),
);

const pillClass = computed(() =>
  clsx(
    styles.pill,
    props.appearance === 'outline' ? styles.pillOutline : styles.pillSolid,
    !props.shadow && styles.pillFlat,
    !renderCounter.value && styles.pillNoCounter,
    visibleCount.value === 0 && styles.pillNoAvatars,
  ),
);

// First avatar on top (z-index n…1), kept on purpose: Figma's last-on-top
// order clips each verified badge under the next avatar.
function pillZ(i: number): number {
  return visibleCount.value - i;
}
</script>

<template>
  <span
    v-if="isPill"
    :class="pillClass"
    :data-appearance="appearance"
    :data-size="pillSize"
    role="group"
    :aria-label="ariaLabel ?? pillAriaLabel"
  >
    <span v-if="visibleCount > 0" :class="styles.pillAvatars" data-name="Avatars">
      <span
        v-for="(item, i) in pillAvatars"
        :key="'a-' + i"
        :class="styles.pillItem"
        :style="{ zIndex: pillZ(i) }"
      >
        <Avatar v-bind="item" />
      </span>
      <span
        v-for="(child, i) in visibleSlotChildren"
        :key="'c-' + i"
        :class="styles.pillItem"
        :style="{ zIndex: pillZ(i) }"
      >
        <component :is="child" />
      </span>
    </span>
    <p
      v-if="renderCounter"
      :class="styles.pillLabel"
      role="img"
      :aria-label="`${remaining} more`"
    >
      {{ counterText }}
    </p>
  </span>
  <span
    v-else
    :class="rootClass"
    role="group"
    :aria-label="ariaLabel ?? `${effectiveTotal} people`"
    :data-size="size"
    :style="rootStyle"
  >
    <span
      v-for="(item, i) in visibleAvatars"
      :key="item.key"
      :class="[styles.item, pops(item.key) && styles.pop, motion && nudge === i && styles.nudge]"
      :data-state="item.state"
      :style="{ zIndex: itemZ(i) }"
    >
      <Avatar v-if="item.state !== 'empty'" v-bind="item.bind" />
    </span>
    <span
      v-for="(child, i) in visibleSlotChildren"
      :key="childKey(child, i)"
      :class="[styles.item, pops(childKey(child, i)) && styles.pop, motion && nudge === i && styles.nudge]"
      :style="{ zIndex: itemZ(i) }"
    >
      <component :is="child" />
    </span>
    <!-- With motion the counter keeps its seat, folded, so it can grow in and out. -->
    <span
      v-if="renderCounter || motion"
      :class="[styles.counter, motion && renderCounter && nudge !== undefined && nudge >= visibleCount && styles.nudge]"
      data-name="More"
      :data-state="renderCounter ? undefined : 'out'"
      :role="renderCounter ? 'img' : undefined"
      :aria-label="renderCounter ? `${remaining} more` : undefined"
      :aria-hidden="renderCounter ? undefined : true"
      :style="{ zIndex: variant === 'tight' ? 0 : visibleCount + 1 }"
    >
      <span v-if="renderCounter" :class="styles.counterLabel" aria-hidden="true">
        <RollText v-if="motion" look="digits" decorative :value="counterText" />
        <template v-else>{{ counterText }}</template>
      </span>
    </span>
  </span>
</template>
