<template>
  <div
    data-slot="field-group"
    :class="cn('group/field-group @container/field-group flex w-full flex-col gap-2', props.class)"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { cn } from "../../lib/utils";
const props = defineProps<{ class?: string }>();
</script>