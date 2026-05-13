<template>
  <section class="w-full">
    <div class="bg-white rounded-2xl shadow-sm p-6">
      <h1 class="ty-title text-slate-800">강의실 관리</h1>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-2">
      <div class="flex flex-wrap items-center gap-3">
        <div class="flex-1 min-w-[200px] flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-blue-500/30">
          <input
            v-model.trim="store.filters.search"
            type="text"
            class="ty-input flex-1 bg-transparent border-0 px-4 py-2.5 focus:ring-0"
            placeholder="강의실명 검색"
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
          class="ty-body shrink-0 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
          @click="onSearch"
        >
          검색
        </button>
        <button
          type="button"
          class="ty-body shrink-0 rounded-lg border border-blue-600 text-blue-600 px-5 py-2.5 font-medium hover:bg-blue-50"
          @click="openAddModal"
        >
          강의실 등록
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
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">강의실명</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">인원</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">상태</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">관리</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="store.loading" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="5">조회 중...</td>
            </tr>
            <tr v-else-if="store.list.length === 0" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="5">등록된 강의실이 없습니다.</td>
            </tr>
            <tr
              v-else
              v-for="(row, index) in store.list"
              :key="row.class_id"
              class="border-b border-slate-100 hover:bg-slate-50/80"
            >
              <td class="ty-body py-3 px-4 text-slate-700">{{ startNum + index + 1 }}</td>
              <td class="ty-body py-3 px-4 font-medium text-slate-800">{{ row.class_name ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700">{{ row.people_limit ?? '-' }}명</td>
              <td class="ty-body py-3 px-4">
                <span class="ty-body inline-flex items-center rounded-full px-2.5 py-0.5 font-medium" :class="statusClass(row.status)">
                  {{ statusLabel(row.status) }}
                </span>
              </td>
              <td class="ty-body py-3 px-4">
                <div class="flex items-center gap-2">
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

    <!-- 상세 모달 -->
    <div v-if="detailModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/40" @click="detailModalOpen = false" />
      <div class="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div class="h-1 bg-gradient-to-r from-blue-600 to-sky-500" />
        <div class="p-6 overflow-y-auto flex-1">
          <h2 class="ty-title text-slate-800 mb-4 border-b border-slate-100 pb-3">강의실 상세</h2>
          <div v-if="detailLoading" class="ty-body text-slate-500">불러오는 중...</div>
          <div v-else class="space-y-4">
            <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">강의실명</span>
              <span class="ty-body">{{ detailRow?.class_name ?? '-' }}</span>
            </div>
            <div class="grid grid-cols-[120px_1fr] gap-2 items-center">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">인원</span>
              <span class="ty-body">{{ detailRow?.people_limit ?? '-' }}명</span>
            </div>
            <div class="grid grid-cols-[120px_1fr] gap-2 items-start">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">배정 강의</span>
              <div class="ty-body">
                <ul v-if="detailList.length" class="space-y-1">
                  <li v-for="(item, i) in detailList" :key="i" class="flex items-center gap-2">
                    {{ item.title?.trim() || '비어있음' }} ({{ formatPeriod(item.start_date, item.end_date) }}) — {{ item.professor_name ?? '-' }}
                  </li>
                </ul>
                <span v-else class="ty-desc">배정된 강의가 없습니다.</span>
              </div>
            </div>
          </div>
          <div class="mt-6 flex justify-end">
            <button type="button" class="ty-body rounded-lg border px-4 py-2 hover:bg-slate-50" @click="detailModalOpen = false">닫기</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 수정 모달 -->
    <div v-if="editModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/40" @click="editModalOpen = false" />
      <div class="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 p-6">
        <div class="h-1 bg-gradient-to-r from-amber-500 to-orange-400 -mx-6 -mt-6 mb-6 rounded-t-2xl" />
        <h2 class="ty-title text-slate-800 mb-4">강의실 수정</h2>
        <div class="space-y-4">
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">강의실명</label>
            <input v-model="editForm.class_name" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">인원</label>
            <input v-model.number="editForm.people_limit" type="number" min="1" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">상태</label>
            <select v-model.number="editForm.status" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2">
              <option :value="1">활성</option>
              <option :value="0">비활성</option>
            </select>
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

    <!-- 등록 모달 -->
    <div v-if="addModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/40" @click="addModalOpen = false" />
      <div class="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 p-6">
        <div class="h-1 bg-gradient-to-r from-emerald-500 to-teal-400 -mx-6 -mt-6 mb-6 rounded-t-2xl" />
        <h2 class="ty-title text-slate-800 mb-4">강의실 등록</h2>
        <div class="space-y-4">
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">강의실명</label>
            <input v-model="addForm.class_name" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="예: 201호" />
          </div>
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">인원</label>
            <input v-model.number="addForm.people_limit" type="number" min="1" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="예: 30" />
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button type="button" class="ty-body rounded-lg border px-4 py-2 hover:bg-slate-50" @click="addModalOpen = false">취소</button>
          <button
            type="button"
            class="ty-body rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
            :disabled="addSaving"
            @click="submitAdd"
          >
            {{ addSaving ? '등록 중...' : '등록' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAdminClassroomStore, type ClassroomRow, type ClassroomDetailRow } from '../../stores/admin/classroom';

const store = useAdminClassroomStore();

const startNum = computed(() => (store.filters.currentPage - 1) * store.filters.pageSize);
const pageBlockSize = 5;
const pageBlockStart = computed(() => Math.floor((store.filters.currentPage - 1) / pageBlockSize) * pageBlockSize + 1);
const pageBlockEnd = computed(() => Math.min(pageBlockStart.value + pageBlockSize - 1, store.totalPages || 1));
const pageNumbers = computed(() => {
  const arr: number[] = [];
  for (let i = pageBlockStart.value; i <= pageBlockEnd.value; i++) arr.push(i);
  return arr;
});

function statusLabel(status: number | undefined) {
  return status === 1 ? '사용중' : status === 0 ? '대기중' : '-';
}

/** 배정 강의 기간: timestamp(ms) 또는 YYYY-MM-DD 문자열을 YYYY.MM.DD 형식으로 변환 */
function formatPeriod(start?: string | number | null, end?: string | number | null): string {
  const fmt = (v: string | number | null | undefined): string => {
    if (v == null || v === '') return '-';
    const n = Number(v);
    if (!Number.isNaN(n) && n > 1e10) {
      return new Date(n).toISOString().slice(0, 10).replace(/-/g, '.');
    }
    const s = String(v).trim();
    if (s.length >= 10) return s.slice(0, 10).replace(/-/g, '.');
    return s || '-';
  };
  const s = fmt(start);
  const e = fmt(end);
  if (s === '-' && e === '-') return '-';
  if (s === '-') return `~ ${e}`;
  if (e === '-') return `${s} ~`;
  return `${s} ~ ${e}`;
}

function statusClass(status: number | undefined) {
  return status === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600';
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
const detailRow = ref<ClassroomRow | null>(null);
const detailList = ref<ClassroomDetailRow[]>([]);

async function openDetail(row: ClassroomRow) {
  detailRow.value = row;
  detailList.value = [];
  detailModalOpen.value = true;
  detailLoading.value = true;
  try {
    const list = await store.fetchDetail(row.class_name);
    detailList.value = list ?? [];
  } finally {
    detailLoading.value = false;
  }
}

const editModalOpen = ref(false);
const editSaving = ref(false);
const editForm = ref({ class_id: 0, class_name: '', people_limit: 0, status: 1 });

function openEdit(row: ClassroomRow) {
  editForm.value = {
    class_id: row.class_id,
    class_name: row.class_name ?? '',
    people_limit: row.people_limit ?? 0,
    status: row.status ?? 1,
  };
  editModalOpen.value = true;
}

async function submitEdit() {
  if (!editForm.value.class_name?.trim()) {
    alert('강의실명을 입력해주세요.');
    return;
  }
  if (editForm.value.people_limit < 1) {
    alert('인원은 1명 이상이어야 합니다.');
    return;
  }
  editSaving.value = true;
  try {
    const { ok } = await store.updateInfo(
      editForm.value.class_id,
      editForm.value.class_name.trim(),
      editForm.value.people_limit,
      editForm.value.status
    );
    if (ok) {
      editModalOpen.value = false;
      await store.fetchList();
      alert('수정되었습니다.');
    } else {
      alert('수정에 실패했습니다.');
    }
  } finally {
    editSaving.value = false;
  }
}

const addModalOpen = ref(false);
const addSaving = ref(false);
const addForm = ref({ class_name: '', people_limit: 30 });

function openAddModal() {
  addForm.value = { class_name: '', people_limit: 30 };
  addModalOpen.value = true;
}

async function submitAdd() {
  if (!addForm.value.class_name?.trim()) {
    alert('강의실명을 입력해주세요.');
    return;
  }
  if (addForm.value.people_limit < 1) {
    alert('인원은 1명 이상이어야 합니다.');
    return;
  }
  addSaving.value = true;
  try {
    const { ok } = await store.insert(addForm.value.class_name.trim(), addForm.value.people_limit);
    if (ok) {
      addModalOpen.value = false;
      await store.fetchList();
      alert('등록되었습니다.');
    } else {
      alert('등록에 실패했습니다.');
    }
  } finally {
    addSaving.value = false;
  }
}

function confirmDelete(row: ClassroomRow) {
  if (!confirm(`"${row.class_name}" 강의실을 삭제(비활성화)하시겠습니까?`)) return;
  (async () => {
    const { ok } = await store.deleteClassroom(row.class_name);
    if (ok) {
      await store.fetchList();
      alert('삭제되었습니다.');
    } else {
      alert('삭제에 실패했습니다.');
    }
  })();
}

onMounted(() => {
  store.fetchList();
});
</script>
