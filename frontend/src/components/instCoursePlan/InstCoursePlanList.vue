<script setup>
import { ref } from 'vue';

const props = defineProps({
  htmlContent: { type: String, default: '' },
  currentSort: { type: Object, default: () => ({ column: '', order: '' }) }
});

const emit = defineEmits(['open-detail', 'sort']);

const onSort = (column) => {
  let order = 'ASC';
  if (props.currentSort.column === column && props.currentSort.order === 'ASC') {
    order = 'DESC';
  }
  emit('sort', { column, order });
};

const handleTableClick = (event) => {
  event.preventDefault();
  const anchor = event.target.closest('a');
  if (anchor) {
    const hrefValue = anchor.getAttribute('href') || '';
    const match = hrefValue.match(/'([^']+)'/);
    if (match && match[1]) {
      emit('open-detail', match[1]);
      return;
    }
  }
  const targetRow = event.target.closest('tr');
  if (targetRow) {
    const courseId = targetRow.getAttribute('data-id') || targetRow.id;
    if (courseId) emit('open-detail', courseId);
  }
};
</script>

<template>
  <div class="space-y-4">
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ring-1 ring-slate-200/5">
      <table class="w-full border-collapse text-left text-sm text-slate-600">
        <thead class="bg-slate-50/80 border-b border-slate-200">
          <tr>
            <th class="px-4 py-4 font-semibold text-slate-900 text-center w-16">순번</th>
            
            <th @click="onSort('title')" class="px-4 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group">
              <div class="flex items-center gap-1">
                과목 
                <span class="text-[10px]" :class="currentSort.column === 'title' ? 'text-blue-600' : 'text-slate-300'">
                  {{ currentSort.column === 'title' ? (currentSort.order === 'ASC' ? '▲' : '▼') : '↕' }}
                </span>
              </div>
            </th>

            <th class="px-4 py-4 font-semibold text-slate-900">강사명</th>

            <th @click="onSort('sInst_name')" class="px-4 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group">
              <div class="flex items-center gap-1">
                보조강사 
                <span class="text-[10px]" :class="currentSort.column === 'sInst_name' ? 'text-blue-600' : 'text-slate-300'">
                  {{ currentSort.column === 'sInst_name' ? (currentSort.order === 'ASC' ? '▲' : '▼') : '↕' }}
                </span>
              </div>
            </th>

            <th @click="onSort('start_date')" class="px-4 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors text-center">
              <div class="flex items-center justify-center gap-1">
                강의시작일 
                <span class="text-[10px]" :class="currentSort.column === 'start_date' ? 'text-blue-600' : 'text-slate-300'">
                  {{ currentSort.column === 'start_date' ? (currentSort.order === 'ASC' ? '▲' : '▼') : '↕' }}
                </span>
              </div>
            </th>

            <th @click="onSort('end_date')" class="px-4 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors text-center">
              <div class="flex items-center justify-center gap-1">
                강의종료일 
                <span class="text-[10px]" :class="currentSort.column === 'end_date' ? 'text-blue-600' : 'text-slate-300'">
                  {{ currentSort.column === 'end_date' ? (currentSort.order === 'ASC' ? '▲' : '▼') : '↕' }}
                </span>
              </div>
            </th>

            <th class="px-4 py-4 font-semibold text-slate-900 text-center whitespace-nowrap">수강인원</th>
            <th class="px-4 py-4 font-semibold text-slate-900 text-center whitespace-nowrap">정원</th>
            <th class="px-4 py-4 font-semibold text-slate-900 text-center">상태</th>
          </tr>
        </thead>

        <tbody 
          v-if="htmlContent && htmlContent.trim().length > 0" 
          v-html="htmlContent" 
          @click="handleTableClick"
          class="divide-y divide-slate-100 legacy-html-body"
        ></tbody>
        
        <tbody v-else>
          </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
/* JSP 데이터가 밀리지 않도록 고정폭 정렬 강제 적용 */
:deep(.legacy-html-body tr) {
  @apply transition-colors hover:bg-slate-50/50 cursor-pointer;
}

:deep(.legacy-html-body td) {
  @apply px-4 py-4 align-middle border-b border-slate-50;
}

/* 중앙 정렬이 필요한 컬럼들 (순번, 날짜, 인원, 상태) */
:deep(.legacy-html-body td:nth-child(1)),
:deep(.legacy-html-body td:nth-child(5)),
:deep(.legacy-html-body td:nth-child(6)),
:deep(.legacy-html-body td:nth-child(7)),
:deep(.legacy-html-body td:nth-child(8)),
:deep(.legacy-html-body td:nth-child(9)) {
  @apply text-center;
}

:deep(.legacy-html-body a) {
  @apply font-semibold text-blue-600 hover:text-blue-800 transition-colors;
}

/* 날짜 텍스트 스타일 */
:deep(.legacy-html-body td:nth-child(5)),
:deep(.legacy-html-body td:nth-child(6)) {
  @apply font-mono text-[13px] text-slate-500;
}
</style>