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
          <select v-model="filters.statusFilter" class="ty-input w-full border rounded-lg px-3 py-2">
            <option value="">전체</option>
            <option value="R">등록</option>
            <option value="D">유예</option>
            <option value="Q">탈퇴</option>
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
        <p class="ty-desc">
          * 검색 조건이 “가입일”이면 YYYY-MM-DD 형식으로 입력하세요.
        </p>
        <p v-if="store.error" class="ty-desc">
          {{ store.error }}
        </p>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6">
      <div class="flex items-center justify-between gap-2">
        <p class="ty-desc">
          총 {{ store.totalCount }}건
          <span class="ty-desc" v-if="store.totalPages"> ({{ filters.currentPage }} / {{ store.totalPages }}p)</span>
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
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="5">
                조회 중...
              </td>
            </tr>

            <tr v-else-if="store.list.length === 0" class="border-b">
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="5">
                조회 결과가 없습니다.
              </td>
            </tr>

            <tr
              v-else
              v-for="row in store.list"
              :key="row.loginID"
              class="
                border-b
                odd:bg-white even:bg-gray-50/40
                hover:bg-blue-50
                transition-colors
                cursor-pointer
                focus-within:bg-blue-50
              "
              role="button"
              tabindex="0"
              @click="onRowClick(row.loginID)"
              @keyup.enter="onRowClick(row.loginID)"
            >
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.loginID }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.name }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.phone }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-700">{{ formatDate(row.reg_date) }}</td>

              <!-- 상태 배지 -->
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

      <!-- Pagination (pages + block numbers) -->
      <div class="mt-6 flex items-center justify-center gap-2">

        <!-- 이전 페이지 -->
        <button
          class="ty-body px-3 py-2 rounded-lg border"
          type="button"
          :disabled="store.loading || filters.currentPage <= 1"
          @click="goPage(filters.currentPage - 1)"
        >
          이전
        </button>

        <!-- 페이지 번호(블록 5개) -->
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

        <!-- 다음 페이지 -->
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
  <StudentDetailModal
    :open="detailOpen"
    :detail="detail"
    :loading="detailLoading"
    :saving="saving"
    :courses="courses"
    :coursesLoading="coursesLoading"
    @close="detailOpen = false"
    @save="handleSaveStatus"
    @download-resume="downloadResume"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { API_BASE } from '../../lib/api';
import { useAdminStudentStore, StudentDetail, StudentStatus, StudentCourseRow } from '../../stores/admin/student';
import StudentDetailModal from './modal/StudentDetailModal.vue';

const store = useAdminStudentStore();
const filters = computed(() => store.filters);

const searchPlaceholder = computed(() => {
  return filters.value.searchType === 'regdate' ? '예) 2026-02-05' : '이름/아이디/전화번호';
});

const pageBlockSize = 5;

const pageBlockStart = computed(() => {
  const cp = filters.value.currentPage;
  return Math.floor((cp - 1) / pageBlockSize) * pageBlockSize + 1;
});

const pageBlockEnd = computed(() => {
  const end = pageBlockStart.value + pageBlockSize - 1;
  return Math.min(end, store.totalPages || 1);
});

const pageNumbers = computed(() => {
  const start = pageBlockStart.value;
  const end = pageBlockEnd.value;
  const arr: number[] = [];
  for (let i = start; i <= end; i++) arr.push(i);
  return arr;
});

// detail 모달
const detailOpen = ref(false);
const detail = ref<StudentDetail | null>(null);
const detailLoading = ref(false);

const courses = ref<StudentCourseRow[]>([]);
const coursesLoading = ref(false);

const saving = ref(false);

async function handleSaveStatus(status: StudentStatus) {
  if (!detail.value) return;

  try {
    saving.value = true;
    const res = await store.updateStatus(detail.value.loginID, status);

    if (res?.result === 'SUCCESS') {
      alert('상태가 저장 되었습니다.');
      detailOpen.value = false;
      await store.fetchList();
    } else {
      alert(res?.message || '상태 저장에 실패했습니다.');
    }
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  store.fetchList();
});

function onSearch() {
  store.setPage(1);
  store.fetchList();
}

function onChangePageSize() {
  // 페이지 사이즈 바꾸면 보통 1페이지로
  store.setPage(1);
  store.fetchList();
}

function goPage(page: number) {
  // totalPages가 아직 계산 전(0)이면, 일단 요청은 보내되 currentPage만 1 이상으로 유지
  const max = store.totalPages;

  let next = Math.max(1, page);
  if (max && max > 0) {
    next = Math.min(next, max);
  }

  store.setPage(next);
  store.fetchList();
}

async function onRowClick(loginID: string) {
  detailOpen.value = true;

  detailLoading.value = true;
  coursesLoading.value = true;

  // 모달 열 때 이전 데이터 잔상 방지
  detail.value = null;
  courses.value = [];

  try {
    // 1) 상세
    detail.value = await store.fetchDetail(loginID);

    // 2) 수강내역 (상세가 성공했을 때만)
    courses.value = await store.fetchCourses(loginID);
  } catch (e) {
    console.error(e);
    // 필요하면 사용자 알림 추가 가능
  } finally {
    detailLoading.value = false;
    coursesLoading.value = false;
  }
}

function statusLabel(status: string) {
  if (status === 'R') return '등록';
  if (status === 'D') return '유예';
  if (status === 'Q') return '탈퇴';
  return '-';
}

function formatDate(raw: string | number) {
  if (raw === null || raw === undefined || raw === '') return '-';

  // 1) 숫자(또는 숫자 문자열)면: timestamp(ms)로 간주
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isNaN(num) && num > 1000000000000) {
    const d = new Date(num);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // 2) 이미 "YYYY-MM-DD..." 문자열이면 앞 10자리
  const s = String(raw);
  if (s.length >= 10) return s.substring(0, 10);
  return s;
}

// 파일 다운로드
function downloadResume() {
  const loginID = detail.value?.loginID;
  if (!loginID) return;

  window.location.href =
    `${API_BASE}/api/admin/stu/resumeDownload?loginID=${encodeURIComponent(loginID)}`;
}

function statusPillClass(status: string) {
  switch (status) {
    case 'R': // 등록
      return 'bg-green-100 text-green-700';
    case 'D': // 유예
      return 'bg-yellow-100 text-yellow-700';
    case 'Q': // 탈퇴
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}
</script>