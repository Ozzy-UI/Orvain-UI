<script setup lang="ts">
import styles from '@orvain/styles/components/ChartFrame/ChartFrame.module.css';

/** Visually hidden table of a chart's data, referenced by `aria-describedby`. */
defineProps<{
  id?: string;
  /** Table caption (the chart summary). */
  caption: string;
  /** Column headers; the first one heads the row labels. */
  headers: string[];
  /** One row per data point: row label, then one cell per series. */
  rows: (string | number)[][];
}>();
</script>

<template>
  <table :id="id" :class="styles.srOnly">
    <caption>{{ caption }}</caption>
    <thead>
      <tr>
        <th v-for="(h, i) in headers" :key="`${h}-${i}`" scope="col">{{ h }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, r) in rows" :key="`${String(row[0])}-${r}`">
        <template v-for="(cell, c) in row" :key="c">
          <th v-if="c === 0" scope="row">{{ cell }}</th>
          <td v-else>{{ cell }}</td>
        </template>
      </tr>
    </tbody>
  </table>
</template>
