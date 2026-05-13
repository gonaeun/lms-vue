<template>
  <fieldset
      data-slot="field-set"
      :class="cn('flex flex-col', props.gap || 'gap-6', props.class)"
    >
    <slot></slot>
  </fieldset>
</template>

<script setup lang="ts">
import { cn } from "../../lib/utils";
const props = defineProps<{ class?: string; gap?:string }>();
</script>