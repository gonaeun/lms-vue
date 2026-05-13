<script setup>
import { ref, onMounted, watch } from 'vue'
import { fetchAllCourses } from '../instAttendance/api/instAttendanceApi'
import Pagination from '../instAttendance/InstAttendancePagination.vue'
import Button from "../ui/Button.vue"
import Separator from "../ui/Seperator.vue"

const props = defineProps({
  selectedId: [Number, String],
  searchQuery: Object
})

const today = new Date().toISOString().split('T')[0];
const isCourseActive = (startDate, endDate) => {
  return today >= startDate && today <= endDate;
};

const emit = defineEmits(['select'])

const courses = ref([])
const page = ref(1)
const total = ref(0)
const currentSearch = ref({});
const sortState = ref({
  column: 'start_date',
  order: 'DESC'
}); 

const load = async (p = 1, searchParams = null) => {
  page.value = p;

  const searchData = searchParams || props.searchQuery || {};

  const payload = {
    currentPage: String(p),
    pageSize: 5,
    // oname: 'title',
    oname: sortState.value.column,
    order: sortState.value.order,
    title: searchData.subjectText || '', 
    search_sdate: searchData.startDate || '',
    search_edate: searchData.endDate || ''
  };

  try {
    const res = await fetchAllCourses(payload);
    if (res && res.data) {
      courses.value = [...(res.data.list || [])];
      total.value = res.data.totalCount || 0;
    }
  } catch (error) {
    console.error('조회 에러:', error);
  }
};

// 정렬 변경 함수
const handleSort = (key) => {
  if (sortState.value.column === key) {
    sortState.value.order =
      sortState.value.order === 'ASC' ? 'DESC' : 'ASC';
  } else {
    sortState.value.column = key;
    sortState.value.order = 'DESC';
  }
  load(1);
};

defineExpose({ load });

onMounted(() => load(1, {}))

watch(() => props.searchQuery, (newVal) => {
  load(1, newVal);
}, { deep: true });
</script>

<template>
  <div class="space-y-4">
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full border-collapse text-left text-sm text-slate-600">
        <!-- <thead class="bg-slate-50/80 border-b border-slate-200">
          <tr>
            <th class="px-6 py-4 font-semibold text-slate-900">과목명</th>
            <th class="px-6 py-4 font-semibold text-slate-900">강사</th>
            <th class="px-6 py-4 font-semibold text-slate-900">강의 기간</th>
            <th class="px-6 py-4 font-semibold text-slate-900 text-center whitespace-nowrap">수강인원/정원</th>
            <th class="px-6 py-4 font-semibold text-slate-900 text-center">출석률</th>
          </tr>
        </thead> -->

        <thead class="bg-slate-50/80 border-b border-slate-200">
          <tr>
            <th @click="handleSort('title')" class="px-6 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group">
              <div class="flex items-center gap-1">
                과목명
                <span
                  class="text-[10px]"
                  :class="sortState.column === 'title'
                    ? 'text-blue-600'
                    : 'text-slate-300'"
                >
                  {{
                    sortState.column === 'title'
                      ? (sortState.order === 'ASC' ? '▲' : '▼')
                      : '↕'
                  }}
                </span>
              </div>
            </th>

            <th class="px-6 py-4 font-semibold text-slate-900">강사</th>

            <th @click="handleSort('start_date')" class="px-6 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group">
              <div class="flex items-center gap-1">
                강의 기간

                
                <span
                  class="text-[10px]"
                  :class="sortState.column === 'start_date'
                    ? 'text-blue-600'
                    : 'text-slate-300'"
                >
                  {{
                    sortState.column === 'start_date'
                      ? (sortState.order === 'ASC' ? '▲' : '▼')
                      : '↕'
                  }}
                </span>

              </div>
            </th>

            <th class="px-6 py-4 font-semibold text-slate-900 text-center">수강인원/정원</th>

            <th @click="handleSort('att_ratio')" class="px-6 py-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group">
              <div class="flex items-center justify-center gap-1">
                출석률
                <span
                  class="text-[10px]"
                  :class="sortState.column === 'att_ratio'
                    ? 'text-blue-600'
                    : 'text-slate-300'"
                >
                  {{
                    sortState.column === 'att_ratio'
                      ? (sortState.order === 'ASC' ? '▲' : '▼')
                      : '↕'
                  }}
                </span>
              </div>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100">
          <tr v-if="courses.length === 0">
            <td colspan="5" class="px-6 py-20 text-center text-slate-400">
              <div class="flex flex-col items-center gap-2">
                <span class="text-3xl">📂</span>
                <p>배정된 강의가 없습니다.</p>
              </div>
            </td>
          </tr>

          <tr
              v-for="c in courses"
              :key="c.course_id"
              @click="isCourseActive(c.start_date, c.end_date) ? emit('select', c) : null"
              class="transition-colors"
              :class="{ 
                'cursor-pointer hover:bg-slate-50/50': isCourseActive(c.start_date, c.end_date),
                'bg-blue-50/50': selectedId === c.course_id,
                'opacity-50 bg-slate-50 cursor-not-allowed': !isCourseActive(c.start_date, c.end_date) // 비활성화 스타일
              }"
            >
            <td class="px-6 py-4 font-medium text-slate-900">{{ c.title }}
              <span v-if="!isCourseActive(c.start_date, c.end_date)" class="ml-2 text-[10px] px-1.5 py-0.5 bg-slate-200 text-slate-500 rounded">
              {{ today < c.start_date ? '준비중' : '종료' }}
            </span>
            </td>
            <td class="px-6 py-4">{{ c.inst_name }}</td>
            <td class="px-6 py-4 text-slate-500 font-mono text-xs">
              {{ c.start_date }} ~ {{ c.end_date }}
            </td>

            <td class="px-6 py-4 text-center">
              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-100">
                <span class="text-blue-600 font-bold">{{ c.stu_cnt }}</span>
                <span class="text-slate-300 text-xs">/</span>
                <span class="text-slate-500 text-xs">{{ c.people_limit }}</span>
              </div>
            </td>

            <td class="px-6 py-4 text-center">
              <div class="flex items-center justify-center gap-2">
                <div class="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div 
                    class="h-full rounded-full transition-all duration-500" 
                    :class="{
                      'bg-slate-400': !isCourseActive(c.start_date, c.end_date), // 비활성화 시 회색 바
                      'bg-red-500': isCourseActive(c.start_date, c.end_date) && (c.att_ratio || 0) < 50,
                      'bg-yellow-500': isCourseActive(c.start_date, c.end_date) && (c.att_ratio || 0) >= 50 && (c.att_ratio || 0) < 80,
                      'bg-blue-500': isCourseActive(c.start_date, c.end_date) && (c.att_ratio || 0) >= 80
                    }"
                    :style="{ width: (c.att_ratio || 0) + '%' }"
                  ></div>
                </div>
                <span class="text-xs font-semibold text-slate-700">{{ c.att_ratio ? c.att_ratio : '0' }}%</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-center pt-2">
      <Pagination
        :page="page"
        :total="total"
        :pageSize="5"
        @change="load"
      />
    </div>
  </div>
</template>

<style scoped>
.active {
  @apply bg-blue-50/50 border-l-4 border-l-blue-500;
}
</style>