<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import {
  Avatar,
  Badge,
  CheckboxWithLabel,
  FlatButton,
  Input,
  SegmentedControl,
  Switch,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  TextArea,
  useToast,
} from '@orvain/vue';

const members = [
  { name: 'Maya Okafor', email: 'maya@example.com', role: 'Owner', intent: 'brand' },
  { name: 'Jonas Lindqvist', email: 'jonas@example.com', role: 'Editor', intent: 'neutral' },
  { name: 'Priya Raman', email: 'priya@example.com', role: 'Viewer', intent: 'neutral' },
] as const;

const { toast } = useToast();
const theme = ref('light');
const name = ref('Northwind Dashboard');
const description = ref('Weekly reporting for the product team.');
const visibility = ref('private');
const notify = ref(true);
const archive = ref(false);

// Orvain themes are switched with a data-theme attribute on <html>.
watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
});

function save() {
  toast({ title: 'Settings saved', description: `${name.value} is up to date.`, intent: 'success' });
}
</script>

<template>
  <main class="page">
    <header class="top">
      <div>
        <h1>Project settings</h1>
        <p class="lead">Manage how this project looks and who can see it.</p>
      </div>
      <div class="theme">
        <SegmentedControl
          v-model="theme"
          size="sm"
          aria-label="Theme"
          :items="[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]"
        />
      </div>
    </header>

    <form class="card" @submit.prevent="save">
      <Input v-model="name" label="Project name" :optional="false" />
      <TextArea v-model="description" label="Description" variant="v1" hide-counter :optional="false" />
      <SegmentedControl
        v-model="visibility"
        label="Visibility"
        :items="[
          { value: 'private', label: 'Private' },
          { value: 'team', label: 'Team' },
          { value: 'public', label: 'Public' },
        ]"
      />
      <Switch
        label-layout="beside"
        v-model:checked="notify"
        label="Email me about activity"
        description="A short summary when something changes."
      />
      <CheckboxWithLabel
        v-model:checked="archive"
        label="Archive this project"
        description="Hidden from the sidebar, still readable."
      />
      <div class="actions">
        <FlatButton type="submit" label="Save" size="md" :left-icon="false" :right-icon="false" />
      </div>
    </form>

    <section>
      <h2>Members</h2>
      <Table mobile-layout="cards">
        <TableRow header>
          <TableHeaderCell label="Member" :show-checkbox="false" :sorting="false" />
          <TableHeaderCell label="Role" :show-checkbox="false" :sorting="false" />
        </TableRow>
        <TableRow v-for="m in members" :key="m.email">
          <TableCell column-label="Member" :title="m.name" :description="m.email">
            <template #leading><Avatar variant="text" :size="40" :name="m.name" /></template>
          </TableCell>
          <TableCell column-label="Role">
            <template #bodyText>
              <Badge :label="m.role" :intent="m.intent" appearance="tint" size="sm" />
            </template>
          </TableCell>
        </TableRow>
      </Table>
    </section>

    <footer class="footer">
      Built with the free Orvain UI components ·
      <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·
      <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
    </footer>
  </main>
</template>
