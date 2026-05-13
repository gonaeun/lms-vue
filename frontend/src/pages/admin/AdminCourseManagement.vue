<template>
    <section class="w-full">
      <div class="bg-white rounded-2xl shadow-sm p-6">
        <h1 class="ty-title text-slate-800">강의 관리</h1>
      </div>
  
      <div class="bg-white rounded-2xl shadow-sm border p-6 mt-2">
        <div class="flex flex-wrap items-center gap-3">
          <select
            v-model="store.filters.cos_sta_code"
            class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
          >
            <option value="all">전체 상태</option>
            <option value="1">승인 (강의중/종강)</option>
            <option value="0">요청중</option>
            <option value="-1">거절</option>
          </select>
          <div class="flex-1 min-w-[200px] flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-blue-500/30">
            <input
              v-model.trim="store.filters.searchKeyword"
              type="text"
              class="ty-input flex-1 bg-transparent border-0 px-4 py-2.5 focus:ring-0"
              placeholder="강의명 또는 강사명 검색"
              @keyup.enter="onSearch"
            />
            <button type="button" class="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100" aria-label="검색" @click="onSearch">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
          <select v-model="store.filters.searchType" class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
            <option value="all">전체</option>
            <option value="course">강의명</option>
            <option value="instructor">강사명</option>
          </select>
          <button
            type="button"
            class="ty-body shrink-0 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
            @click="onSearch"
          >
            검색
          </button>
        </div>
        <p v-if="store.error" class="ty-desc mt-2 text-red-600">{{ store.error }}</p>
      </div>
  
      <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-sky-50 border-b border-slate-200">
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">번호</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">강의명</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">강의실</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">기간</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">강사</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">시간대</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">상태</th>
                <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">관리</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="store.loading" class="border-b border-slate-100">
                <td class="ty-body py-4 px-4 text-slate-500" colspan="8">조회 중...</td>
              </tr>
              <tr v-else-if="store.list.length === 0" class="border-b border-slate-100">
                <td class="ty-body py-4 px-4 text-slate-500" colspan="8">등록된 강의가 없습니다.</td>
              </tr>
              <tr
                v-else
                v-for="(row, index) in store.list"
                :key="row.course_id"
                class="border-b border-slate-100 hover:bg-slate-50/80"
              >
                <td class="ty-body py-3 px-4 text-slate-700">{{ startNum + index + 1 }}</td>
                <td class="ty-body py-3 px-4 font-medium text-slate-800">{{ row.title ?? '-' }}</td>
                <td class="ty-body py-3 px-4 text-slate-700">{{ row.class_name ?? '-' }}</td>
                <td class="ty-body py-3 px-4 text-slate-700">{{ periodText(row) }}</td>
                <td class="ty-body py-3 px-4 text-slate-700">{{ row.name ?? '-' }}</td>
                <td class="ty-body py-3 px-4 text-slate-700">{{ timeSlotText(row) }}</td>
                <td class="ty-body py-3 px-4">
                  <span class="ty-body inline-flex items-center rounded-full px-2.5 py-0.5 font-medium" :class="statusClass(row)">
                    {{ statusLabel(row) }}
                  </span>
                </td>
                <td class="ty-body py-3 px-4">
                  <div class="flex flex-wrap items-center gap-2">
                    <template v-if="isRequesting(row)">
                      <button
                        type="button"
                        class="ty-body rounded bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700"
                        @click.stop="approveCourse(row)"
                      >
                        수락
                      </button>
                      <button
                        type="button"
                        class="ty-body rounded bg-red-100 px-2.5 py-1 font-medium text-red-700 hover:bg-red-200"
                        @click.stop="rejectCourse(row)"
                      >
                        거절
                      </button>
                    </template>
                    <button
                      type="button"
                      class="ty-body rounded border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100"
                      @click.stop="openDetail(row)"
                    >
                      상세
                    </button>
                    <button
                      type="button"
                      class="rounded border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                      aria-label="수정"
                      @click.stop="openEdit(row)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      class="rounded border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="삭제"
                      @click.stop="confirmDelete(row)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
  
        <div class="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            class="ty-body rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-50"
            :disabled="store.loading || store.filters.currentPage <= 1"
            @click="goPage(store.filters.currentPage - 1)"
          >
            이전
          </button>
          <button
            v-for="p in pageNumbers"
            :key="p"
            type="button"
            class="ty-body rounded-lg border px-3 py-2 min-w-[2.5rem]"
            :class="p === store.filters.currentPage ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : 'border-slate-200 hover:bg-slate-50'"
            :disabled="store.loading"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="ty-body rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-50"
            :disabled="store.loading || store.filters.currentPage >= (store.totalPages || 1)"
            @click="goPage(store.filters.currentPage + 1)"
          >
            다음
          </button>
        </div>
      </div>
  
      <!-- 강의 상세 모달 (3번째 사진 스타일) -->
      <div v-if="detailModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40" @click="detailModalOpen = false" />
        <div class="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
          <div class="h-1 bg-gradient-to-r from-blue-600 to-sky-500" />
          <div class="p-6 overflow-y-auto flex-1">
            <h2 class="ty-title text-slate-800 mb-4 border-b border-slate-100 pb-3">강의 상세</h2>
            <div v-if="detailLoading" class="ty-body text-slate-500">불러오는 중...</div>
            <div v-else class="space-y-4">
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">강의실 명</span>
                <span class="ty-body">{{ detail?.class_name ?? '-' }}</span>
              </div>
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">인원 수</span>
                <span class="ty-body">{{ detail?.people_limit ?? '-' }}{{ detail?.people_limit != null ? '명' : '' }}</span>
              </div>
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">현재 사용중인 강의명</span>
                <span class="ty-body">{{ detail?.title ?? '-' }}</span>
              </div>
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">기간</span>
                <span class="ty-body">{{ periodText(detail) }}</span>
              </div>
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">강사명</span>
                <span class="ty-body">{{ detail?.name ?? '-' }}</span>
              </div>
              <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
                <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">보조 강사명</span>
                <span class="ty-body">{{ detail?.subName ?? '-' }}</span>
              </div>
            </div>
            <div class="mt-6 flex justify-end gap-2">
              <button type="button" class="ty-body rounded-lg border px-4 py-2 hover:bg-slate-50" @click="detailModalOpen = false">취소</button>
              <button
                v-if="detail"
                type="button"
                class="ty-body rounded-lg border border-amber-500 text-amber-700 px-4 py-2 hover:bg-amber-50"
                @click="openEditFromDetail"
              >
                수정
              </button>
            </div>
          </div>
        </div>
      </div>
  
      <!-- 수정 모달 -->
      <div v-if="editModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40" @click="editModalOpen = false" />
        <div class="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
          <div class="h-1 bg-gradient-to-r from-amber-500 to-orange-400" />
          <div class="p-6 overflow-y-auto flex-1">
            <h2 class="ty-title text-slate-800 mb-4">강의 수정</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2">
                <label class="ty-body block mb-1.5 font-medium text-slate-600">강의명</label>
                <input v-model="editForm.title" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">강사 (loginID)</label>
                <input v-model="editForm.professor" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">보조 강사 (loginID)</label>
                <input v-model="editForm.sub_prof" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">강의실</label>
                <select v-model.number="editForm.class_id" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2">
                  <option v-for="r in editClassroomOptions" :key="r.class_id" :value="r.class_id">{{ r.class_name }}</option>
                </select>
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">시간대</label>
                <select v-model.number="editForm.time_code" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2">
                  <option :value="0">선택</option>
                  <option v-for="t in store.timeList" :key="t.time_code" :value="t.time_code">
                    {{ formatTimeDisplay(t.start_time) }} ~ {{ formatTimeDisplay(t.end_time) }}
                  </option>
                </select>
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">개강일</label>
                <input v-model="editForm.start_date" type="date" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="연도. 월. 일." />
              </div>
              <div>
                <label class="ty-body block mb-1.5 font-medium text-slate-600">종강일</label>
                <input v-model="editForm.end_date" type="date" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="연도. 월. 일." />
              </div>
              <div class="sm:col-span-2">
                <label class="ty-body block mb-1.5 font-medium text-slate-600">수업내용</label>
                <textarea v-model="editForm.content" rows="2" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div class="sm:col-span-2">
                <label class="ty-body block mb-1.5 font-medium text-slate-600">강의 공지</label>
                <textarea v-model="editForm.notice" rows="2" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div class="sm:col-span-2">
                <label class="ty-body block mb-1.5 font-medium text-slate-600">강의 계획</label>
                <textarea v-model="editForm.plan" rows="2" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div class="mt-6 flex justify-end gap-2">
              <button type="button" class="ty-body rounded-lg border px-4 py-2 hover:bg-slate-50" @click="editModalOpen = false">취소</button>
              <button
                type="button"
                class="ty-body rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                :disabled="editSaving"
                @click="submitEdit"
              >
                {{ editSaving ? '저장 중...' : '저장' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </template>
  
  <script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useAdminCourseManagementStore, type CourseRow } from '../../stores/admin/courseManagement';
  import { useAdminClassroomStore, type ClassroomRow } from '../../stores/admin/classroom';
  
  const store = useAdminCourseManagementStore();
  const classroomStore = useAdminClassroomStore();
  
  const startNum = computed(() => (store.filters.currentPage - 1) * store.filters.pageSize);
  const pageBlockSize = 5;
  const pageBlockStart = computed(() => Math.floor((store.filters.currentPage - 1) / pageBlockSize) * pageBlockSize + 1);
  const pageBlockEnd = computed(() => Math.min(pageBlockStart.value + pageBlockSize - 1, store.totalPages || 1));
  const pageNumbers = computed(() => {
    const arr: number[] = [];
    for (let i = pageBlockStart.value; i <= pageBlockEnd.value; i++) arr.push(i);
    return arr;
  });
  
  /** 사용 가능(status=1) 강의실만 + 수정 시 현재 선택된 강의실(목록에 없으면 추가) */
  const editClassroomOptions = computed(() => {
    const list = classroomStore.list
      .filter((r: ClassroomRow) => r.status === 1)
      .map((r: ClassroomRow) => ({ class_id: r.class_id, class_name: r.class_name }));
    const id = editForm.value.class_id;
    if (id && !list.some((r: { class_id: number }) => r.class_id === id))
      list.push({ class_id: id, class_name: editForm.value.class_name || `강의실 #${id}` });
    return list;
  });

  /** 기간: 년·월·일만 표시 (분·초 제거) */
  function periodText(row: CourseRow | null | undefined) {
    if (!row?.start_date && !row?.end_date) return '-';
    const start = row.start_date ? String(row.start_date).slice(0, 10) : '';
    const end = row.end_date ? String(row.end_date).slice(0, 10) : '';
    if (!start && !end) return '-';
    return [start, end].filter(Boolean).join(' ~ ');
  }
  
  /** 시간대: 9:00-12:00 형식 (초 제거) */
  function formatTimeDisplay(t: string | undefined): string {
    if (!t) return '';
    const s = String(t).trim();
    if (s.length >= 8) return s.slice(0, 5);
    if (s.length >= 5) return s.slice(0, 5);
    return s;
  }
  
  /** time_code만 있고 start/end가 없을 때 사용하는 기본 라벨 */
  const TIME_CODE_LABELS: Record<number, string> = {
    1: '9:00 ~ 12:00',
    2: '12:00 ~ 14:00',
    3: '14:00 ~ 17:00',
  };
  
  function timeSlotText(row: CourseRow | null | undefined) {
    if (!row) return '-';
    const start = row.start_time ?? (row as Record<string, unknown>).startTime as string | undefined;
    const end = row.end_time ?? (row as Record<string, unknown>).endTime as string | undefined;
    if (start && end) return `${formatTimeDisplay(start)} ~ ${formatTimeDisplay(end)}`;
    const code = row.time_code ?? (row as Record<string, unknown>).time_code as number | undefined;
    if (code && TIME_CODE_LABELS[code]) return TIME_CODE_LABELS[code];
    return '-';
  }
  
  /** 상태: 0=요청중(기간 안 지났으면), 1=강의중/종강, -1=거절. 기간 지났으면 무조건 종강 */
  function statusLabel(row: CourseRow | null | undefined) {
    const code = row?.cos_sta_code;
    const v = code == null ? '' : String(code);
    if (v === '-1') return '거절';
    if (computeStatusByTime(row) === '종강') return '종강';
    if (v === '0') return '요청중';
    if (v === '1') return '강의중';
    return v || '-';
  }

  /** cos_sta_code=1일 때: 지금 시간 기준 이미 끝났으면 종강, 아니면 강의중 */
  function computeStatusByTime(row: CourseRow | null | undefined): '강의중' | '종강' {
    if (!row?.end_date) return '강의중';
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const endDateStr = String(row.end_date).replace(/T.*$/, '').slice(0, 10);
    if (todayStr > endDateStr) return '종강';
    if (todayStr === endDateStr) {
      const endTime = row.end_time ?? (row as Record<string, unknown>).endTime as string | undefined;
      if (endTime) {
        const parts = String(endTime).trim().split(':');
        const endHour = parseInt(parts[0] ?? '0', 10);
        const endMin = parseInt(parts[1] ?? '0', 10);
        const nowMin = now.getHours() * 60 + now.getMinutes();
        const endMinTotal = endHour * 60 + endMin;
        if (nowMin >= endMinTotal) return '종강';
      }
    }
    return '강의중';
  }

  /** cos_sta_code=0 (요청중)일 때만 수락/거절 버튼 노출 */
  function isRequesting(row: CourseRow | null | undefined): boolean {
    const v = row?.cos_sta_code;
    return String(v) === '0';
  }

  async function approveCourse(row: CourseRow) {
    if (!confirm(`"${row.title}" 강의를 승인하시겠습니까?`)) return;
    const { ok, success } = await store.approveCourse(row.course_id);
    if (ok && success) {
      await store.fetchList();
      alert('승인되었습니다.');
    } else {
      alert('승인에 실패했습니다.');
    }
  }

  async function rejectCourse(row: CourseRow) {
    if (!confirm(`"${row.title}" 강의를 거절하시겠습니까?`)) return;
    const { ok, success } = await store.rejectCourse(row.course_id);
    if (ok && success) {
      await store.fetchList();
      alert('거절되었습니다.');
    } else {
      alert('거절에 실패했습니다.');
    }
  }

  function statusClass(row: CourseRow | null | undefined) {
    const code = row?.cos_sta_code;
    const v = code == null ? '' : String(code);
    if (v === '-1') return 'bg-slate-100 text-slate-600';
    if (computeStatusByTime(row) === '종강') return 'bg-slate-100 text-slate-600';
    if (v === '0') return 'bg-amber-100 text-amber-700';
    if (v === '1') return 'bg-emerald-100 text-emerald-700';
    return 'bg-slate-100 text-slate-600';
  }
  
  function onSearch() {
    store.setPage(1);
    store.fetchList();
  }
  
  function goPage(p: number) {
    store.setPage(Math.max(1, Math.min(p, store.totalPages || 1)));
    store.fetchList();
  }
  
  const detailModalOpen = ref(false);
  const detailLoading = ref(false);
  const detail = ref<CourseRow | null>(null);
  
  async function openDetail(row: CourseRow) {
    detail.value = null;
    detailModalOpen.value = true;
    detailLoading.value = true;
    try {
      const d = await store.fetchDetail(row.course_id);
      detail.value = d ?? null;
    } finally {
      detailLoading.value = false;
    }
  }
  
  function openEditFromDetail() {
    if (!detail.value) return;
    detailModalOpen.value = false;
    openEdit(detail.value);
  }
  
  const editModalOpen = ref(false);
  const editSaving = ref(false);
  const editForm = ref({
    course_id: 0,
    title: '',
    professor: '',
    sub_prof: '',
    class_id: 0,
    class_name: '',
    time_code: 0,
    start_date: '',
    end_date: '',
    content: '',
    notice: '',
    plan: '',
  });
  
  async function openEdit(row: CourseRow) {
    const full = await store.fetchDetail(row.course_id);
    if (!full) {
      alert('상세 정보를 불러올 수 없습니다.');
      return;
    }
    editForm.value = {
      course_id: full.course_id,
      title: full.title ?? '',
      professor: full.professor ?? '',
      sub_prof: full.sub_prof ?? '',
      class_id: full.class_id ?? 0,
      class_name: full.class_name ?? '',
      time_code: full.time_code ?? 0,
      start_date: (full.start_date ?? '').toString().slice(0, 10),
      end_date: (full.end_date ?? '').toString().slice(0, 10),
      content: full.content ?? '',
      notice: full.notice ?? '',
      plan: full.plan ?? '',
    };
    if (classroomStore.list.length === 0) await classroomStore.fetchList();
    editModalOpen.value = true;
  }
  
  async function submitEdit() {
    if (!editForm.value.title?.trim()) {
      alert('강의명을 입력해주세요.');
      return;
    }
    editSaving.value = true;
    try {
      const { ok, success } = await store.update(editForm.value);
      if (ok && success) {
        editModalOpen.value = false;
        await store.fetchList();
        detail.value = null;
        alert('수정되었습니다.');
      } else {
        alert('수정에 실패했습니다.');
      }
    } finally {
      editSaving.value = false;
    }
  }
  
  function confirmDelete(row: CourseRow) {
    if (!confirm(`"${row.title}" 강의를 삭제하시겠습니까?`)) return;
    (async () => {
      const { ok, success } = await store.deleteCourse(row.course_id);
      if (ok && success) {
        await store.fetchList();
        alert('삭제되었습니다.');
      } else {
        alert('삭제에 실패했습니다.');
      }
    })();
  }
  
  onMounted(() => {
    store.fetchTimeList();
    store.fetchList();
  });
  </script>
  