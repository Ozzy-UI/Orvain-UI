<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import Avatar from '../../../Avatar/Avatar.vue';
import IdentityTrigger from '../../../IdentityTrigger/IdentityTrigger.vue';
import { useNavbarEnv } from './context';
import Ic from './Ic.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The account chip: avatar, first name, chevron. An Identity Trigger in its pill look. */
const props = defineProps<{
  person: { name: string; first?: string | undefined; image?: string | undefined };
  expanded: boolean;
  label: string;
  flat?: boolean | undefined;
  /** The chip sits on the ink bar. */
  ink?: boolean | undefined;
  /** Just signed up: the check fades over the avatar. */
  fresh?: boolean | undefined;
  /** A second line under the name (role, email). */
  sub?: string | undefined;
  /** Keep the name at every width (the app bar's chip). */
  showName?: boolean | undefined;
  /** Fill the line (the sheet's chip). */
  block?: boolean | undefined;
}>();
const emit = defineEmits<{
  click: [];
  /** Arrow Down (first item) or Arrow Up (last item) while the menu is closed. */
  openMenu: [last: boolean];
}>();
const env = useNavbarEnv();
const url = computed(() => env.src(props.person.image));
const trigger = ref<InstanceType<typeof IdentityTrigger> | null>(null);
const button = computed(() => (trigger.value?.$el as HTMLButtonElement | undefined) ?? null);
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!props.expanded) emit('openMenu', e.key === 'ArrowUp');
  }
};
defineExpose({ button });
</script>

<template>
  <IdentityTrigger
    ref="trigger"
    size="md"
    shape="pill"
    :look="flat && !ink ? 'plain' : 'filled'"
    :tone="ink ? 'inverted' : 'default'"
    :block="block"
    :class="clsx(styles.chip, !showName && styles.chipFold, fresh && styles.me)"
    :open="expanded"
    :aria-label="label"
    :name="showName || sub ? person.name : (person.first ?? person.name)"
    :description="sub"
    @click="emit('click')"
    @keydown="onKeydown"
  >
    <template #leading>
      <span :class="styles.avWrap">
        <Avatar v-if="url" :size="32" variant="imageWithBg" tone="brand" :name="person.name" :src="url" alt="" />
        <Avatar v-else :size="32" variant="text" tone="brand" :name="person.name" />
        <span v-if="fresh" :class="styles.okB"><Ic n="check" /></span>
      </span>
    </template>
  </IdentityTrigger>
</template>
