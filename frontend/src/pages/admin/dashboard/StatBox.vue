<template>
  <div class="rounded-lg border p-3">
    <div class="ty-desc">{{ label }}</div>
    <div class="ty-body font-semibold text-lg">{{ value }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  value: number;
}>();
</script>