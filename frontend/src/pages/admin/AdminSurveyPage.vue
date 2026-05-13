<template>
  <section class="w-full">
    <!-- Header -->

    <!-- Search -->
    <div class="bg-white rounded-2xl mt-2 p-4 border">
      <div class="flex flex-wrap items-end gap-3">
        <div class="min-w-[240px] flex-1">
          <label class="ty-body block mb-1">제목</label>
          <input
            v-model.trim="filters.title"
            class="ty-input w-full border rounded-lg px-3 py-2"
            type="text"
            placeholder="제목 검색"
            @keyup.enter="onSearch"
          />
        </div>

        <div class="min-w-[180px]">
          <label class="ty-body block mb-1">작성일(시작)</label>
          <input v-model="filters.from_date" class="ty-input w-full border rounded-lg px-3 py-2" type="date" />
        </div>

        <div class="min-w-[180px]">
          <label class="ty-body block mb-1">작성일(끝)</label>
          <input v-model="filters.to_date" class="ty-input w-full border rounded-lg px-3 py-2" type="date" />
        </div>

        <div class="flex gap-2">
          <button class="ty-body px-4 py-2 rounded-lg border" type="button" :disabled="store.loading" @click="onSearch">
            조회
          </button>

        </div>
      </div>

      <div class="mt-3 flex items-center justify-between gap-2">
        <p class="ty-desc">* 작성일 검색은 from/to를 선택하세요.</p>

        <!-- ✅ 강사/관리자만 노출 -->
        <button
          v-if="isStaff"
          class="ty-body rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          type="button"
          :disabled="store.loading || modalLoading"
          @click="openRegister"
        >
          {{ modalLoading ? '준비 중...' : '설문 등록' }}
        </button>
      </div>
    </div>

    <!-- Error -->
    <div v-if="store.error" class="bg-white rounded-2xl mt-4 border p-4">
      <p class="ty-body">{{ store.error }}</p>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-2xl shadow-sm border p-6 mt-6">
      <div class="flex items-center justify-between gap-2">
        <p class="ty-desc">
          총 {{ store.totalCnt }}건
          <span class="ty-desc" v-if="store.totalCnt"> ({{ filters.currentPage }} / {{ totalPages }}p)</span>
        </p>

        <div class="flex items-center gap-2">
          <label class="ty-body">페이지 크기</label>
          <select
            v-model.number="filters.pageSize"
            class="ty-input border rounded-lg px-3 py-2"
            :disabled="store.loading"
            @change="onChangePageSize"
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="20">20</option>
          </select>
        </div>
      </div>

      <div class="mt-4 overflow-x-auto">
        <table class="w-full border-collapse">
          <thead class="bg-gray-50">
            <tr class="border-b">
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">설문번호</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">설문제목</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">작성일</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">조회수</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">사용여부</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">작성자</th>
              <th class="ty-desc text-center py-3 px-4 font-semibold text-gray-700">
                {{ isStaff ? '통계' : '응답여부' }}
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="store.loading" class="border-b">
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="7">조회 중...</td>
            </tr>

            <tr v-else-if="store.list.length === 0" class="border-b">
              <td class="ty-body py-6 px-4 text-center text-gray-500" colspan="7">조회 결과가 없습니다.</td>
            </tr>

            <tr
              v-else
              v-for="row in store.list"
              :key="String(row.surveyId)"
              :class="[
                'border-b odd:bg-white even:bg-gray-50/40 transition-colors',
                isStudent ? 'hover:bg-blue-50 cursor-pointer' : ''
              ]"
              @click="isStudent && onRowClick(row)"
            >
              <td class="ty-body text-center py-3 px-4 text-gray-900">{{ row.surveyId }}</td>

              <!-- ✅ 제목: staff면 클릭해서 관리모달, student면 그냥 텍스트 -->
              <td class="ty-body text-center py-3 px-4 text-gray-900">
                <button
                  v-if="isStaff"
                  type="button"
                  class="ty-body underline underline-offset-2 text-slate-800 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
                  @click.stop="openManage(row)"
                >
                  {{ row.title }}
                </button>
                <span v-else>{{ row.title }}</span>
              </td>

              <td class="ty-body text-center py-3 px-4 text-gray-700">{{ row.createdAt }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-700">{{ row.viewCount }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-700">{{ row.useYn }}</td>
              <td class="ty-body text-center py-3 px-4 text-gray-700">{{ row.loginId }}</td>

              <!-- ✅ 마지막 컬럼: staff=통계 버튼 / student=완료미완료 -->
              <td class="ty-body text-center py-3 px-4">
                <button
                  v-if="isStaff"
                  class="ty-body px-3 py-1 rounded-lg border hover:bg-slate-50 hover:text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  type="button"
                  @click.stop="goResult(row.surveyId)"
                >
                  통계
                </button>

                <span
                  v-else
                  class="ty-body inline-flex items-center rounded-full border px-3 py-1"
                  :class="row.responseYn === 'Y' ? 'bg-gray-100' : 'bg-blue-50'"
                >
                  {{ row.responseYn === 'Y' ? '완료' : '미완료' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination (block 5) -->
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
          :disabled="store.loading || filters.currentPage >= totalPages"
          @click="goPage(filters.currentPage + 1)"
        >
          다음
        </button>
      </div>
    </div>
  </section>

  <!-- ✅ 등록 모달: staff만 -->
  <SurveyRegisterModal
    v-if="isStaff"
    :open="registerOpen"
    :login-id="authLoginId"
    :courses="store.courses"
    :saving="saving"
    @close="registerOpen = false"
    @save="onRegisterSave"
  />

  <!-- ✅ 수정/삭제 모달 (강사/관리자) -->
  <SurveyManageModal
    v-if="isStaff"
    :open="manageOpen"
    :survey="selectedSurvey"
    :saving="manageSaving"
    @close="closeManage"
    @update="onUpdateSurvey"
    @delete="onDeleteSurvey"
  />

  <!-- ✅ 학생 설문 응답 모달 -->
  <SurveyResponseModal
    v-if="isStudent"
    :open="responseOpen"
    :survey="selectedForResponse"
    :saving="responseSaving"
    @close="closeResponse"
    @submit="onSubmitResponse"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import SurveyRegisterModal from './modal/SurveyRegisterModal.vue';
import SurveyManageModal from './modal/SurveyManageModal.vue';
import SurveyResponseModal from './modal/SurveyResponseModal.vue';
import { useAuthStore } from '../../stores/auth';
import { useAdminSurveyStore, type QuestionType, type SurveyRow } from '../../stores/admin/survey';

const router = useRouter();
const store = useAdminSurveyStore();

const auth = useAuthStore();
auth.restore();

const role = computed(() => auth.user?.userType ?? ''); // 'A' | 'I' | 'S'
const isStudent = computed(() => role.value === 'S');
const isStaff = computed(() => role.value === 'A' || role.value === 'I');

const authLoginId = computed(() => auth.user?.loginId ?? '');

const filters = reactive({
  currentPage: 1,
  pageSize: 5,
  title: '',
  from_date: '',
  to_date: '',
});

const totalPages = computed(() => {
  const t = Math.ceil((store.totalCnt || 0) / (filters.pageSize || 5));
  return t <= 0 ? 1 : t;
});

const pageNumbers = computed(() => {
  const block = 5;
  const cur = filters.currentPage;
  const total = totalPages.value;
  const start = Math.floor((cur - 1) / block) * block + 1;
  const end = Math.min(start + block - 1, total);

  const arr: number[] = [];
  for (let i = start; i <= end; i++) arr.push(i);
  return arr;
});

onMounted(async () => {
  await fetchList();
});

async function fetchList() {
  await store.fetchSurveyList({
    title: filters.title,
    from_date: filters.from_date,
    to_date: filters.to_date,
    currentPage: filters.currentPage,
    pageSize: filters.pageSize,
  });
}

async function onSearch() {
  filters.currentPage = 1;
  await fetchList();
}

async function onChangePageSize() {
  filters.currentPage = 1;
  await fetchList();
}

async function goPage(p: number) {
  if (p < 1 || p > totalPages.value) return;
  filters.currentPage = p;
  await fetchList();
}

function goResult(surveyId: string | number) {
  router.push(`/survey/survey/result/${surveyId}`);
}

/** ✅ 학생: 행 클릭 (미응답이면 모달 오픈, 완료면 안내) */
const responseOpen = ref(false);
const selectedForResponse = ref<SurveyRow | null>(null);
const responseSaving = ref(false);

function closeResponse() {
  responseOpen.value = false;
  selectedForResponse.value = null;
}

async function onRowClick(row: SurveyRow) {
  if (!isStudent.value) return;

  // 목록에서 완료면 바로 안내
  if (row.responseYn === 'Y') {
    alert('이미 설문을 완료했습니다.');
    return;
  }

  // JSP 흐름처럼: 상세에서 alreadyResponded가 true면 막아야 하는데
  // 현재 store.fetchSurveyDetail은 res.data를 return하지 않는 구조일 수 있어서
  // 최소 동작: 문항 로딩만 하고 모달 오픈
  await store.fetchSurveyDetail(row.surveyId);

  selectedForResponse.value = row;
  responseOpen.value = true;
}

/** ✅ 학생: 제출 (문항별 개별 저장) */
async function onSubmitResponse(payload: {
  surveyId: string | number;
  answers: Array<{
    questionId: string | number;
    type: 'score' | 'text';
    scoreValue?: number;
    textValue?: string;
  }>;
}) {
  responseSaving.value = true;
  try {
    // JSP가 courseId=1 임시로 쓰고 있음
    const courseId = 1;

    const results = await Promise.all(
      payload.answers.map((a) =>
        store.saveSurveyResponse({
          action: 'I',
          surveyId: payload.surveyId,
          questionId: a.questionId,
          courseId,
          scoreValue: a.type === 'score' ? (a.scoreValue ?? '') : '',
          textValue: a.type === 'text' ? (a.textValue ?? '') : '',
        })
      )
    );

    const failed = results.filter((r) => String(r?.resultMsg ?? '').toUpperCase() !== 'SUCCESS');
    if (failed.length > 0) {
      alert('응답 저장 중 오류가 발생했습니다.');
      return;
    }

    alert('응답이 저장되었습니다.');
    closeResponse();
    await fetchList(); // responseYn 갱신
  } catch (e) {
    console.error(e);
    alert('제출 중 오류가 발생했습니다.');
  } finally {
    responseSaving.value = false;
  }
}

/** ✅ 등록 모달 로직 (staff) */
const registerOpen = ref(false);
const modalLoading = ref(false);
const saving = ref(false);

async function openRegister() {
  if (!isStaff.value) return;

  modalLoading.value = true;
  try {
    await store.fetchActiveCourses();
    registerOpen.value = true;
  } finally {
    modalLoading.value = false;
  }
}

async function onRegisterSave(payload: {
  loginId: string;
  title: string;
  courseId: string | number;
  questionContents: string[];
  questionTypes: QuestionType[];
}) {
  saving.value = true;
  try {
    const result = await store.saveSurvey({
      action: 'I',
      loginId: payload.loginId,
      title: payload.title,
      courseId: payload.courseId,
      useYn: 'Y',
      questionContents: payload.questionContents,
      questionTypes: payload.questionTypes,
    });

    const ok = String(result?.resultMsg ?? '').toUpperCase() === 'SUCCESS' || String(result?.result ?? '').toUpperCase() === 'SUCCESS';

    if (ok) {
      alert('저장 되었습니다.');
      registerOpen.value = false;
      filters.currentPage = 1;
      await fetchList();
    } else {
      alert(result?.resultMsg ?? '저장 실패');
    }
  } catch (e) {
    console.error('save failed', e);
    alert('저장 중 오류가 발생했습니다.');
  } finally {
    saving.value = false;
  }
}

/** ✅ 설문 수정/삭제 모달 (staff) */
const manageOpen = ref(false);
const selectedSurvey = ref<SurveyRow | null>(null);
const manageSaving = ref(false);

function openManage(row: SurveyRow) {
  if (!isStaff.value) return;
  selectedSurvey.value = row;
  manageOpen.value = true;
}

function closeManage() {
  manageOpen.value = false;
  selectedSurvey.value = null;
}

function isOkResult(res: any) {
  const r = String(res?.result ?? '').toUpperCase();
  if (r === 'SUCCESS' || r === 'OK') return true;

  const msg = String(res?.resultMsg ?? '').toUpperCase();
  return msg === 'SUCCESS' || msg === 'UPDATED' || msg === 'DELETED' || msg === 'OK';
}

async function onUpdateSurvey(payload: {
  surveyId: string | number;
  loginId: string;
  title: string;
  courseId: string | number;
  useYn: 'Y' | 'N';
  questionContents: string[];
  questionTypes: QuestionType[];
}) {
  manageSaving.value = true;
  try {
    const result = await store.saveSurvey({
      action: 'U',
      surveyId: payload.surveyId,
      loginId: payload.loginId,
      title: payload.title,
      courseId: payload.courseId,
      useYn: payload.useYn,
      questionContents: payload.questionContents,
      questionTypes: payload.questionTypes,
    });

    if (isOkResult(result)) {
      alert('수정 되었습니다.');
      closeManage();
      await fetchList();
    } else {
      alert(result?.resultMsg ?? '수정 실패');
    }
  } catch (e) {
    console.error(e);
    alert('수정 중 오류가 발생했습니다.');
  } finally {
    manageSaving.value = false;
  }
}

async function onDeleteSurvey(surveyId: string | number) {
  if (!confirm('삭제하시겠습니까?')) return;

  manageSaving.value = true;
  try {
    const result = await store.deleteSurvey({ action: 'D', surveyId });

    if (isOkResult(result)) {
      alert(result?.resultMsg ?? '삭제 되었습니다.');

      if (store.list.length === 1 && filters.currentPage > 1) {
        filters.currentPage -= 1;
      }

      closeManage();
      await fetchList();
    } else {
      alert(result?.resultMsg ?? result?.errorMsg ?? '삭제 실패');
    }
  } catch (e) {
    console.error(e);
    alert('삭제 중 오류가 발생했습니다.');
  } finally {
    manageSaving.value = false;
  }
}
</script>