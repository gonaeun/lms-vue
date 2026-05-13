<template>
  <section class="w-full">
    <div v-if="canManage" class="bg-white rounded-2xl shadow-sm p-6">
      <h1 class="ty-title text-slate-800">공지사항 관리</h1>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border p-6" :class="canManage ? 'mt-2' : ''">
      <div class="flex flex-wrap items-center gap-3">
        <select
          v-model="store.filters.searchType"
          class="ty-input border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
        >
          <option value="all">전체</option>
          <option value="title">제목</option>
          <option value="content">내용</option>
        </select>
        <div class="flex-1 min-w-[200px] flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-blue-500/30">
          <input
            v-model.trim="store.filters.sname"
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
          class="ty-body shrink-0 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
          @click="onSearch"
        >
          검색
        </button>
        <button
          type="button"
          class="ty-body shrink-0 rounded-lg border border-blue-600 text-blue-600 px-5 py-2.5 font-medium hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
          :disabled="!canManage"
          @click="openAddModal"
        >
          공지 등록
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
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">제목</th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">작성자</th>
              <th
                class="ty-body text-left py-3 px-4 text-slate-600 font-semibold cursor-pointer hover:bg-sky-100 select-none"
                @click="sortBy('reg_date')"
              >
                등록일 {{ sortIndicator('reg_date') }}
              </th>
              <th
                class="ty-body text-left py-3 px-4 text-slate-600 font-semibold cursor-pointer hover:bg-sky-100 select-none"
                @click="sortBy('view_count')"
              >
                조회수 {{ sortIndicator('view_count') }}
              </th>
              <th class="ty-body text-left py-3 px-4 text-slate-600 font-semibold">관리</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="store.loading" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="6">조회 중...</td>
            </tr>
            <tr v-else-if="store.list.length === 0" class="border-b border-slate-100">
              <td class="ty-body py-4 px-4 text-slate-500" colspan="6">등록된 공지가 없습니다.</td>
            </tr>
            <tr
              v-else
              v-for="(row, index) in store.list"
              :key="row.notice_id"
              class="border-b border-slate-100 hover:bg-slate-50/80"
            >
              <td class="ty-body py-3 px-4 text-slate-700">{{ store.startNum + index + 1 }}</td>
              <td class="ty-body py-3 px-4 font-medium text-slate-800">{{ row.title ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700">{{ row.user ?? row.loginID ?? '-' }}</td>
              <td class="ty-body py-3 px-4 text-slate-700">{{ formatDate(row.reg_date) }}</td>
              <td class="ty-body py-3 px-4 text-slate-700">{{ row.view_count ?? 0 }}</td>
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
                    class="rounded border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                    aria-label="수정"
                    :disabled="!canManage"
                    @click.stop="openEdit(row)"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="rounded border border-slate-200 p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                    aria-label="삭제"
                    :disabled="!canManage"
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
          :disabled="store.loading || store.filters.currentPage >= store.totalPages"
          @click="goPage(store.filters.currentPage + 1)"
        >
          다음
        </button>
      </div>
    </div>

    <!-- 상세 모달 -->
    <div v-if="detailModalOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/40" @click="detailModalOpen = false" />
      <div class="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div class="h-1 bg-gradient-to-r from-blue-600 to-sky-500" />
        <div class="p-6 overflow-y-auto flex-1">
          <h2 class="ty-title text-slate-800 mb-4 border-b border-slate-100 pb-3">공지 상세</h2>
          <div v-if="detailLoading" class="ty-body text-slate-500">불러오는 중...</div>
          <div v-else-if="detail" class="space-y-4">
            <div class="grid grid-cols-[100px_1fr] gap-2 items-start">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">제목</span>
              <span class="ty-body font-medium">{{ detail.title }}</span>
            </div>
            <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">작성자</span>
              <span class="ty-body">{{ detail.user ?? detail.loginID ?? '-' }}</span>
            </div>
            <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">등록일</span>
              <span class="ty-body">{{ formatDate(detail.reg_date) }}</span>
            </div>
            <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">조회수</span>
              <span class="ty-body">{{ detail.view_count ?? 0 }}</span>
            </div>
            <div class="grid grid-cols-[100px_1fr] gap-2 items-start">
              <span class="ty-desc text-slate-500 bg-slate-50 px-3 py-2 rounded">내용</span>
              <div class="ty-body whitespace-pre-wrap">{{ detail.content ?? '-' }}</div>
            </div>
          </div>
          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="ty-body rounded-lg border px-4 py-2 hover:bg-slate-50" @click="detailModalOpen = false">닫기</button>
            <button
              v-if="detail"
              type="button"
              class="ty-body rounded-lg border border-amber-500 text-amber-700 px-4 py-2 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
              :disabled="!canManage"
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
      <div class="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 p-6 max-h-[90vh] overflow-y-auto">
        <div class="h-1 bg-gradient-to-r from-amber-500 to-orange-400 -mx-6 -mt-6 mb-6 rounded-t-2xl" />
        <h2 class="ty-title text-slate-800 mb-4">공지 수정</h2>
        <div class="space-y-4">
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">제목</label>
            <input v-model="editForm.title" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">내용</label>
            <textarea v-model="editForm.content" rows="8" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" />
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
      <div class="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 p-6 max-h-[90vh] overflow-y-auto">
        <div class="h-1 bg-gradient-to-r from-emerald-500 to-teal-400 -mx-6 -mt-6 mb-6 rounded-t-2xl" />
        <h2 class="ty-title text-slate-800 mb-4">공지 등록</h2>
        <div class="space-y-4">
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">제목</label>
            <input v-model="addForm.title" type="text" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="제목을 입력하세요" />
          </div>
          <div>
            <label class="ty-body block mb-1.5 font-medium text-slate-600">내용</label>
            <textarea v-model="addForm.content" rows="8" class="ty-input w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="내용을 입력하세요" />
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
import { useAdminNoticeStore, type NoticeRow } from '../../stores/admin/notice';
import { useAuthStore } from '../../stores/auth';

const store = useAdminNoticeStore();
const auth = useAuthStore();

auth.restore();

const canManage = computed(() => auth.user?.userType === 'A');

const pageBlockSize = 5;
const pageBlockStart = computed(() => Math.floor((store.filters.currentPage - 1) / pageBlockSize) * pageBlockSize + 1);
const pageBlockEnd = computed(() => Math.min(pageBlockStart.value + pageBlockSize - 1, store.totalPages || 1));
const pageNumbers = computed(() => {
  const arr: number[] = [];
  for (let i = pageBlockStart.value; i <= pageBlockEnd.value; i++) arr.push(i);
  return arr;
});

function formatDate(val: string | number | null | undefined): string {
  if (val == null) return '-';
  const d = typeof val === 'number' ? new Date(val) : new Date(String(val));
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('ko-KR');
}

function sortBy(column: 'reg_date' | 'view_count') {
  store.setSort(column);
  store.fetchList();
}

function sortIndicator(column: string): string {
  if (store.filters.orderBy !== column) return '';
  return store.filters.orderDir === 'asc' ? '▲' : '▼';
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
const detail = ref<NoticeRow | null>(null);

async function openDetail(row: NoticeRow) {
  detail.value = null;
  detailModalOpen.value = true;
  detailLoading.value = true;
  try {
    const d = await store.fetchDetail(row.notice_id);
    detail.value = d ?? null;
    if (d) {
      await store.updateViewCount(row.notice_id);
      // 화면에 조회수 반영
      detail.value = { ...d, view_count: (d.view_count ?? 0) + 1 };
    }
  } finally {
    detailLoading.value = false;
  }
}

function openEditFromDetail() {
  if (!canManage.value) return;
  if (!detail.value) return;
  detailModalOpen.value = false;
  openEdit(detail.value);
}

const editModalOpen = ref(false);
const editSaving = ref(false);
const editForm = ref({ notice_id: 0, title: '', content: '' });

function openEdit(row: NoticeRow) {
  if (!canManage.value) return;
  editForm.value = {
    notice_id: row.notice_id,
    title: row.title ?? '',
    content: row.content ?? '',
  };
  editModalOpen.value = true;
}

async function submitEdit() {
  if (!canManage.value) return;
  if (!editForm.value.title?.trim()) {
    alert('제목을 입력해주세요.');
    return;
  }
  editSaving.value = true;
  try {
    const { ok, result } = await store.updateNotice(
      editForm.value.notice_id,
      editForm.value.title.trim(),
      editForm.value.content
    );
    if (ok && result === 'success') {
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

const addModalOpen = ref(false);
const addSaving = ref(false);
const addForm = ref({ title: '', content: '' });

function openAddModal() {
  if (!canManage.value) return;
  addForm.value = { title: '', content: '' };
  addModalOpen.value = true;
}

async function submitAdd() {
  if (!canManage.value) return;
  if (!addForm.value.title?.trim()) {
    alert('제목을 입력해주세요.');
    return;
  }
  addSaving.value = true;
  try {
    const { ok, result } = await store.insertNotice(addForm.value.title.trim(), addForm.value.content);
    if (ok && result === 'success') {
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

function confirmDelete(row: NoticeRow) {
  if (!canManage.value) return;
  if (!confirm(`"${row.title}" 공지를 삭제하시겠습니까?`)) return;
  (async () => {
    const { ok, result } = await store.deleteNotice(row.notice_id);
    if (ok && result === 'success') {
      await store.fetchList();
      detail.value = null;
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
