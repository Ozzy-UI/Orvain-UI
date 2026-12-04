<script setup lang="ts">
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { computed, nextTick, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import HorizontalTabItem from '../../../HorizontalTabItem/HorizontalTabItem.vue';
import AccountChip from './AccountChip.vue';
import AccountMenu from './AccountMenu.vue';
import Brand from './Brand.vue';
import Hamburger from './Hamburger.vue';
import NavPanel from './NavPanel.vue';
import NavSheet, { type SheetEntry } from './NavSheet.vue';
import PageGhost from './PageGhost.vue';
import Signup from './Signup.vue';
import { useNavbarEnv } from './context';
import { useDisclosureNav, useFit, useGlide } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

export type MarketingLook = 'refined' | 'glide' | 'ink';

/**
 * The marketing bar in its three looks: Refined (white bar, the shared panels), Glide
 * (the same bar; the morphing panel is the shared system) and Ink (a dark capsule
 * whose Sign up grows into the email field and then into you).
 */
const props = withDefaults(defineProps<{ look: MarketingLook; defaultSignedIn?: boolean | undefined }>(), { defaultSignedIn: false });
const emit = defineEmits<{
  /** A link, menu row or result was chosen (its label). */
  navigate: [label: string];
  signedInChange: [signedIn: boolean];
}>();

const env = useNavbarEnv();
const ink = computed(() => props.look === 'ink');
const mk = computed(() => env.content.marketing);
const user = computed(() => env.content.user);
const bar = ref<HTMLElement | null>(null);
const nav = ref<HTMLElement | null>(null);
const gl = ref<HTMLElement | null>(null);
const panelC = ref<InstanceType<typeof NavPanel> | null>(null);
const chipC = ref<InstanceType<typeof AccountChip> | null>(null);
const sheetChipC = ref<InstanceType<typeof AccountChip> | null>(null);
const signupC = ref<InstanceType<typeof Signup> | null>(null);
const signupBtn = ref<{ $el: HTMLElement } | null>(null);
const burgerC = ref<InstanceType<typeof Hamburger> | null>(null);
const panel = computed(() => panelC.value?.panel ?? null);
const chip = computed(() => chipC.value?.button ?? null);
const sheetChip = computed(() => sheetChipC.value?.button ?? null);
const burger = computed(() => burgerC.value?.button ?? null);
const sheetId = useId();
const signed = ref(props.defaultSignedIn);
const fresh = ref(false);
const current = ref(mk.value.home);
const acctOpen = ref<'bar' | 'sheet' | null>(null);
const acctFocus = ref<'first' | 'last'>('first');
const sheetOpen = ref(false);
let after: 'chip' | 'signup' | 'burger' | null = null;
const rootRef = computed(() => env.root);

const go = (label: string) => {
  env.say(env.t('data.navbar.opening', { target: label }));
  emit('navigate', label);
};
const change = (v: boolean) => {
  signed.value = v;
  emit('signedInChange', v);
};

const { open, ctl } = useDisclosureNav({
  root: rootRef,
  nav,
  bar,
  panel,
  onLink: (l) => {
    current.value = l.dataset.label ?? '';
    go(l.dataset.label ?? '');
  },
});
const glide = useGlide(nav, gl, '[aria-expanded="true"]');
watch(open, () => glide.value?.rest(), { flush: 'post' });
const { refit } = useFit(rootRef, bar, ['', 'n1', 'w2', 'n2'], (s) => {
  env.setFit(s);
  ctl.value?.close(false);
  if (s.level !== 'n2') sheetOpen.value = false;
});

// After the bar changes between signed out and in, focus lands where the person acted.
watch(
  signed,
  async () => {
    await nextTick();
    refit();
    const f = after;
    after = null;
    if (f === 'chip') chip.value?.focus();
    else if (f === 'signup') (signupC.value?.go ?? signupBtn.value?.$el)?.focus();
    else if (f === 'burger') burger.value?.focus();
  },
  { flush: 'post' },
);

const signIn = (focus: 'chip' | 'burger' | null = 'chip') => {
  after = focus;
  change(true);
  env.say(env.t('data.navbar.signedInAs', { name: user.value.name }));
};
const signOut = () => {
  after = 'signup';
  change(false);
  fresh.value = false;
  env.say(env.t('data.navbar.signedOut'));
};
const created = () => {
  fresh.value = true;
  after = 'chip';
  change(true);
  env.say(env.t('data.navbar.accountCreated', { name: user.value.name }));
};
const entries = computed<SheetEntry[]>(() => [
  { type: 'link', label: mk.value.home },
  { type: 'section', key: 'products', label: mk.value.products, open: true },
  { type: 'section', key: 'resources', label: mk.value.resources },
  { type: 'section', key: 'pricing', label: mk.value.pricing },
]);
const openAcct = (where: 'bar' | 'sheet', last: boolean) => {
  acctFocus.value = last ? 'last' : 'first';
  acctOpen.value = where;
};
const triggers = computed(() => [
  { key: 'products', label: mk.value.products },
  { key: 'resources', label: mk.value.resources },
  { key: 'pricing', label: mk.value.pricing },
]);
</script>

<template>
  <nav ref="bar" data-bar :class="clsx(styles.bar, ink && styles.cap, ink && styles.ink)" :aria-label="env.t('data.navbar.primary')">
    <Brand :label="env.t('data.navbar.homeOf', { name: env.content.brand.name })" @home="go(mk.home)" />
    <span :class="clsx(styles.sp, styles.hideN)" />
    <div ref="nav" :class="clsx(styles.nav, styles.hideN)">
      <span ref="gl" :class="styles.gl" aria-hidden="true" />
      <a href="#home" :class="clsx(styles.nl, styles.bf)" data-top data-gi :data-label="mk.home" :aria-current="current === mk.home ? 'page' : undefined" @click.prevent>{{ mk.home }}</a>
      <HorizontalTabItem v-for="tr in triggers" :key="tr.key" look="pill" menu :left-icon="false" :open="open?.key === tr.key" :class="clsx(styles.nlTab, styles.bf)" data-top data-gi :data-menu="tr.key">{{ tr.label }}</HorizontalTabItem>
    </div>
    <span :class="styles.sp" />
    <div :class="clsx(styles.acts, !ink && styles.hideN)">
      <AccountChip
        v-if="signed"
        ref="chipC"
        :ink="ink"
        :person="user"
        :expanded="acctOpen === 'bar'"
        :label="env.t('data.navbar.accountOf', { name: user.name })"
        :fresh="ink && fresh"
        @click="acctOpen = acctOpen === 'bar' ? null : 'bar'"
        @open-menu="openAcct('bar', $event)"
      />
      <template v-else-if="ink">
        <FlatButton variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.ghost, styles.nf, styles.hideN1, styles.lgIn)" @click="signIn()">{{ mk.login }}</FlatButton>
        <Signup ref="signupC" @done="created" />
      </template>
      <template v-else>
        <FlatButton variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.ghost, styles.nf, styles.hideN1)" @click="signIn()">{{ mk.login }}</FlatButton>
        <FlatButton ref="signupBtn" variant="primary" intent="ink" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.nf)" @click="signIn()">{{ mk.signup }}</FlatButton>
      </template>
    </div>
    <Hamburger ref="burgerC" :expanded="sheetOpen" :controls="sheetOpen ? sheetId : undefined" :label="sheetOpen ? env.t('data.navbar.closeMenu') : env.t('data.navbar.openMenu')" @click="sheetOpen = !sheetOpen" />
  </nav>
  <NavPanel
    ref="panelC"
    :open="open"
    :bar="bar"
    @go="
      (label) => {
        go(label);
        ctl?.close(true);
      }
    "
  />
  <AccountMenu
    :open="acctOpen !== null"
    :trigger="acctOpen === 'sheet' ? sheetChip : chip"
    :person="user"
    :focus="acctFocus"
    @close="
      (restore) => {
        const from = acctOpen;
        acctOpen = null;
        if (restore) (from === 'sheet' ? sheetChip : chip)?.focus();
      }
    "
    @sign-out="
      () => {
        sheetOpen = false;
        signOut();
      }
    "
  />
  <NavSheet
    :open="sheetOpen && env.fit.level === 'n2'"
    :sheet-id="sheetId"
    :entries="entries"
    @close="
      (restore) => {
        sheetOpen = false;
        if (restore) burger?.focus();
      }
    "
    @go="go"
    @click="
      (e) => {
        if ((e.target as Element).closest('[data-in]')) {
          sheetOpen = false;
          signIn(ink ? 'chip' : 'burger');
        }
      }
    "
  >
    <template v-if="signed ? !ink : true" #cta>
      <AccountChip
        v-if="signed"
        ref="sheetChipC"
        show-name
        block
        :sub="user.email"
        :person="user"
        :expanded="acctOpen === 'sheet'"
        :label="env.t('data.navbar.accountOf', { name: user.name })"
        @click="acctOpen = acctOpen === 'sheet' ? null : 'sheet'"
        @open-menu="openAcct('sheet', $event)"
      />
      <template v-else>
        <FlatButton variant="secondary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.sec, styles.nf)" data-in>{{ mk.login }}</FlatButton>
        <FlatButton v-if="!ink" variant="primary" intent="ink" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.nf)" data-in>{{ mk.signup }}</FlatButton>
      </template>
    </template>
  </NavSheet>
  <PageGhost double />
</template>
