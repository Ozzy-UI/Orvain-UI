<script setup lang="ts">
import type { NavbarPerson } from '@orvain/utils';
import Avatar from '../../../Avatar/Avatar.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import { computed } from 'vue';
import GlideBox from './GlideBox.vue';
import Ic from './Ic.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import { glideHostClass } from '../../../../internal/useGlideHighlight';
import NavPopover from './NavPopover.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import Divider from '../../../Divider/Divider.vue';

const MENU_ITEMS = [
  { act: 'profile', icon: 'user', key: 'data.navbar.profile', keys: ['⇧', '⌘', 'P'] },
  { act: 'settings', icon: 'settings', key: 'data.navbar.settings', keys: ['⌘', ','] },
  { act: 'keys', icon: 'keyboard', key: 'data.navbar.shortcuts', keys: ['?'] },
  { act: 'help', icon: 'help', key: 'data.navbar.help', keys: undefined },
] as const;

/** The account chip's menu. `signOut` runs for Sign out; every other item announces that it opens in the app. */
const props = defineProps<{ open: boolean; trigger: HTMLElement | null; person: NavbarPerson; showRole?: boolean | undefined; focus?: 'first' | 'last' | undefined }>();
const emit = defineEmits<{ close: [restoreFocus: boolean]; signOut: [] }>();
const env = useNavbarEnv();
const url = computed(() => env.src(props.person.image));

const onPick = (it: HTMLElement) => {
  const act = it.dataset.act;
  emit('close', true);
  if (act === 'signout') emit('signOut');
  else env.say(env.t('data.navbar.opensInApp', { name: it.dataset.name ?? '' }));
};
</script>

<template>
  <NavPopover :open="props.open" :trigger="props.trigger" kind="menu" :label="env.t('data.navbar.account')" :width="288" :focus="props.focus ?? 'first'" @close="emit('close', $event)" @pick="onPick">
    <ListRow as="div" size="lg" :class="styles.acctHead" :title="person.name">
      <template #leading>
        <Avatar v-if="url" :size="40" variant="imageWithBg" :name="person.name" :src="url" alt="" />
        <Avatar v-else :size="40" variant="text" :name="person.name" />
      </template>
      <template #description>
        {{ person.email }}
        <template v-if="showRole && person.role"><br />{{ person.role }}</template>
      </template>
    </ListRow>
    <Divider :class="styles.sep" />
    <GlideBox :class="[styles.ml, styles.mlAcct, glideHostClass]" role="menu" :aria-label="env.t('data.navbar.account')">
      <DropdownMenuItem
        v-for="m in MENU_ITEMS"
        :key="m.act"
        :row-size="40"
        :label="env.t(m.key)"
        :show-sub-label="false"
        :show-checkbox="false"
        bare
        :show-shortcut="!!m.keys"
        :shortcuts="m.keys ? [...m.keys] : []"
        tabindex="-1"
        :class="styles.mi"
        data-gi=""
        :data-act="m.act"
        :data-name="env.t(m.key)"
      >
        <template #leading><Ic :n="m.icon" :class="styles.mic" /></template>
      </DropdownMenuItem>
      <Divider :class="styles.sep" :decorative="false" />
      <DropdownMenuItem
        :row-size="40"
        :label="env.t('data.navbar.signOut')"
        :show-sub-label="false"
        :show-checkbox="false"
        bare
        show-shortcut
        :shortcuts="['⇧', '⌘', 'Q']"
        tabindex="-1"
        :class="styles.mi"
        data-gi=""
        data-act="signout"
        :data-name="env.t('data.navbar.signOut')"
      >
        <template #leading><Ic n="logout" :class="styles.mic" /></template>
      </DropdownMenuItem>
    </GlideBox>
  </NavPopover>
</template>
