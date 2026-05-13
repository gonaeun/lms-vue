<template>
  <label
    data-slot="field-label"
    :class="cn(
      'ty-body group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50',
      'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border [&>*]:data-[slot=field]:p-4',
      props.class
    )"
    v-bind="$attrs"
  >
    <slot></slot>
  </label>
</template>

<script setup lang="ts">
import { cn } from "../../lib/utils";
const props = defineProps<{ class?: string }>();
</script>