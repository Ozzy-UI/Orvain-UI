<script setup lang="ts">
import { ref, useId } from 'vue';
import { clsx } from 'clsx';
import Avatar from '../Avatar/Avatar.vue';
import FlatTertiaryButton from '../FlatTertiaryButton/FlatTertiaryButton.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconClose, iconKbdChevronDown, iconMenu } from '@orvain/icons';
import SkeuomorphicButton from '../SkeuomorphicButton/SkeuomorphicButton.vue';
import NavbarMega from './NavbarMega.vue';
import type { NavbarMegaMenu } from './NavbarMega.vue';
import NavbarMenu from './NavbarMenu.vue';
import type { NavbarMenuItem } from './NavbarMenu.vue';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🌟 Style": v1 = Marketing navbar (logo, centred menus, actions),
 *  v2 = Compact navbar (boxed 800px card; the logo shows once it collapses). */
export type NavbarVariant = 'v1' | 'v2';

export type { NavbarMenuItem };
export type {
  NavbarMegaMenu,
  NavbarMegaColumn,
  NavbarMegaLink,
  NavbarMegaTone,
  NavbarMegaFooter,
  NavbarMegaFooterLink,
  NavbarMegaFooterAction,
} from './NavbarMega.vue';

/** A top-level entry. With `menu` it becomes a menu button (▾), with `mega` a
 *  disclosure button opening a mega-menu panel; otherwise a link. */
export interface NavbarItem {
  label: string;
  href?: string;
  /** Marks the current page (`aria-current="page"`). */
  current?: boolean;
  /** Low priority: hidden from the bar when it narrows (v1 below 860px,
   *  v2 below 760px), as the site drops "Home" / "Talk to sales". */
  secondary?: boolean;
  /** Simple single-column menu (APG menu button). */
  menu?: NavbarMenuItem[];
  /** Mega-menu panel (APG disclosure navigation). Wins over `menu`. */
  mega?: NavbarMegaMenu;
}

/** A right-side action (Figma "Main Actions States [1.0]"). */
export interface NavbarAction {
  label: string;
  /** primary = brand Skeuomorphic ("Sign up"), secondary = neutral Skeuomorphic
   *  ("Log in" v2), tertiary = Flat Tertiary ("Log in" v1, hidden below 860px). */
  variant: 'primary' | 'secondary' | 'tertiary';
  href?: string;
  onClick?: () => void;
}

/** Figma "State=Signed in": avatar + label + chevron, opening an account menu. */
export interface NavbarAccount {
  label: string;
  avatarSrc?: string;
  menu: NavbarMenuItem[];
}

export interface NavbarProps {
  variant?: NavbarVariant;
  /** Wordmark next to the default logo mark (the `logo` slot replaces both). v1 always; v2 once the bar collapses. */
  brandName?: string;
  /** Logo mark image (rounded square) shown before `brandName`. No mark when unset. */
  logoSrc?: string;
  /** Makes the default logo a home link, named "`brandName` home". */
  logoHref?: string;
  items?: NavbarItem[];
  /** Right-side actions (signed out). Ignored when `account` is set. */
  actions?: NavbarAction[];
  /** Signed-in account button; replaces `actions`. */
  account?: NavbarAccount;
}

withDefaults(defineProps<NavbarProps>(), {
  variant: 'v1',
  logoSrc: undefined,
  logoHref: undefined,
  items: () => [],
  actions: () => [],
});
const { ariaLabel } = useAriaLabel(() => 'Main');

defineSlots<{
  /** Replaces the default logo (mark + `brandName`). */
  logo?(): unknown;
}>();

const ACCOUNT_KEY = '__account';
const SHEET_ACCOUNT_KEY = '__sheet-account';
const uid = useId();
const openKey = ref<string | null>(null);
const setOpen = (key: string, open: boolean) => {
  if (open) openKey.value = key;
  else if (openKey.value === key) openKey.value = null;
};

/* Collapsed bar: the menus and actions move into a sheet under it
   (APG disclosure: the menu button controls the sheet). */
const sheetOpen = ref(false);
const sheetGroup = ref<string | null>(null);
const sheetId = `${uid}-sheet`;
const navRef = ref<HTMLElement | null>(null);
const sheetRef = ref<HTMLDivElement | null>(null);
// The sheet hangs under the bar, as wide as it, in the top layer.
useFloating({
  open: () => sheetOpen.value,
  anchor: () => navRef.value,
  floating: () => sheetRef.value,
  options: () => ({ flip: false }),
  measure: (sheet) => ({ offset: cssPx(sheet, '--orvain-navbar-sheet-offset', 8) }),
});

