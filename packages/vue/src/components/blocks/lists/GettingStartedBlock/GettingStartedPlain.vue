<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { enCommon, enNavigationOnboardingChecklist } from '@orvain/utils';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import Text from '../../../Text/Text.vue';
import CardHeader from '../ListParts/CardHeader.vue';
import ListRow from '../../../ListRow/ListRow.vue';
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
        <CardHeader :class="styles.header" :title="title" :description="description">
          <template v-if="progress === 'count'" #end>
            <Text as="span" :size="14" weight="semiBold" tone="secondary" numeric>
              <span aria-hidden="true">{{ `${n}/${total}` }}</span>
              <VisuallyHidden>{{ label }}</VisuallyHidden>
            </Text>
          </template>
        </CardHeader>
        <ProgressBar v-if="progress === 'bar'" track="soft" size="md" :value="total ? (n / total) * 100 : 0" :label="label" :show-value="true" intent="brand" />
        <ul :class="styles.list">
          <li v-for="task in tasks" :key="task.id" :class="clsx(styles.item, done.has(task.id) && styles.itemDone)">
            <ListRow as="div" :description="task.description ?? task.meta" :meta="task.description ? task.meta : undefined">
              <template #leading>
                <Checkbox :id="`${uid}-${task.id}`" :size="18" shape="round" brand :checked="done.has(task.id)" @update:checked="(next: boolean) => toggle(task.id, next)" />
              </template>
              <template #title><label :for="`${uid}-${task.id}`" :class="styles.title">{{ task.title }}</label></template>
              <template v-if="$slots[`meta-${task.id}`]" #meta><slot :name="`meta-${task.id}`" /></template>
              <template v-if="$slots[`trailing-${task.id}`]" #trailing><slot :name="`trailing-${task.id}`" /></template>
            </ListRow>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
