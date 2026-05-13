<template>
  <section class="space-y-4">
    <!-- 헤더 -->
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-slate-900">나의 강의 목록</h2>

      <!-- 닫기 버튼(섹션 닫기용) -->
      <button
        v-if="showClose"
        type="button"
        class="px-4 py-2 rounded-lg bg-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-300"
        @click="$emit('close')"
      >
        닫기
      </button>
    </div>

    <!-- 테이블 -->
    <div class="w-full overflow-x-auto">
      <table class="w-full border-collapse text-sm">
        <thead>
          <tr class="bg-slate-100 text-slate-700">
            <th class="px-3 py-3 border border-slate-200 w-[80px]">번호</th>
            <th class="px-3 py-3 border border-slate-200 min-w-[180px]">강의명</th>
            <th class="px-3 py-3 border border-slate-200 min-w-[160px]">강의기간</th>
            <th class="px-3 py-3 border border-slate-200 min-w-[120px]">강의시간</th>
            <th class="px-3 py-3 border border-slate-200 min-w-[140px]">수강생 수</th>
            <th class="px-3 py-3 border border-slate-200 min-w-[140px]">강의 장소</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td class="px-3 py-4 border border-slate-200 text-center text-slate-500" colspan="6">
              불러오는 중...
            </td>
          </tr>

          <tr v-else-if="items.length === 0">
            <td class="px-3 py-4 border border-slate-200 text-center text-slate-500" colspan="6">
              강의가 없습니다.
            </td>
          </tr>

          <tr v-else v-for="(c, idx) in items" :key="idx" class="hover:bg-slate-50">
            <td class="px-3 py-3 border border-slate-200 text-center">
              {{ (page - 1) * pageSize + (idx + 1) }}
            </td>
            <td class="px-3 py-3 border border-slate-200">
              {{ c.title }}
            </td>
            <td class="px-3 py-3 border border-slate-200">
              {{ c.period }}
            </td>
            <td class="px-3 py-3 border border-slate-200">
              {{ c.time }}
            </td>
            <td class="px-3 py-3 border border-slate-200 text-center">
              {{ (c.studentCount ?? 0) + ' / ' + c.peopleLimit }}
            </td>
            <td class="px-3 py-3 border border-slate-200">
              {{ c.className }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 페이지네이션 -->
    <div class="flex items-center justify-center gap-2 pt-2" v-if="totalPage > 1">
      <button
        class="px-3 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        :disabled="page <= 1 || loading"
        @click="$emit('change-page', page - 1)"
      >
        이전
      </button>

      <span class="text-sm text-slate-700">
        {{ page }} / {{ totalPage }}
      </span>

      <button
        class="px-3 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        :disabled="page >= totalPage || loading"
        @click="$emit('change-page', page + 1)"
      >
        다음
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  items: any[];
  page: number;
  pageSize: number;
  total: number;
  loading?: boolean;
  showClose?: boolean;
}>();

defineEmits<{
  (e: "change-page", nextPage: number): void;
  (e: "close"): void;
}>();

const totalPage = computed(() => {
  const size = props.pageSize || 5;
  const t = props.total || 0;
  return Math.max(1, Math.ceil(t / size));
});
</script>
