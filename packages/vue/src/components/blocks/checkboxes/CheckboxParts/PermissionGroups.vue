<script setup lang="ts">
import Divider from '../../../Divider/Divider.vue';
import { computed, onBeforeUnmount, ref, useId } from 'vue';
import type { IconSource } from '@orvain/icons';
import { iconChevronDown, iconCrown, iconLock, iconShield, iconUndo } from '@orvain/icons';
import {
  enDataCheckboxes,
  permissionChanges,
  permissionCount,
  permissionMark,
  permissionState,
  presetKeys,
  reducedMotion,
  togglePermissionGroup,
  type IconTone,
  type PermissionGroup,
  type PermissionItem,
  type PermissionPreset,
  type PermissionState,
} from '@orvain/utils';
import RollText from '../../../RollText/RollText.vue';
import IconBase from '../../../Icon/IconBase.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import { useMessages } from '../../../../internal/useMessages';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import Badge from '../../../Badge/Badge.vue';
import FieldLabel from '../../../FieldLabel/FieldLabel.vue';
import FieldHintText from '../../../FieldHintText/FieldHintText.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import IconSquare from './IconSquare.vue';
import Panel from './Panel.vue';
import PanelHeader from './PanelHeader.vue';
import SavedNote from '../../../SavedNote/SavedNote.vue';
import { checkboxHandlers, checkedAttrs, markAttrs, styles } from './styles';
import { useAnnounce, useSaved } from './useCheckboxes';
import { LiveRegion } from '../../../LiveRegion';
import { VisuallyHidden } from '../../../VisuallyHidden';
import Fold from '../../../Fold/Fold.vue';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';

export type PermissionLook = 'refined' | 'presets' | 'rings';
export interface PermissionPresetDef {
  key: string;
  label: string;
  /** The value it gives to every permission key it names. */
  grants: PermissionPreset;
  /** Avatars of the people on it. */
  people?: { initials: string; tone: IconTone }[];
  /** "4 editors" */
  peopleLabel?: string;
}

/** The three permission lists: parent boxes that follow their children (APG tri-state) and set them. */
const props = withDefaults(
  defineProps<{
    look: PermissionLook;
    title: string;
    description?: string | undefined;
    icon?: IconSource;
    groups: PermissionGroup<IconSource>[];
    /** `refined`: the footer line ("Applies to 4 editors"). */
    appliesTo?: string | undefined;
    /** `presets`: the roles to start from, and the one chosen at first. */
    presets?: PermissionPresetDef[] | undefined;
    defaultPreset?: string | undefined;
    /** `presets`: label of the role group for screen readers. */
    roleLabel?: string | undefined;
    /** `rings`: the summary sentence with `{count}` and `{total}`. */
    summary?: string | undefined;
  }>(),
  { description: undefined, icon: () => iconShield, appliesTo: undefined, presets: undefined, defaultPreset: undefined, roleLabel: undefined, summary: undefined },
);
const emit = defineEmits<{ change: [state: PermissionState] }>();

const t = useMessages(enDataCheckboxes);
const presetsLook = computed(() => props.look === 'presets');
const rings = computed(() => props.look === 'rings');
const role = ref(props.defaultPreset ?? props.presets?.[0]?.key ?? '');
const preset = computed(() => props.presets?.find((p) => p.key === role.value));
const state = ref<PermissionState>(
  (() => {
    const s = permissionState(props.groups);
    const p = props.presets?.find((x) => x.key === role.value);
    if (p) Object.entries(p.grants).forEach(([k, v]) => (s[k] = v));
    return s;
  })(),
);
const open = ref<Record<string, boolean>>(Object.fromEntries(props.groups.map((g, i) => [g.key, props.look === 'rings' ? i === 0 : true])));
const { text: liveText, say } = useAnnounce();
const { saving, touch } = useSaved();
const root = ref<HTMLElement | null>(null);
const uid = useId();
let run = 0;
onBeforeUnmount(() => (run += 1));

