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
    <span :class="styles.flText">
      <FlatButton pill variant="quiet" size="2xs" bare inherit :right-icon="false" data-pl :data-go="env.content.panels.footer.changelog">
        {{ env.content.panels.footer.changelog }}
        <template #swapLeftIcon><Ic n="clock" :size="14" /></template>
      </FlatButton>
    </span>
    <span :class="styles.flText">
      <FlatButton pill variant="quiet" size="2xs" bare inherit :right-icon="false" data-pl :data-go="env.content.panels.footer.status">
        {{ env.content.panels.footer.status }}
        <template #swapLeftIcon><i :class="styles.sdot" aria-hidden="true" /></template>
      </FlatButton>
    </span>
    <span :class="styles.sp" />
    <span :class="styles.flText">
      <FlatButton pill variant="quiet" size="2xs" bare inherit :right-icon="false" data-pl :data-go="env.content.panels.footer.docs">
        {{ env.content.panels.footer.docs }}
        <template #swapLeftIcon><Ic n="book" :size="14" /></template>
        <template #trailing>
          <span :class="styles.kseq" aria-hidden="true">
            <KbdKey size="2xs" :class="styles.kbd">⌘</KbdKey>
            <KbdKey size="2xs" :class="styles.kbd">K</KbdKey>
          </span>
        </template>
      </FlatButton>
    </span>
  </MegaMenuFooterBar>
</template>
