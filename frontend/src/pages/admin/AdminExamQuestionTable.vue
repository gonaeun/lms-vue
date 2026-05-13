<template>
  <section class="w-full">
    <div class="bg-white rounded-2xl shadow-sm border p-6">
      <p class="ty-desc text-slate-500 mb-4">시험을 선택하면 해당 시험의 문제를 테이블로 조회할 수 있습니다.</p>
      <div class="flex flex-wrap items-center gap-3 mb-4">
        <select v-model="store.filters.searchType" class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
          <option value="all">전체</option>
          <option value="course">강의명</option>
          <option value="title">시험 제목</option>
          <option value="instructor">강사</option>
          <option value="classroom">강의실</option>
        </select>
        <div class="flex-1 min-w-[200px] flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-sky-500/30">
          <input
            v-model.trim="store.filters.searchKeyword"
            type="text"
            class="ty-input flex-1 bg-transparent border-0 px-4 py-2.5 focus:ring-0"
            placeholder="검색어 입력"
          />
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <label class="ty-body font-medium text-slate-700">시험 선택</label>
        <select
          v-model="selectedExamKey"
          class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white min-w-[280px]"
          @change="onExamChange"
        >
          <option value="">시험을 선택하세요</option>
          <option
            v-for="row in store.filteredList"
            :key="`${row.course_courseId}-${row.testSchedule_period}`"
            :value="`${row.course_courseId}-${row.testSchedule_period ?? 0}`"
          >
            {{ row.course_title }} - {{ row.testSchedule_title }} ({{ row.testSchedule_period }}회차)
          </option>
        </select>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6 overflow-hidden">
      <div v-if="loading" class="ty-body py-12 text-center text-slate-500">조회 중...</div>
      <div v-else-if="!selectedExamKey" class="ty-body py-12 text-center text-slate-500">시험을 선택해주세요.</div>
      <div v-else-if="list.length === 0" class="ty-body py-12 text-center text-slate-500">등록된 시험 문제가 없습니다.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-max border-collapse border border-slate-200">
          <thead>
            <tr class="bg-sky-50 border-b border-slate-200">
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold border border-slate-200 whitespace-nowrap">문제 번호</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold border border-slate-200 whitespace-nowrap">회차</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold border border-slate-200 whitespace-nowrap">강의명</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold border border-slate-200 whitespace-nowrap">관리</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="q in list"
              :key="q.questionNo"
              class="border-b border-slate-100 hover:bg-slate-50/50"
            >
              <td class="ty-body py-3 px-4 text-slate-700 border border-slate-200 whitespace-nowrap">{{ q.questionNo }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 border border-slate-200 whitespace-nowrap">{{ q.period }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 border border-slate-200 whitespace-nowrap">{{ q.courseName ?? q.courseId ?? '-' }}</td>
              <td class="ty-body py-3 px-4 border border-slate-200 whitespace-nowrap">
                <button
                  type="button"
                  class="ty-body rounded px-2 py-1 font-medium text-sky-600 hover:bg-sky-50"
                  @click="openDetail(q)"
                >
                  문제 상세보기
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 문제 상세 모달 (질문, 보기, 정답, 배점, 해설) -->
    <Teleport to="body">
      <div
        v-if="detailOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        @click.self="detailOpen = false"
      >
        <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
          <h3 class="ty-title text-slate-800 mb-6">문제 상세</h3>
          <div v-if="detailRow" class="space-y-5">
            <div class="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">질문</p>
              <p class="text-base font-medium text-slate-800 leading-relaxed">{{ detailRow.content ?? '-' }}</p>
            </div>
            <div class="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">보기</p>
              <div class="space-y-2">
                <div class="flex gap-2"><span class="text-sm font-medium text-slate-500 shrink-0 w-8">1번</span><span class="text-base text-slate-800">{{ detailRow.option1 ?? '-' }}</span></div>
                <div class="flex gap-2"><span class="text-sm font-medium text-slate-500 shrink-0 w-8">2번</span><span class="text-base text-slate-800">{{ detailRow.option2 ?? '-' }}</span></div>
                <div class="flex gap-2"><span class="text-sm font-medium text-slate-500 shrink-0 w-8">3번</span><span class="text-base text-slate-800">{{ detailRow.option3 ?? '-' }}</span></div>
                <div class="flex gap-2"><span class="text-sm font-medium text-slate-500 shrink-0 w-8">4번</span><span class="text-base text-slate-800">{{ detailRow.option4 ?? '-' }}</span></div>
              </div>
            </div>
            <div class="flex flex-wrap gap-6">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-0.5">정답</p>
                <p class="text-base font-semibold text-emerald-600">{{ detailRow.answer ?? '-' }}번</p>
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-0.5">배점</p>
                <p class="text-base font-semibold text-slate-800">{{ detailRow.score ?? '-' }}점</p>
              </div>
            </div>
            <div class="rounded-lg border border-slate-200 bg-amber-50/50 p-4">
              <p class="text-xs font-semibold uppercase tracking-wide text-amber-700/80 mb-2">해설</p>
              <p class="text-base text-slate-700 leading-relaxed">{{ detailRow.comment ?? '-' }}</p>
            </div>
          </div>
          <div class="mt-6 flex justify-end">
            <button
              type="button"
              class="ty-body rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50"
              @click="detailOpen = false"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useAdminExamScheduleStore } from '../../stores/admin/examSchedule';
import { API_BASE } from '../../lib/api';

type QuestionRow = {
  courseId: number;
  courseName?: string;
  period: number;
  testName?: string;
  questionNo: number;
  content?: string;
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  answer?: number;
  score?: number;
  comment?: string;
};

const store = useAdminExamScheduleStore();
const selectedExamKey = ref('');
const loading = ref(false);
const list = ref<QuestionRow[]>([]);
const detailOpen = ref(false);
const detailRow = ref<QuestionRow | null>(null);

function openDetail(q: QuestionRow) {
  detailRow.value = q;
  detailOpen.value = true;
}

async function fetchQuestions() {
  if (!selectedExamKey.value) {
    list.value = [];
    return;
  }
  const [courseId, period] = selectedExamKey.value.split('-').map(Number);
  loading.value = true;
  try {
    const res = await fetch(
      `${API_BASE}/admin/test-exam/detail/${courseId}/${period}/data`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      }
    );
    const data = await res.json();
    list.value = Array.isArray(data) ? data : [];
  } catch {
    list.value = [];
  } finally {
    loading.value = false;
  }
}

function onExamChange() {
  fetchQuestions();
}

onMounted(() => {
  store.fetchList();
});
</script>
