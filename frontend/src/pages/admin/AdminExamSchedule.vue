  <template>
  <section class="w-full">
    <div class="bg-white rounded-2xl shadow-sm p-6">
      <p class="ty-desc text-slate-500">시험 목록을 관리하고, 시험 열기/닫기를 설정할 수 있습니다.</p>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6">
      <div class="flex flex-wrap items-center gap-3">
        <select
          v-model="store.filters.searchType"
          class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
        >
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
            @keyup.enter="onSearch"
          />
          <button type="button" class="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100" aria-label="검색" @click="onSearch">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
        <button
          type="button"
          class="ty-body shrink-0 rounded-lg bg-sky-600 px-5 py-2.5 font-medium text-white hover:bg-sky-700"
          @click="onSearch"
        >
          검색
        </button>
        <button
          v-if="store.filters.searchKeyword"
          type="button"
          class="ty-body shrink-0 rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-600 hover:bg-slate-50"
          @click="clearSearch"
        >
          초기화
        </button>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-max border-collapse">
          <colgroup>
            <col><col><col><col><col><col><col><col>
            <col style="width: 7rem; min-width: 7rem;">
          </colgroup>
          <thead>
            <tr class="bg-sky-50 border-b border-slate-200">
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">번호</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">강의명</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">시험 제목</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">시험 일자</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">회차</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">강사</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">강의실</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">현재상태</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold whitespace-nowrap">관리</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="store.loading" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="9">조회 중...</td>
            </tr>
            <tr v-else-if="store.filteredList.length === 0" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="9">{{ store.filters.searchKeyword ? '검색 결과가 없습니다.' : '등록된 시험 일정이 없습니다.' }}</td>
            </tr>
            <tr
              v-else
              v-for="(row, index) in store.filteredList"
              :key="`${row.course_courseId}-${row.testSchedule_period}`"
              class="border-b border-slate-100 hover:bg-slate-50/80"
            >
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ index + 1 }}</td>
              <td class="ty-body py-3 px-4 font-medium text-slate-800 whitespace-nowrap">{{ row.course_title ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ row.testSchedule_title ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ formatDate(row.testSchedule_date) }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ row.testSchedule_period ?? '-' }}회차</td>
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ row.tbUserinfo_name ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700 whitespace-nowrap">{{ row.courseClass_className ?? '-' }}</td>
              <td class="ty-body py-3 px-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <span
                    class="ty-body inline-flex items-center rounded-full px-2.5 py-0.5 font-medium"
                    :class="row.testSchedule_status === 1 ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'"
                  >
                    {{ row.testSchedule_status === 1 ? '열림' : '닫힘' }}
                  </span>
                  <button
                    v-if="row.testSchedule_status === 1"
                    type="button"
                    class="ty-body shrink-0 whitespace-nowrap rounded bg-red-100 px-2 py-1 font-medium text-red-700 hover:bg-red-200"
                    @click.stop="toggleExamStatus(row)"
                  >
                    닫기
                  </button>
                  <button
                    v-else
                    type="button"
                    class="ty-body shrink-0 whitespace-nowrap rounded bg-emerald-600 px-2 py-1 font-medium text-white hover:bg-emerald-700"
                    @click.stop="toggleExamStatus(row)"
                  >
                    열기
                  </button>
                </div>
              </td>
              <td class="ty-body py-3 px-4 whitespace-nowrap">
                <div class="inline-flex items-center gap-1.5 flex-nowrap shrink-0">
                  <button
                    type="button"
                    class="ty-body shrink-0 whitespace-nowrap rounded px-2 py-1 font-medium text-white bg-sky-600 hover:bg-sky-700"
                    @click="openEdit(row)"
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    class="ty-body shrink-0 whitespace-nowrap rounded px-2 py-1 font-medium text-red-700 bg-red-100 hover:bg-red-200"
                    @click="confirmDelete(row)"
                  >
                    삭제
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="store.error" class="ty-desc mt-2 text-red-600">{{ store.error }}</p>
    </div>

    <!-- 수정 모달 -->
    <Teleport to="body">
      <div
        v-if="editOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        @click.self="closeEditModal()"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h2 class="ty-title text-slate-800">시험 일정 수정</h2>
          <p class="ty-desc text-slate-500 mt-1">일자와 제목을 변경할 수 있습니다.</p>
          <form class="mt-4 space-y-4" @submit.prevent="submitEdit">
            <div>
              <label class="ty-body block font-medium text-slate-700">시험 일자</label>
              <input
                v-model="editForm.testSchedule_date"
                type="date"
                class="ty-input mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label class="ty-body block font-medium text-slate-700">시험 제목</label>
              <input
                v-model="editForm.testSchedule_title"
                type="text"
                class="ty-input mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="ty-body rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50"
                @click="closeEditModal()"
              >
                취소
              </button>
              <button
                type="submit"
                class="ty-body rounded-lg bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"
              >
                저장
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useAdminExamScheduleStore, type ExamScheduleRow } from '../../stores/admin/examSchedule';

