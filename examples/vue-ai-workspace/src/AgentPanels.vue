<script setup lang="ts">
import { AgentPlanLite, type AgentPlanLiteStep } from '@orvain/vue';

// The plan, one step in: the first is ticked and the second shows the tool it is using.
const planSteps: AgentPlanLiteStep[] = [
  { key: 'read', title: 'Read ticket #4821 and find the two May charges', tool: 'zendesk.tickets.show', icon: 'search', status: 'done' },
  { key: 'refund', title: 'Refund the duplicate charge in Stripe', tool: 'stripe.refunds.create', icon: 'credit-card', status: 'running' },
  { key: 'flag', title: 'Flag the account so it is not billed twice again', tool: 'flag billing.duplicate_guard', icon: 'flag' },
  { key: 'tests', title: 'Check the refund appears on the customer record', tool: 'stripe.charges.list', icon: 'check' },
  { key: 'post', title: 'Post a summary of the case to #support', tool: 'slack · #support', icon: 'hashtag' },
];

</script>

<template>
  <AgentPlanLite title="Resolve a duplicate charge" :steps="planSteps" />
</template>
