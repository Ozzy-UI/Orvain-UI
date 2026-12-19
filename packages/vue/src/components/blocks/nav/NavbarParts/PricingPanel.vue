<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { planPrice, type NavbarPlan } from '@orvain/utils';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import Ic from './Ic.vue';
import Badge from '../../../Badge/Badge.vue';
import Card from '../../../Card/Card.vue';
import Text from '../../../Text/Text.vue';
import RollText from '../../../RollText/RollText.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const env = useNavbarEnv();
const p = computed(() => env.content.panels.pricing);
const yearly = ref(false);
const note = (plan: NavbarPlan) => (plan.monthly === 0 ? p.value.freeNote : `${plan.perSeat ? p.value.seatMonth : p.value.month}${yearly.value ? p.value.yearlyNote : ''}`);
const choose = (y: boolean) => {
  if (y === yearly.value) return;
  yearly.value = y;
  env.say(env.t('data.navbar.showingPeriod', { period: y ? p.value.yearly : p.value.monthly }));
};
</script>

<template>
  <div :class="styles.prp">
    <div :class="styles.prpH">
      <Text as="p" :size="14" weight="semiBold" tone="muted">{{ p.label }}</Text>
      <SegmentedControl
        size="36"
        pill
        fit="content"
        :full-width="false"
        :aria-label="env.t('data.navbar.billingPeriod')"
        :items="[{ value: 'm', label: p.monthly }, { value: 'y', label: p.yearly, tag: p.save }]"
        :model-value="yearly ? 'y' : 'm'"
        @value-change="(v: string) => choose(v === 'y')"
      />
    </div>
    <div :class="styles.tiles">
      <Card v-for="plan in p.plans" :key="plan.title" as="button" type="button" variant="soft" radius="xl" padding="none" interactive :class="clsx(styles.tile, plan.current && styles.cur)" data-pl :data-go="plan.title">
        <Text as="span" :size="14" weight="semiBold" :leading="20" tone="inherit" :class="styles.tt2">
          {{ plan.title }}
          <Badge v-if="plan.current" appearance="soft" intent="neutral" size="2xs" pill>{{ p.current }}</Badge>
        </Text>
        <span :class="styles.pr"><RollText look="chars" :direction="yearly ? 'down' : 'up'" :value="planPrice(plan, yearly)" :class="styles.roll" /></span>
        <Text as="small" :size="12" weight="medium" :leading="16" tone="mutedOnFill">{{ note(plan) }}</Text>
        <span :class="styles.ft">
          <Text v-for="f in plan.features" :key="f" as="span" :size="12" weight="medium" :leading="1.4" tone="secondary"><Ic n="check" :size="14" />{{ f }}</Text>
        </span>
      </Card>
    </div>
    <div :class="styles.prpF">
      <FlatButton pill variant="quiet" size="2xs" icon-motion="nudge" :left-icon="false" data-pl :data-go="p.compare">{{ p.compare }}<template #swapRightIcon><Ic n="arrowR" :size="14" /></template></FlatButton>
    </div>
  </div>
</template>
