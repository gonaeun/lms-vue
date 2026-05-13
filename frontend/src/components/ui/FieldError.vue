<template>
  <div
    v-if="errorContent"
    role="alert"
    data-slot="field-error"
    :class="cn('text-destructive text-sm font-normal', props.class)"
  >
    <template v-if="typeof errorContent === 'string'">
      {{ errorContent }}
    </template>
    <ul v-else class="ml-4 flex list-disc flex-col gap-1">
      <li v-for="(msg, idx) in errorContent" :key="idx">
        {{ msg }}
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { cn } from "../../lib/utils";

interface ErrorObj { message?: string }
const props = defineProps<{
  class?: string;
  errors?: Array<ErrorObj | undefined>;
}>();

const slots = useSlots();

const errorContent = computed(() => {
  // 슬롯(children)이 있으면 우선순위
  if (slots.default) return null; // 슬롯은 템플릿에서 직접 렌더링됨

  if (!props.errors?.length) return null;

  const messages = [...new Set(props.errors.map(e => e?.message).filter(Boolean))];
  
  if (messages.length === 0) return null;
  if (messages.length === 1) return messages[0];
  return messages;
});
</script>