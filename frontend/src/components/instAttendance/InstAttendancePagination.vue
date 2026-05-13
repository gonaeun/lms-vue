<script setup lang="ts">
import { computed } from 'vue'
import Button from "../ui/Button.vue"

const props = defineProps({
  page: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  pageSize: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['change'])

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.total / props.pageSize))
)

const pages = computed(() =>
  Array.from({ length: totalPages.value }, (_, i) => i + 1)
)

const go = (p: number) => {
  if (p < 1 || p > totalPages.value || p === props.page) return
  emit('change', p)
}
</script>

<template>
  <nav class="flex justify-center items-center gap-2 mt-8" aria-label="Pagination">
    <Button
      variant="outline"
      size="icon-sm"
      :disabled="page === 1"
      @click="go(page - 1)"
      class="disabled:opacity-30 transition-all"
    >
      <span class="sr-only">Previous</span>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </Button>

    <div class="flex items-center gap-1">
      <Button
      v-for="p in pages"
      :key="p"
      :variant="p === page ? 'brightBlue' : 'ghost'"
      size="icon-sm"
      @click="go(p)"
      :class="`w-8 h-8 text-sm font-medium transition-all ${p === page ? 'shadow-md' : 'text-slate-500 hover:text-slate-900'}`"
    >
      {{ p }}
    </Button>
    </div>

    <Button
      variant="outline"
      size="icon-sm"
      :disabled="page === totalPages"
      @click="go(page + 1)"
      class="disabled:opacity-30 transition-all"
    >
      <span class="sr-only">Next</span>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </Button>
  </nav>
</template>