function commit(next: PermissionState) {
  state.value = next;
  emit('change', next);
}
function toggleItem(item: PermissionItem) {
  if (item.disabled) return;
  if (item.readOnly) return say(item.note ?? t('data.checkboxes.readOnly'));
  commit({ ...state.value, [item.key]: !state.value[item.key] });
  touch();
}
function toggleGroup(g: PermissionGroup<IconSource>) {
  const was = permissionMark(g, state.value);
  commit(togglePermissionGroup(g, state.value));
  touch();
  say(t(was === true ? 'data.checkboxes.allRemoved' : 'data.checkboxes.allGranted', { name: g.label }));
}
function toggleOpen(g: PermissionGroup<IconSource>) {
  const to = !open.value[g.key];
  const narrow = rings.value && (root.value?.clientWidth ?? 999) < 521;
  const base = to && narrow ? Object.fromEntries(Object.keys(open.value).map((k) => [k, false])) : open.value;
  open.value = { ...base, [g.key]: to };
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function applyPreset(key: string, reset = false) {
  const p = props.presets?.find((x) => x.key === key);
  if (!p) return;
  role.value = key;
  const token = ++run;
  const keys = presetKeys(props.groups, p.grants).filter((k) => !!state.value[k] !== !!p.grants[k]);
  if (reducedMotion()) {
    commit({ ...state.value, ...Object.fromEntries(keys.map((k) => [k, !!p.grants[k]])) });
  } else {
    for (const k of keys) {
      if (run !== token) return;
      commit({ ...state.value, [k]: !!p.grants[k] });
      await wait(45);
    }
  }
  touch();
  say(t(reset ? 'data.checkboxes.resetTo' : 'data.checkboxes.presetApplied', { name: p.label }));
}

const changes = computed(() => (preset.value ? permissionChanges(props.groups, preset.value.grants, state.value) : []));
const live = computed(() => props.groups.flatMap((g) => g.items.filter((i) => !i.disabled)));
const granted = computed(() => live.value.filter((i) => state.value[i.key]).length);
const summaryParts = computed(() => (props.summary ?? '').split(/\{count\}/).map((part) => part.replace('{total}', String(live.value.length))));
</script>

<template>
  <Panel :width="683" :class="rings && styles.rings">
    <LiveRegion role="status" :message="liveText" />
    <PanelHeader :icon="icon" :title="title" :description="description" />
    <div v-if="presetsLook && presets" :class="styles.rolebar">
      <SegmentedControl size="2xs" pill fit="content" :full-width="false" :aria-label="roleLabel ?? title" :model-value="changes.length > 0 ? 'custom' : role" :items="[...presets.map((p) => ({ value: p.key, label: p.label })), ...(changes.length > 0 ? [{ value: 'custom', label: t('data.checkboxes.custom') }] : [])]" @update:model-value="(v: string) => v !== 'custom' && applyPreset(v)" />
      <FlatButton v-if="changes.length > 0 && preset" variant="tertiary" intent="neutral" size="2xs" pill :right-icon="false" @click="applyPreset(role, true)">
        <template #swapLeftIcon><IconBase :icon="iconUndo" :size="12" /></template>
        {{ t('data.checkboxes.reset') }}
      </FlatButton>
      <span v-if="preset?.people?.length" :class="styles.avs">
        <AvatarGroup
          variant="default"
          :size="28"
          :max="preset.people.length"
          :avatars="preset.people.map((p, i) => ({ id: p.initials ?? String(i), variant: 'text', tone: (['brand', 'violet', 'success', 'warning'] as const)[i % 4]!, initials: p.initials }))"
          aria-hidden="true"
        />
        <span>{{ preset.peopleLabel }}</span>
      </span>
    </div>
    <div v-if="rings && summary" :class="styles.summary">
      <span :class="styles.summaryLine">
        <span v-for="(part, i) in summaryParts" :key="i">{{ part }}<b v-if="i < summaryParts.length - 1"><RollText look="digits" :value="granted" :class="styles.roll" /></b></span>
      </span>
      <span :class="styles.lvlbar" aria-hidden="true"><i v-for="(it, n) in live" :key="it.key" :class="n < granted ? styles.lvlOn : undefined" /></span>
    </div>
    <Divider :class="styles.hr" />
    <div ref="root" :class="styles.pg">
      <template v-for="(g, gi) in groups" :key="g.key">
        <div v-if="gi > 0 && !rings" :class="styles.gsep" />
        <div :class="[styles.gcard, rings && open[g.key] && styles.gcardOpen, rings && styles.gcardRing]">
          <div :class="styles.grpH">
            <div
              :class="styles.row"
              v-bind="checkedAttrs(permissionMark(g, state))"
              :aria-controls="`${uid}-${gi}`"
              :aria-label="t('data.checkboxes.groupAll', { name: g.label })"
              v-on="checkboxHandlers(() => toggleGroup(g))"
            >
              <Checkbox decorative :size="18" brand v-bind="markAttrs(permissionMark(g, state))" :class="styles.mark" />
              <template v-if="rings">
                <IconSquare :icon="g.icon" :tone="g.tone" size="sm" />
                <div :class="styles.rowBd">
                  <FieldLabel :class="styles.rowLbl" :label="g.label" v-bind="g.description ? { hint: g.description } : {}" />
                </div>
                <span :class="styles.ring" aria-hidden="true">
                  <ProgressRing :value="permissionCount(g, state)[0]" :max="permissionCount(g, state)[1]" :size="34" :radius="14" :stroke-width="3" />
                  <span :class="styles.ringN">{{ permissionCount(g, state)[0] }}/{{ permissionCount(g, state)[1] }}</span>
                </span>
                <VisuallyHidden>{{ t('data.checkboxes.countOf', { count: permissionCount(g, state)[0], total: permissionCount(g, state)[1] }) }}</VisuallyHidden>
              </template>
              <template v-else>
                <div :class="styles.rowBd"><FieldLabel :class="styles.rowLbl" :label="g.label" /></div>
                <span :class="styles.count">{{ t('data.checkboxes.countOf', { count: permissionCount(g, state)[0], total: permissionCount(g, state)[1] }) }}</span>
              </template>
            </div>
            <IconButton :icon="iconChevronDown" :size="32" look="tertiary" shape="round" :class="styles.disc" :aria-expanded="!!open[g.key]" :aria-controls="`${uid}-${gi}`" :aria-label="t('data.checkboxes.showGroup', { name: g.label })" @click="toggleOpen(g)" />
          </div>
          <Fold :id="`${uid}-${gi}`" :open="!!open[g.key]" :class="styles.kids">
            <div :class="styles.kidsIn" role="group" :aria-label="g.label">
              <div
                v-for="item in g.items"
                :key="item.key"
                :class="styles.row"
                v-bind="checkedAttrs(!!state[item.key], { readOnly: item.readOnly, disabled: item.disabled })"
                :aria-labelledby="`${uid}-${item.key}`"
                :aria-description="item.note"
                v-on="checkboxHandlers(() => toggleItem(item))"
              >
                  <Checkbox decorative :size="18" brand v-bind="markAttrs(!!state[item.key], { readOnly: item.readOnly, disabled: item.disabled })" :class="styles.mark" />
                <div :class="styles.rowBd">
                  <FieldLabel :class="styles.rowLbl" :label="item.label" :label-id="`${uid}-${item.key}`">
                    <template v-if="(rings && item.sensitive) || (presetsLook && preset && changes.includes(item.key))" #action>
                      <span :class="styles.badges">
                        <Badge v-if="rings && item.sensitive" appearance="soft" intent="error" size="2xs" pill :label="t('data.checkboxes.sensitive')" />
                        <span v-if="presetsLook && preset && changes.includes(item.key)" :class="styles.chg">
                          <Badge appearance="soft" intent="neutral" size="2xs" pill :class="styles.dtPop">{{ t('data.checkboxes.changed') }}<VisuallyHidden> {{ t('data.checkboxes.changedFrom', { name: preset.label }) }}</VisuallyHidden></Badge>
                        </span>
                      </span>
                    </template>
                  </FieldLabel>
                </div>
                <FieldHintText v-if="item.note" :class="styles.meta" aria-hidden="true" show-icon :hint="item.note">
                  <template #icon><IconBase :icon="item.readOnly ? iconLock : iconCrown" :size="13" /></template>
                </FieldHintText>
              </div>
            </div>
          </Fold>
        </div>
      </template>
    </div>
    <footer v-if="look === 'refined'" :class="styles.ft">
      <span>{{ appliesTo }}</span>
      <span :class="styles.ftEnd"><SavedNote variant="dot" role="status" :class="styles.saved" :saving="saving" :label="t('data.checkboxes.saved')" :saving-label="t('data.checkboxes.saving')" /></span>
    </footer>
    <footer v-if="presetsLook && preset" :class="styles.ft">
      <span>{{ changes.length ? t(changes.length === 1 ? 'data.checkboxes.changesOne' : 'data.checkboxes.changesMany', { count: changes.length, name: preset.label }) : t('data.checkboxes.matchesPreset', { name: preset.label }) }}</span>
      <span :class="styles.ftEnd"><SavedNote variant="dot" role="status" :class="styles.saved" :saving="saving" :label="t('data.checkboxes.saved')" :saving-label="t('data.checkboxes.saving')" /></span>
    </footer>
  </Panel>
</template>
