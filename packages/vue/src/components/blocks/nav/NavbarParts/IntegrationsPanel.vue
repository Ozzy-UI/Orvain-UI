<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Input from '../../../Input/Input.vue';
import GlideBox from './GlideBox.vue';
import Ic from './Ic.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import MediaTile from '../../../MediaTile/MediaTile.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const env = useNavbarEnv();
const g = computed(() => env.content.panels.integrations);
const query = ref('');
const q = computed(() => query.value.trim().toLowerCase());
const matches = (name: string) => !q.value || name.toLowerCase().includes(q.value);
const hits = computed(() => g.value.items.filter((x) => matches(x.name)));
const inputId = useId();
</script>

<template>
  <div :class="styles.inp">
    <Input
      :id="inputId"
      v-model="query"
      :size="40"
      appearance="filled"
      :aria-label="env.t('data.navbar.filterIntegrations')"
      type="text"
      :placeholder="g.placeholder.replace('{count}', String(g.items.length))"
      autocomplete="off"
      :spellcheck="false"
    >
      <template #leadingIcon><Ic n="search" /></template>
    </Input>
    <GlideBox :class="clsx(styles.itiles, styles.hlh)" :reset-key="q">
      <MediaTile
        v-for="x in g.items"
        :key="x.name"
        as="button"
        surface="card"
        align="center"
        size="sm"
        shared-highlight
        :class="styles.itile"
        :label="x.name"
        data-pl
        data-gi
        :data-go="x.name"
        :hidden="!matches(x.name)"
      >
        <template #media>
          <IconTile appearance="flat" intent="black" :size="36" shape="rounded" :class="clsx(styles.itSq, x.dark && styles.itSqDk)" :style="x.color ? { '--icon-tile-bg': x.color } : undefined">
            <Ic :n="x.icon" :size="18" />
          </IconTile>
        </template>
      </MediaTile>
      <p v-if="hits.length === 0" :class="styles.inone">
        {{ env.t('data.navbar.noIntegration', { query: query.trim() }) }}{{ ' ' }}
        <span :class="styles.lnkText"><FlatButton pill variant="quiet" size="2xs" bare inherit icon-motion="nudge" :left-icon="false" data-pl :data-go="g.request">{{ g.request }}<template #swapRightIcon><Ic n="arrowR" :size="14" /></template></FlatButton></span>
      </p>
    </GlideBox>
  </div>
</template>
