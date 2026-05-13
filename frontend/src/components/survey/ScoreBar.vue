<template>
  <div>
    <div class="ty-desc mb-1">{{ label }}</div>

    <div class="border rounded h-8 relative overflow-hidden bg-gray-50">
      <div
        class="h-full transition-all"
        :class="colorClass"
        :style="{ width: width + '%' }"
      />
      <div class="absolute right-2 top-1/2 -translate-y-1/2 ty-body">
        {{ count }}명
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  label: string;
  count: number;
  max: number;
  color?: string;
}>();

const width = computed(() =>
  props.max > 0 ? (props.count / props.max) * 100 : 0
);

const colorClass = computed(() => props.color ?? 'bg-gray-400');
</script>