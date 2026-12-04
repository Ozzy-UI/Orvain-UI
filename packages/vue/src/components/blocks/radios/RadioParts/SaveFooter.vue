<script setup lang="ts">
import { enDataRadios } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import InkButton from './InkButton.vue';
import { useConfirm } from './useRadioGroup';
import { rs } from './styles';

/** Footer of a setting that compares against a saved baseline: a lead line, Cancel and an ink Save that wakes after a change. */
const props = defineProps<{ dirty: boolean; saveLabel?: string | undefined; cancelLabel?: string | undefined; savedLabel?: string | undefined }>();
const emit = defineEmits<{ save: []; cancel: [] }>();
defineSlots<{ default?(): unknown }>();
const t = useMessages(enDataRadios);
const confirm = useConfirm();
function save() {
  emit('save');
  confirm.run();
}
</script>

<template>
  <div :class="rs.ft">
    <div :class="rs.ftL"><slot /></div>
    <div :class="rs.ftA">
      <FlatButton variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" @click="emit('cancel')">{{ props.cancelLabel ?? t('data.radios.cancel') }}</FlatButton>
      <InkButton :label="props.saveLabel ?? t('data.radios.save')" :done-label="props.savedLabel ?? t('data.radios.saved')" :done="confirm.done.value" :disabled="!dirty" @press="save" />
    </div>
  </div>
</template>
