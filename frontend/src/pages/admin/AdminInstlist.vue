<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useInstructorStore } from '../../stores/admin/instructor';
import InstructorDetailModal from './modal/InstructorDetailModal.vue';
import InstructorRegisterModal from './modal/InstructorRegisterModal.vue';
import { onBeforeUnmount } from 'vue';

const store = useInstructorStore();

const toast = ref({ open: false, message: '', type: 'success' as 'success' | 'error' });
let toastTimer: number | null = null;

function showToast(message: string, type: 'success' | 'error' = 'success') {
  toast.value = { open: true, message, type };
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.value.open = false;
  }, 2000);
}

function onRegisterClose(payload?: { copied?: boolean }) {
  registerOpen.value = false;
  registerResult.value = null;

  if (payload?.copied) {
    showToast('복사되었습니다.', 'success');
  }
}

onBeforeUnmount(() => {
  if (toastTimer) window.clearTimeout(toastTimer);
});

/** 학생 목록과 동일한 filters 구조 */
const filters = reactive({
  currentPage: 1,
  pageSize: 10,
  searchType: 'all' as 'all' | 'name' | 'regdate', // UI는 student와 동일하게
  sname: '',
  statusFilter: '' as '' | 'R' | 'D' | 'Q' | 'W',
});

/** placeholder */
const searchPlaceholder = computed(() => {
  if (filters.searchType === 'name') return '이름';
  if (filters.searchType === 'regdate') return 'YYYY-MM-DD';
  return '이름/아이디/전화번호';
});

/** 페이지 번호(블록 5개) */
const pageNumbers = computed(() => store.pageNumbers);

/** 모달 관련 */
const detailOpen = ref(false);
const selectedLoginId = ref<string>('');
const detailLoading = ref(false);
const coursesLoading = ref(false);
const saving = ref(false);
const registerOpen = ref(false);
const registerLoading = ref(false);
const registerSending = ref(false);
const newId = ref('');
const registerResult = ref<{ loginId: string; tempPassword: string } | null>(null);

onMounted(() => {
  fetchList();
});

async function fetchList() {
  await store.fetchList({
    currentPage: filters.currentPage,
    pageSize: filters.pageSize,
    sname: filters.sname,
    // 백엔드 searchType은 all|name|regdate를 그대로 받는다고 가정(학생과 동일)
    searchType: filters.searchType as any,
    statusFilter: filters.statusFilter as any,
  });
}

function onSearch() {
  filters.currentPage = 1;
  fetchList();
}

function onChangePageSize() {
  filters.currentPage = 1;
  fetchList();
}

function goPage(p: number) {
  filters.currentPage = p;
  fetchList();
}

function onRowClick(loginId: string) {
  openDetail(loginId);
}

/** 상세 열기 (부모에서 fetch 후 모달에 props 전달) */
async function openDetail(loginId: string) {
  selectedLoginId.value = loginId;
  detailOpen.value = true;

  detailLoading.value = true;
  coursesLoading.value = true;

  try {
    await store.fetchDetail(loginId);
  } finally {
    detailLoading.value = false;
  }

  try {
    await store.fetchCourses(loginId);
  } finally {
    coursesLoading.value = false;
  }

  // eval은 실패해도 모달은 열려있게
  try {
    await store.fetchEval(loginId);
  } catch (e) {
    console.warn('fetchEval failed', e);
  }
}

async function onSaveAll(payload: { status: 'W' | 'R' | 'Q' | 'D'; evalText: string }) {
  if (!selectedLoginId.value) return;

  saving.value = true;
  try {
    await store.updateStatus(selectedLoginId.value, payload.status);
    await store.saveEval(selectedLoginId.value, payload.evalText);

    await fetchList();
    detailOpen.value = false;
  } catch (e) {
    console.error('save failed', e);
    alert('저장에 실패했습니다.');
  } finally {
    saving.value = false;
  }
}

