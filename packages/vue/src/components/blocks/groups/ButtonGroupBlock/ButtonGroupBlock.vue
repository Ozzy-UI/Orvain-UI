<script lang="ts">
export interface ButtonGroupBlockProps {
  /** Longer copy in every slot. */
  long?: boolean;
  /** Controlled range: `day`, `week`, `month` or `year`. */
  range?: 'day' | 'week' | 'month' | 'year';
  defaultRange?: 'day' | 'week' | 'month' | 'year';
}
</script>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { bgCapital, bgRanges, bgShowOptions, enButtonGroups } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { LiveRegion } from '../../../LiveRegion';
import ConnectedGroup from '../GroupParts/ConnectedGroup.vue';
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';
import GroupCard from '../GroupParts/GroupCard.vue';
import GroupRoot from '../GroupParts/GroupRoot.vue';
import SeparatedGroup from '../GroupParts/SeparatedGroup.vue';
import { useAnnounce } from '../GroupParts/useGroup';

/**
 * Button group (refined): a connected Day / Week / Month / Year group (one container, one
 * border, round outer corners) that drives a real caption, and under it the separated
 * join, three pills that toggle on their own with a check that grows in. Every cell is a
 * button with `aria-pressed` and the neutral ring.
 */
const props = withDefaults(defineProps<ButtonGroupBlockProps>(), {
  long: false,
  range: undefined,
  defaultRange: 'week',
});
const emit = defineEmits<{ 'update:range': [range: string]; rangeChange: [range: string] }>();

const t = useMessages(enButtonGroups);
const id = useId();
const { message, n, say } = useAnnounce();
const ranges = computed(() => bgRanges(props.long));
const shows = computed(() => bgShowOptions(props.long));
const [current, setCurrent] = useControllableState<string>({
  value: () => props.range,
  defaultValue: props.defaultRange,
  onChange: (r) => {
    emit('update:range', r);
    emit('rangeChange', r);
  },
});
const on = ref<string[]>(
  bgShowOptions(props.long)
    .filter((s) => s.on)
    .map((s) => s.key),
);
const info = computed(() => ranges.value.find((r) => r.key === current.value) ?? ranges.value[1]!);
const shown = computed(() => shows.value.filter((s) => on.value.includes(s.key)));
const rangeItems = computed(() => ranges.value.map((r) => ({ key: r.key, label: r.label })));
const showItems = computed(() => shows.value.map((s) => ({ key: s.key, label: s.label })));
const summary = computed(() =>
  bgCapital(
    shown.value
      .map((s) => s.label)
      .join(', ')
      .toLowerCase(),
  ),
);
function toggle(k: string) {
  const next = on.value.includes(k) ? on.value.filter((x) => x !== k) : [...on.value, k];
  on.value = next;
  const label = shows.value.find((s) => s.key === k)!.label;
  say(t(next.includes(k) ? 'groups.shown' : 'groups.hidden', { label }));
}
</script>

<template>
  <GroupRoot>
    <div :class="styles.stack">
      <GroupCard :width="520" :label="t('groups.calendarRange')">
        <div :class="[styles.bd, styles.bdTop]">
          <div :class="styles.cap">
            <span :key="info.key" :class="[styles.capBig, styles.swap]" aria-live="polite">
              <NarrowDash v-if="info.dash" :text="info.big" decorative /><template v-else>{{
                info.big
              }}</template>
            </span>
            <span :key="`${info.key}-s`" :class="[styles.capSub, styles.swap]">{{ info.sub }}</span>
          </div>
          <ConnectedGroup
            :label="t('groups.calendarRange')"
            full
            :items="rangeItems"
            :pressed="[current]"
            @toggle="setCurrent"
          />
          <div :class="styles.showRow">
            <span :id="`${id}-show`" :class="dd.ovl">{{ t('groups.show') }}</span>
            <SeparatedGroup
              :labelled-by="`${id}-show`"
              :items="showItems"
              :pressed="on"
              @toggle="toggle"
            />
          </div>
          <p :class="styles.state">
            <template v-if="shown.length"
              >{{ t('groups.showing') }} <b>{{ summary }}</b></template
            >
            <template v-else>{{ t('groups.showingNone') }}</template>
          </p>
        </div>
      </GroupCard>
    </div>
    <LiveRegion :key="n" role="status" :message="message" />
  </GroupRoot>
</template>
