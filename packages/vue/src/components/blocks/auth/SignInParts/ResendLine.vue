<script setup lang="ts">
import { computed } from 'vue';
import { authClock, authSlots } from '@orvain/utils';
import { styles, useT } from './shell';
import Link from '../../../Link/Link.vue';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';

/** "Resend in 0:28" with rolling digits, or the link once the wait is over. */
const props = defineProps<{
  /** Seconds left; 0 when the wait is over. */
  left: number;
  label?: string | undefined;
}>();
const emit = defineEmits<{ resend: [] }>();
const t = useT();
const parts = computed(() => authSlots(t('data.signIn.resendIn', { time: '{time}' })));
</script>

<template>
  <span v-if="props.left > 0" :class="styles.resend"><template v-for="(p, i) in parts" :key="i"><RollText v-if="'slot' in p" look="digits" :class="listRollClass" :value="authClock(props.left)" /><template v-else>{{ p.text }}</template></template></span>
  <Link v-else :size="12" :class="styles.lnk" @click="emit('resend')">{{ props.label ?? t('data.signIn.resendCode') }}</Link>
</template>
