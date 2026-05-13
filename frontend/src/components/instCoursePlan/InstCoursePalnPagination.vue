<template>
  <nav class="flex items-center justify-center gap-1 mt-6" aria-label="Pagination">
    <button
      @click="changePage(page - 1)"
      :disabled="page === 1"
      class="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
    >
      <span class="sr-only">Previous</span>
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <div class="flex items-center gap-1">
      <button
        v-for="p in totalPages"
        :key="p"
        @click="changePage(p)"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-all',
          page === p
            ? 'bg-blue-600 text-white shadow-md shadow-blue-100'
            : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200'
        ]"
      >
        {{ p }}
      </button>
    </div>

    <button
      @click="changePage(page + 1)"
      :disabled="page === totalPages"
      class="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
    >
      <span class="sr-only">Next</span>
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </nav>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  page: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  pageSize: { type: Number, default: 3 } // 3행 기준 설정
});

const emit = defineEmits(['change']);

// 전체 페이지 수 계산 (예: 10개 데이터 / 3개씩 = 4페이지)
const totalPages = computed(() => {
  return Math.ceil(props.total / props.pageSize) || 1;
});

const changePage = (p) => {
  if (p < 1 || p > totalPages.value) return;
  emit('change', p); // 부모의 load(p) 함수 호출
};
</script>