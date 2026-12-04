<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { enDataFormBlocks, type TaAttachments } from '@orvain/utils';
import { iconAlert, iconAttachment } from '@orvain/icons';
import TextArea from '../../../TextArea/TextArea.vue';
import IconBase from '../../../Icon/IconBase.vue';
import FileInputTrigger from '../../../FileInputTrigger/FileInputTrigger.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import AttachTiles from '../../textareas/TextAreaParts/AttachTiles.vue';
import Counter from '../../textareas/TextAreaParts/Counter.vue';
import { useDrop, useStore } from '../../textareas/TextAreaParts/hooks';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import Stack from '../../../Stack/Stack.vue';

/**
 * The message box: a `TextArea` (r16) that grows from four to ten lines, attachments as the approved
 * tiles in its footer, the count shown from 80% ("n left", amber, then "n over"). Errors use the
 * field's own footer line.
 */
const props = withDefaults(
  defineProps<{ label: string; optional?: boolean; required?: boolean; placeholder?: string; modelValue: string; max: number; error?: string; attachments: TaAttachments; attachLabel?: string; attachHint?: string; id: string }>(),
  { optional: true, required: false },
);
const t = useMessages(enDataFormBlocks);
const emit = defineEmits<{ 'update:modelValue': [value: string]; valueChange: [value: string]; blur: [] }>();
const taC = ref<InstanceType<typeof TextArea> | null>(null);
const ta = computed(() => taC.value?.area ?? null);
const state = useStore(props.attachments);
const items = computed(() => state.value.items);
const { dropping, handlers } = useDrop(props.attachments);
function onInput(v: string) {
  emit('update:modelValue', v);
  emit('valueChange', v);
}
function take(files: File[]) {
  files.forEach((f) => void props.attachments.addReal(f));
}
defineExpose({ focus: () => ta.value?.focus() });
</script>

<template>
  <Stack :gap="6">
    <label :class="styles.labelRow" :for="`${id}-i`">
      <span>{{ label }}</span>
      <span v-if="required" :class="styles.req" aria-hidden="true">*</span>
      <span v-else-if="optional" :class="styles.opt">{{ t('data.formBlocks.optional') }}</span>
    </label>
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the drop zone around the field -->
    <div :class="clsx(styles.msg, dropping && styles.boxOver)" @dragover="handlers.dragover" @dragleave="handlers.dragleave" @drop="handlers.drop">
      <TextArea
        :id="`${id}-i`"
        ref="taC"
        name="message"
        :min-rows="4"
        :max-rows="10"
        :state="error ? 'error' : 'default'"
        :model-value="modelValue"
        :placeholder="placeholder"
        :aria-required="required || undefined"
        :aria-describedby="`${id}-f ${id}-ah`"
        @update:model-value="onInput"
        @focusout="(e: FocusEvent) => e.target === ta && emit('blur')"
      >
        <template #footer>
          <AttachTiles v-if="items.length" :items="items" :class="styles.boxTiles" @remove="(i: string) => attachments.remove(i)" />
          <div :class="styles.boxFoot">
            <FileInputTrigger multiple @files="take">
              <template #default="{ open }">
                <FlatButton variant="tertiary" intent="neutral" size="3xs" pill :class="styles.attachBtn" :right-icon="false" :aria-describedby="`${id}-ah`" @click="open">
                  <template #swapLeftIcon><IconBase :icon="iconAttachment" :size="16" /></template>
                  <span>{{ attachLabel ?? t('data.formBlocks.attach') }}</span>
                </FlatButton>
              </template>
            </FileInputTrigger>
            <span :id="`${id}-ah`" :class="styles.attachHint">{{ attachHint ?? t('data.formBlocks.attachHint') }}</span>
            <Counter :length="modelValue.length" :max="max" :class="styles.counter" />
          </div>
        </template>
      </TextArea>
    </div>
    <div :id="`${id}-f`" :class="clsx(styles.foot, error && styles.footErr)">
      <template v-if="error">
        <IconBase :icon="iconAlert" :size="14" />
        <span>{{ error }}</span>
      </template>
    </div>
  </Stack>
</template>