/** 날짜 포맷(학생 목록처럼) */
function formatDate(v?: string | number) {
  if (v === null || v === undefined) return '-';

  // 숫자/숫자 문자열이면 timestamp로 처리
  const n = typeof v === 'number' ? v : Number(String(v).trim());
  if (!Number.isNaN(n) && String(v).trim() !== '') {
    const d = new Date(n);
    if (!Number.isNaN(d.getTime())) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
  }

  // 이미 문자열 날짜면 그대로
  const s = String(v).trim();
  return s.length ? s : '-';
}

/** 상태 라벨/배지 (학생과 동일 스타일) */
function statusLabel(s?: string) {
  if (s === 'W') return '등록 중';
  if (s === 'R') return '재직';
  if (s === 'Q') return '휴직';
  if (s === 'D') return '퇴사';
  return '-';
}

function statusPillClass(s?: string) {
  if (s === 'W') return 'bg-indigo-100 text-indigo-700';
  if (s === 'R') return 'bg-green-100 text-green-700';
  if (s === 'D') return 'bg-red-100 text-red-700';
  if (s === 'Q') return 'bg-yellow-100 text-yellow-700';
  return 'bg-slate-100 text-slate-600';
}

function parseRegisterMessage(msg: string): { id: string; tempPw: string } | null {
  const m = msg.match(/아이디\s*:\s*\[([^\]]+)\].*임시비밀번호\s*:\s*\[([^\]]+)\]/);
  if (!m) return null;
  return { id: m[1], tempPw: m[2] };
}

async function onClickRegister() {
  registerLoading.value = true;
  try {
    const id = await store.fetchRegisterId();
    if (!id) throw new Error('empty id');
    newId.value = id;
    registerResult.value = null;
    registerOpen.value = true;
  } catch (e) {
    console.error('register id failed', e);
    alert('ID를 받아오지 못했습니다.');
  } finally {
    registerLoading.value = false;
  }
}

async function onSendRegisterEmail(payload: { email: string }) {
  if (!newId.value) return;
  registerSending.value = true;
  try {
    const msg = await store.sendRegisterEmail(newId.value, payload.email);
    const parsed = parseRegisterMessage(msg);
    if (parsed) {
      registerResult.value = { loginId: parsed.id, tempPassword: parsed.tempPw };
    } else {
      alert(msg || '메일 발송 완료');
    }
  } catch (e) {
    console.error('register email failed', e);
    alert('서버 통신 중 오류 발생');
  } finally {
    registerSending.value = false;
  }
}
</script>

