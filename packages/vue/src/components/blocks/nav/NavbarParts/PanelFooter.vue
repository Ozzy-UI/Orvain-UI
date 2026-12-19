<script setup lang="ts">
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Ic from './Ic.vue';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import MegaMenuFooterBar from '../../../MegaMenuPanel/MegaMenuFooterBar.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The panel footer: the compact MegaMenuFooterBar strip with the quiet links. */
const env = useNavbarEnv();
</script>

<template>
  <MegaMenuFooterBar size="sm" :class="styles.pfoot2">
    <FlatButton pill variant="quiet" size="2xs" :right-icon="false" data-pl :data-go="env.content.panels.footer.changelog">
      {{ env.content.panels.footer.changelog }}
      <template #swapLeftIcon><Ic n="clock" :size="14" /></template>
    </FlatButton>
    <FlatButton pill variant="quiet" size="2xs" :left-icon="false" :right-icon="false" data-pl :data-go="env.content.panels.footer.status">
      {{ env.content.panels.footer.status }}
    </FlatButton>
    <span :class="styles.sp" />
    <FlatButton variant="quiet" size="2xs" :right-icon="false" data-pl :data-go="env.content.panels.footer.docs">
      {{ env.content.panels.footer.docs }}
      <template #swapLeftIcon><Ic n="book" :size="14" /></template>
      <template #trailing>
        <span :class="styles.kseq" aria-hidden="true">
          <KbdKey size="2xs" :class="styles.kbd">⌘</KbdKey>
          <KbdKey size="2xs" :class="styles.kbd">K</KbdKey>
        </span>
      </template>
    </FlatButton>
  </MegaMenuFooterBar>
</template>
