<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { authInitials } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import Avatar from '../../../Avatar/Avatar.vue';
import { iconCheck } from './icons';
import { styles, useShell, useT } from './shell';
import AuthHead from './AuthHead.vue';
import AuthButton from './AuthButton.vue';

/** The done state: it replaces the card's content and focus goes to its title. */
const props = defineProps<{
  title: string;
  body: string;
  /** The row naming who signed in. */
  who?: { name: string; sub: string } | undefined;
  cta?: string | undefined;
  again?: string | undefined;
}>();
const emit = defineEmits<{ again: [] }>();
const t = useT();
const { say } = useShell();
const head = ref<InstanceType<typeof AuthHead> | null>(null);
onMounted(() => {
  head.value?.focus();
  say(`${props.title}. ${props.body}`);
});
</script>

<template>
  <div :class="styles.dnv">
    <span :class="styles.big" aria-hidden="true"><IconBase :icon="iconCheck" :size="26" :stroke-width="2" /></span>
    <AuthHead ref="head" :title="props.title" center no-tile><template #sub>{{ props.body }}</template></AuthHead>
    <div v-if="props.who" :class="styles.who">
      <Avatar variant="soft" :size="28" :initials="authInitials(props.who.name)" :class="styles.av" aria-hidden="true" />
      <span :class="styles.whoTx"><b>{{ props.who.name }}</b><span>{{ props.who.sub }}</span></span>
    </div>
    <div :class="styles.acts2">
      <AuthButton @click="say(t('data.signIn.wouldOpenWorkspace'))">{{ props.cta ?? t('data.signIn.continue') }}</AuthButton>
      <AuthButton secondary @click="emit('again')">{{ props.again ?? t('data.signIn.startOver') }}</AuthButton>
    </div>
  </div>
</template>