const store = useAdminExamScheduleStore();

const editOpen = ref(false);
const editForm = ref({
  courseId: 0,
  period: 0,
  testSchedule_date: '' as string,
  testSchedule_title: '',
});
const editCurrentRow = ref<ExamScheduleRow | null>(null);

function formatDate(val: string | null | undefined): string {
  if (!val) return '-';
  const s = String(val).slice(0, 10);
  if (!s) return '-';
  return s;
}

function getDateKey(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  return String(dateStr).replace(/T.*$/, '').slice(0, 10);
}

function closeEditModal() {
  editOpen.value = false;
  editCurrentRow.value = null;
}

async function toggleExamStatus(row: ExamScheduleRow) {
  const isOpen = row.testSchedule_status === 1;
  const action = isOpen ? '닫' : '열';
  if (!confirm(`"${row.course_title}" ${row.testSchedule_period}회차 시험을 ${action}으시겠습니까?`)) return;
  const res = await store.updateStatus(row.course_courseId, row.testSchedule_period ?? 0, isOpen ? 0 : 1);
  if (res.success) await store.fetchList();
  else alert(`${action}기에 실패했습니다.`);
}

function openEdit(row: ExamScheduleRow) {
  editCurrentRow.value = row;
  editForm.value = {
    courseId: row.course_courseId,
    period: row.testSchedule_period ?? 0,
    testSchedule_date: getDateKey(row.testSchedule_date) || '',
    testSchedule_title: row.testSchedule_title ?? '',
  };
  editOpen.value = true;
}

async function submitEdit() {
  const row = editCurrentRow.value;
  const { courseId, period, testSchedule_date, testSchedule_title } = editForm.value;
  const res = await store.updateExam({
    courseId,
    period,
    testSchedule_date: testSchedule_date || null,
    testSchedule_title,
    testSchedule_status: row?.testSchedule_status ?? 0,
    testSchedule_classId: row?.testSchedule_classId ?? null,
  });
  if (res.success) {
    closeEditModal();
    await store.fetchList();
  } else {
    alert('수정에 실패했습니다.');
  }
}

function confirmDelete(row: ExamScheduleRow) {
  if (!confirm(`"${row.course_title}" ${row.testSchedule_period}회차 시험 일정을 삭제할까요?`)) return;
  deleteOne(row.course_courseId, row.testSchedule_period ?? 0);
}

async function deleteOne(courseId: number, period: number) {
  const res = await store.deleteExam(courseId, period);
  if (res.success) {
    await store.fetchList();
  } else {
    alert('삭제에 실패했습니다.');
  }
}

function onSearch() {
  // filteredList getter가 반응형이므로 별도 API 호출 없이 즉시 필터링됨
}

function clearSearch() {
  store.filters.searchKeyword = '';
  store.filters.searchType = 'all';
}

onMounted(() => {
  store.fetchList();
});
</script>