/** A px custom property read from an element's computed style. */
function cssPx(el: Element, name: string, fallback: number): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isNaN(v) ? fallback : v;
}
const toggleRef = ref<HTMLElement | null>(null);
function closeSheet(refocus = false) {
  sheetOpen.value = false;
  sheetGroup.value = null;
  if (refocus) toggleRef.value?.querySelector<HTMLElement>('button')?.focus();
}
function select(onSelect?: () => void) {
  onSelect?.();
  closeSheet();
}
useDismiss({
  open: sheetOpen,
  ignore: [navRef],
  onDismiss: (reason) => closeSheet(reason === 'escape'),
});

/** A menu / mega item's links, flattened for the sheet. */
function groupLinks(item: NavbarItem): { label: string; href?: string; onSelect?: () => void }[] {
  if (item.mega) return item.mega.columns.flatMap((c) => c.links);
  return item.menu ?? [];
}
</script>

<template>
  <nav ref="navRef" :aria-label="ariaLabel" :class="clsx(styles.root, styles[variant])">
    <div :class="styles.bar">
      <div :class="styles.logo">
        <slot name="logo">
          <a v-if="logoHref !== undefined" :class="clsx(styles.brand, styles.brandLink)" :href="logoHref" :aria-label="brandName ? `${brandName} home` : 'Home'">
            <img v-if="logoSrc" :class="styles.mark" :src="logoSrc" alt="" />
            <span :class="styles.wordmark">{{ brandName }}</span>
          </a>
          <span v-else :class="styles.brand">
            <img v-if="logoSrc" :class="styles.mark" :src="logoSrc" alt="" />
            <span :class="styles.wordmark">{{ brandName }}</span>
          </span>
        </slot>
      </div>

      <ul :class="styles.items">
        <template v-for="item in items" :key="item.label">
          <NavbarMega
            v-if="item.mega"
            :class="clsx(styles.item, item.secondary && styles.secondary)"
            :label="item.label"
            :mega="item.mega"
            :open="openKey === item.label"
            :instant="openKey !== null && openKey !== item.label"
            @update:open="setOpen(item.label, $event)"
          />
          <NavbarMenu
            v-else-if="item.menu"
            :class="clsx(styles.item, item.secondary && styles.secondary)"
            :items="item.menu"
            :open="openKey === item.label"
            @update:open="setOpen(item.label, $event)"
          >
            <template #trigger="p">
              <FlatTertiaryButton v-bind="p" size="sm" :label="item.label" :left-icon="false" :class="styles.itemBtn">
                <template #swapRightIcon>
                  <!-- Figma Icons/arrow-down = registry `kbd-chevron-down`; Button/Icon/Icon Weight 1 -->
                  <IconBase :icon="iconKbdChevronDown" :size="16" :stroke-width="1" :class="styles.chevron" />
                </template>
              </FlatTertiaryButton>
            </template>
          </NavbarMenu>
          <li v-else :class="clsx(styles.item, item.secondary && styles.secondary)">
            <FlatTertiaryButton
              as="a"
              :href="item.href"
              size="sm"
              :label="item.label"
              :left-icon="false"
              :right-icon="false"
              :aria-current="item.current ? 'page' : undefined"
              :class="styles.itemBtn"
            />
          </li>
        </template>
      </ul>

      <div :class="styles.actions">
        <NavbarMenu
          v-if="account"
          as="div"
          :class="styles.account"
          align="end"
          :items="account.menu"
          :open="openKey === ACCOUNT_KEY"
          @update:open="setOpen(ACCOUNT_KEY, $event)"
        >
          <template #trigger="p">
            <SkeuomorphicButton v-bind="p" variant="secondary" intent="neutral" :left-icon="false" :class="clsx(styles.skeuo, styles.accountBtn)">
              <span :class="styles.accountLabel">
                <Avatar :variant="account.avatarSrc ? 'memoji' : 'icon'" :src="account.avatarSrc" :size="24" />
                {{ account.label }}
              </span>
              <template #swapRightIcon>
                <!-- 28px slot, Button/Icon/Icon Weight 1.5 → 1.5 × 16/28 in the 16-unit box -->
                <IconBase :icon="iconKbdChevronDown" :size="28" :stroke-width="0.857" :class="styles.chevron" />
              </template>
            </SkeuomorphicButton>
          </template>
        </NavbarMenu>
        <template v-if="!account">
          <template v-for="a in actions" :key="a.label">
            <FlatTertiaryButton
              v-if="a.variant === 'tertiary'"
              :as="a.href ? 'a' : 'button'"
              :href="a.href"
              size="lg"
              :label="a.label"
              :left-icon="false"
              :right-icon="false"
              :class="styles.tertiary"
              @click="a.onClick?.()"
            />
            <SkeuomorphicButton
              v-else
              :as="a.href ? 'a' : 'button'"
              :href="a.href"
              :variant="a.variant"
              :intent="a.variant === 'primary' ? 'brand' : 'neutral'"
              :label="a.label"
              :left-icon="false"
              :right-icon="false"
              :class="styles.skeuo"
              @click="a.onClick?.()"
            />
          </template>
        </template>
      </div>

      <!-- Shown once the bar collapses (container query). -->
      <div ref="toggleRef" :class="styles.menuToggle">
        <FlatTertiaryButton
          only-icon
          :aria-label="sheetOpen ? 'Close menu' : 'Open menu'"
          size="sm"
          :aria-expanded="sheetOpen"
          :aria-controls="sheetId"
          @click="sheetOpen ? closeSheet() : (sheetOpen = true)"
        >
          <template #swapLeftIcon>
            <!-- ≡ and × stacked; CSS morphs one into the other on aria-expanded. -->
            <span :class="styles.toggleGlyphs">
              <IconBase :icon="iconMenu" :size="20" :class="styles.toggleGlyph" />
              <IconBase :icon="iconClose" :size="20" :class="styles.toggleGlyph" />
            </span>
          </template>
        </FlatTertiaryButton>
      </div>
    </div>

    <div :id="sheetId" ref="sheetRef" :class="[floatingClass, styles.sheet]" :hidden="!sheetOpen">
      <ul :class="styles.sheetList">
        <li v-for="item in items" :key="item.label">
          <template v-if="item.mega || item.menu">
            <FlatTertiaryButton
              size="sm"
              :label="item.label"
              :left-icon="false"
              :aria-expanded="sheetGroup === item.label"
              :aria-controls="`${uid}-sheet-${item.label}`"
              :class="styles.sheetRow"
              @click="sheetGroup = sheetGroup === item.label ? null : item.label"
            >
              <template #swapRightIcon>
                <IconBase :icon="iconKbdChevronDown" :size="16" :stroke-width="1" :class="styles.chevron" />
              </template>
            </FlatTertiaryButton>
            <ul
              :id="`${uid}-sheet-${item.label}`"
              :class="clsx(styles.sheetList, styles.sheetSub)"
              :aria-label="item.label"
              :hidden="sheetGroup !== item.label"
            >
              <li v-for="(l, li) in groupLinks(item)" :key="li">
                <FlatTertiaryButton
                  :as="l.href !== undefined || !l.onSelect ? 'a' : 'button'"
                  :href="l.href"
                  size="sm"
                  :label="l.label"
                  :left-icon="false"
                  :right-icon="false"
                  :class="styles.sheetRow"
                  @click="select(l.onSelect)"
                />
              </li>
            </ul>
          </template>
          <FlatTertiaryButton
            v-else
            as="a"
            :href="item.href"
            size="sm"
            :label="item.label"
            :left-icon="false"
            :right-icon="false"
            :aria-current="item.current ? 'page' : undefined"
            :class="styles.sheetRow"
            @click="closeSheet()"
          />
        </li>
      </ul>
      <div v-if="account || actions.length > 0" :class="styles.sheetActions">
        <NavbarMenu
          v-if="account"
          as="div"
          :class="styles.account"
          align="end"
          :items="account.menu"
          :open="openKey === SHEET_ACCOUNT_KEY"
          @update:open="setOpen(SHEET_ACCOUNT_KEY, $event)"
        >
          <template #trigger="p">
            <SkeuomorphicButton v-bind="p" variant="secondary" intent="neutral" :left-icon="false" :class="clsx(styles.skeuo, styles.accountBtn)">
              <span :class="styles.accountLabel">
                <Avatar :variant="account.avatarSrc ? 'memoji' : 'icon'" :src="account.avatarSrc" :size="24" />
                {{ account.label }}
              </span>
              <template #swapRightIcon>
                <IconBase :icon="iconKbdChevronDown" :size="28" :stroke-width="0.857" :class="styles.chevron" />
              </template>
            </SkeuomorphicButton>
          </template>
        </NavbarMenu>
        <template v-for="a in account ? [] : actions" :key="a.label">
          <FlatTertiaryButton
            v-if="a.variant === 'tertiary'"
            :as="a.href ? 'a' : 'button'"
            :href="a.href"
            size="lg"
            :label="a.label"
            :left-icon="false"
            :right-icon="false"
            :class="styles.tertiary"
            @click="select(a.onClick)"
          />
          <SkeuomorphicButton
            v-else
            :as="a.href ? 'a' : 'button'"
            :href="a.href"
            :variant="a.variant"
            :intent="a.variant === 'primary' ? 'brand' : 'neutral'"
            :label="a.label"
            :left-icon="false"
            :right-icon="false"
            :class="styles.skeuo"
            @click="select(a.onClick)"
          />
        </template>
      </div>
    </div>
  </nav>
</template>