<template>
  <section class="w-full">
    <!-- Header -->

    <!-- Search -->
    <div class="bg-white rounded-2xl mt-2">
      <div class="flex flex-wrap items-end gap-3">
        <div class="min-w-[180px]">
          <label class="ty-body block mb-1">검색 조건</label>
          <select v-model="filters.searchType" class="ty-input w-full border rounded-lg px-3 py-2">
            <option value="all">전체</option>
            <option value="name">이름</option>
            <option value="regdate">가입일(YYYY-MM-DD)</option>
          </select>
        </div>

        <div class="min-w-[260px] flex-1">
          <label class="ty-body block mb-1">검색</label>
          <input
            v-model.trim="filters.sname"
            class="ty-input w-full border rounded-lg px-3 py-2"
            type="text"
            :placeholder="searchPlaceholder"
            @keyup.enter="onSearch"
          />
        </div>

        <div class="min-w-[180px]">
          <label class="ty-body block mb-1">상태</label>
          <select
            v-model="filters.statusFilter"
            class="ty-input w-full border rounded-lg px-3 py-2"
          >
            <option value="">전체</option>
            <option value="W">등록 중</option>
            <option value="R">재직</option>
            <option value="Q">휴직</option>
            <option value="D">퇴사</option>
          </select>
        </div>

        <div class="flex gap-2">
          <button
            class="ty-body px-4 py-2 rounded-lg border"
            type="button"
            :disabled="store.loading"
            @click="onSearch"
          >
            조회
          </button>
        
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p class="ty-desc">* 검색 조건이 “가입일”이면 YYYY-MM-DD 형식으로 입력하세요.</p>
        <button
          class="ty-body rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          type="button"
          :disabled="registerLoading"
          @click="onClickRegister"
        >
          {{ registerLoading ? 'ID 생성 중...' : '강사 등록' }}
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6">
      <div class="flex items-center justify-between gap-2">
        <p class="ty-desc">
          총 {{ store.totalCount }}건
          <span class="ty-desc" v-if="store.totalPages">
            ({{ filters.currentPage }} / {{ store.totalPages }}p)</span
          >
        </p>

        <div class="flex items-center gap-2">
          <label class="ty-body">페이지 크기</label>
          <select
            v-model.number="filters.pageSize"
            class="ty-input border rounded-lg px-3 py-2"
            :disabled="store.loading"
            @change="onChangePageSize"
          >
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <div class="mt-4 overflow-x-auto">
        <table class="w-full border-collapse">
          <thead class="bg-gray-50">
            <tr class="border-b">
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">아이디</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">이름</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">휴대전화</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">가입일자</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">상태</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="store.loading" class="border-b">
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="5">조회 중...</td>
            </tr>

            <tr v-else-if="store.list.length === 0" class="border-b">
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="5">
                조회 결과가 없습니다.
              </td>
            </tr>

            <tr
              v-else
              v-for="row in store.list"
              :key="row.loginId"
              class="border-b odd:bg-white even:bg-gray-50/40 hover:bg-blue-50 transition-colors cursor-pointer focus-within:bg-blue-50"
              role="button"
              tabindex="0"
              @click="onRowClick(row.loginId)"
              @keyup.enter="onRowClick(row.loginId)"
            >
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.loginId }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.name }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.phone || '-' }}</td>

              <!-- ✅ 강사는 regDate가 timestamp로 오는 경우가 있어서 formatDate만 잘 쓰면 됨 -->
              <td class="ty-body text-center py-3 px-4 text-gray-700">
                {{ formatDate(row.regDate ?? (row as any).reg_date) }}
              </td>

              <td class="ty-body text-center py-3 px-4">
                <span
                  class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                  :class="statusPillClass(row.status)"
                >
                  {{ statusLabel(row.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="mt-6 flex items-center justify-center gap-2">
        <button
          class="ty-body px-3 py-2 rounded-lg border"
          type="button"
          :disabled="store.loading || filters.currentPage <= 1"
          @click="goPage(filters.currentPage - 1)"
        >
          이전
        </button>

        <button
          v-for="p in pageNumbers"
          :key="p"
          class="ty-body px-3 py-2 rounded-lg border"
          type="button"
          :disabled="store.loading || p === filters.currentPage"
          :class="p === filters.currentPage ? 'bg-gray-100 font-semibold cursor-default' : ''"
          @click="p !== filters.currentPage && goPage(p)"
        >
          {{ p }}
        </button>

        <button
          class="ty-body px-3 py-2 rounded-lg border"
          type="button"
          :disabled="store.loading || filters.currentPage >= (store.totalPages || 1)"
          @click="goPage(filters.currentPage + 1)"
        >
          다음
        </button>
      </div>
    </div>
  </section>

  <!-- 모달 -->
  <InstructorDetailModal
    :open="detailOpen"
    :detail="store.detail"
    :loading="detailLoading"
    :saving="saving"
    :courses="store.courses"
    :coursesLoading="coursesLoading"
    :evalText="store.evalText"
    @close="detailOpen = false"
    @save-all="onSaveAll"
  />

  <InstructorRegisterModal
    :open="registerOpen"
    :new-id="newId"
    :sending="registerSending"
    :result="registerResult"
    @close="onRegisterClose"
    @send="onSendRegisterEmail"
  />

  <!-- Toast -->
  <div v-if="toast.open" class="fixed bottom-6 right-6 z-[200]">
    <div
      :class="[
        'rounded-lg px-4 py-3 shadow-lg text-sm text-white',
        toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600',
      ]"
    >
      {{ toast.message }}
    </div>
  </div>
</template>
