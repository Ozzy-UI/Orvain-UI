<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { enCommon, enNavigationOnboardingChecklist } from '@orvain/utils';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import Text from '../../../Text/Text.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useMessages } from '../../../../internal/useMessages';
import type { GettingStartedProgress, GettingStartedTaskData } from '../ListParts/types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/GettingStartedBlock/GettingStartedPlain.module.css';

const props = defineProps<{
  title: string;
  description?: string;
  tasks: GettingStartedTaskData[];
  defaultDone: string[];
  progress: GettingStartedProgress;
  bare: boolean;
}>();
const emit = defineEmits<{ doneChange: [id: string, done: boolean] }>();
defineSlots<{
  /** Meta line of a task (overrides `meta`), named `meta-<task id>`. */
  [metaSlot: `meta-${string}`]: (() => unknown) | undefined;
  /** End of a task's row, e.g. a status `Badge`, named `trailing-<task id>`. */
  [trailingSlot: `trailing-${string}`]: (() => unknown) | undefined;
}>();

const t = useMessages(enCommon, enNavigationOnboardingChecklist);
const uid = useId();
const done = ref<ReadonlySet<string>>(new Set(props.defaultDone));
const n = computed(() => props.tasks.filter((task) => done.value.has(task.id)).length);
const total = computed(() => props.tasks.length);
const label = computed(() => t('navigation.onboardingChecklist.progress', { done: n.value, total: total.value }));
const toggle = (id: string, next: boolean) => {
  const set = new Set(done.value);
  if (next) set.add(id);
  else set.delete(id);
  done.value = set;
  emit('doneChange', id, next);
};
</script>

<template>
  <section :class="parts.root">
    <div :class="bare ? undefined : parts.card">
      <div :class="clsx(styles.plain, bare && styles.bare)" :data-bare="bare ? '' : undefined">
        <header :class="styles.header">
          <div>
            <h3 :class="styles.title">{{ title }}</h3>
            <Text v-if="description" :size="14" weight="inherit" tone="secondary" :leading="'inherit'" :class="styles.desc">{{ description }}</Text>
          </div>
          <span v-if="progress === 'count'" :class="styles.count">
            <span aria-hidden="true">{{ `${n}/${total}` }}</span>
            <VisuallyHidden>{{ label }}</VisuallyHidden>
          </span>
        </header>
        <ProgressBar v-if="progress === 'bar'" track="soft" :value="total ? (n / total) * 100 : 0" :label="label" :show-value="true" intent="brand" :class="styles.progress" />
        <ul :class="styles.list">
          <li v-for="task in tasks" :key="task.id" :class="clsx(styles.item, done.has(task.id) && styles.itemDone)">
            <Checkbox :id="`${uid}-${task.id}`" :class="styles.check" :checked="done.has(task.id)" @update:checked="(next: boolean) => toggle(task.id, next)" />
            <div :class="styles.body">
              <label :for="`${uid}-${task.id}`" :class="styles.itemTitle">{{ task.title }}</label>
              <div v-if="task.meta != null || $slots[`meta-${task.id}`]" :class="styles.itemMeta">
                <slot :name="`meta-${task.id}`">{{ task.meta }}</slot>
              </div>
              <Text v-if="task.description" :size="14" weight="inherit" tone="secondary" :leading="'inherit'" :class="styles.itemDesc">{{ task.description }}</Text>
            </div>
            <div v-if="$slots[`trailing-${task.id}`]" :class="styles.trailing">
              <slot :name="`trailing-${task.id}`" />
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
