<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { StudentDetail, StudentStatus, StudentCourseRow } from '../../../stores/admin/student';

const props = defineProps<{
  open: boolean;
  detail: StudentDetail | null;
  loading?: boolean;
  saving?: boolean;

  courses?: StudentCourseRow[];
  coursesLoading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', status: StudentStatus): void;
  (e: 'download-resume'): void;
}>();

/** 모달 닫기 */
const onBackdrop = () => emit('close');

/** ESC 닫기 */
const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  }
};

/** ✅ open/close 시 keydown + body scroll lock */
watch(
  () => props.open,
  (v) => {
    if (v) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeydown);
    } else {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeydown);
    }
  },
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKeydown);
});

/** ✅ 상태 select (detail 바뀌면 초기화) */
const selectedStatus = ref<StudentStatus>('R');

watch(
  () => props.detail,
  (d) => {
    if (!d) return;
    selectedStatus.value = (d.status || 'R') as StudentStatus;
  },
  { immediate: true },
);

const canSave = computed(() => {
  if (!props.detail) return false;
  if (props.loading) return false;
  if (props.saving) return false;
  return selectedStatus.value !== props.detail.status;
});

/** 저장 클릭 */
function onClickSave() {
  if (!props.detail) return;

  // 변경 없으면 막기
  if (selectedStatus.value === props.detail.status) return;

  const ok = window.confirm('수정 하시겠습니까?');
  if (!ok) return;

  emit('save', selectedStatus.value);
}

/** 값 출력 보정 */
function safe(v: unknown) {
  const s = String(v ?? '').trim();
  return s.length ? s : '-';
}

/** 이미지 출력 실패 시 */

const imgFailed = ref(false);

const profileSrc = computed(() => props.detail?.profileUrl ?? ''); // store에서 만든 URL 쓰는 경우
const profileFallback = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">
    <rect width="100%" height="100%" fill="#e2e8f0"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      fill="#64748b" font-size="14">사진 없음</text>
  </svg>
`);

watch(profileSrc, () => {
  imgFailed.value = false;
});
</script>

<template>
  <teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100]">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" @click="onBackdrop" />

      <!-- wrapper -->
      <div class="relative z-10 flex h-full items-center justify-center p-4">
        <!-- modal box: ✅ max height + column -->
        <div
          class="w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <!-- header -->
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <h2 class="ty-title">학생 정보</h2>
            <button
              type="button"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              @click="onBackdrop"
            >
              X
            </button>
          </div>

          <!-- body: ✅ only body scroll -->
          <div class="flex-1 overflow-y-auto px-6 py-5">
            <p v-if="loading" class="ty-body">불러오는 중...</p>

            <template v-else-if="detail">
              <!-- 기본 정보 -->
              <div class="grid grid-cols-12 gap-6">
                <!-- 왼쪽: 프로필 -->
                <div class="col-span-12 md:col-span-3">
                  <div class="border border-slate-200 rounded-xl p-4">
                    <div class="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
                      <img
                        v-if="profileSrc && !imgFailed"
                        :src="profileSrc"
                        alt="프로필 사진"
                        class="h-full w-full object-cover"
                        @error="imgFailed = true"
                      />
                      <img
                        v-else
                        :src="profileFallback"
                        alt="사진 없음"
                        class="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                <div class="col-span-12 md:col-span-9">
                  <div class="grid grid-cols-4 border border-slate-200">
                    <!-- row 1 -->
                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      이름
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-r border-slate-200">
                      {{ safe(detail.name) }}
                    </div>
                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      생년월일
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-slate-200">
                      {{ safe(detail.birthday) }}
                    </div>

                    <!-- row 2 -->
                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      이메일
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-r border-slate-200">
                      <div class="truncate w-full max-w-[220px]" :title="detail.email">
                        {{ safe(detail.email) }}
                      </div>
                    </div>
                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      성별
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-slate-200">
                      {{ safe(detail.gender) }}
                    </div>

                    <!-- row 3 -->
                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      전화 번호
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-r border-slate-200">
                      {{ safe(detail.phone) }}
                    </div>

                    <div class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold">
                      상태
                    </div>
                    <div class="ty-body px-4 py-3 border-b border-slate-200">
                      <select
                        v-model="selectedStatus"
                        class="ty-input w-full max-w-[160px] border-slate-200 rounded-md bg-white px-3 py-1.5 leading-5"
                        :disabled="saving"
                      >
                        <option value="R">등록</option>
                        <option value="D">유예</option>
                        <option value="Q">탈퇴</option>
                      </select>
                    </div>

                    <!-- row 4 -->
                    <div class="ty-body bg-slate-100 px-4 py-3 border-r border-slate-200 font-semibold">
                      주소
                    </div>
                    <div class="ty-body px-4 py-3 col-span-3">
                      {{ safe(detail.addr1) }} {{ safe(detail.addr2) }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- 이력서 -->
              <div class="mt-8">
                <h3 class="ty-title text-base">이력서</h3>
                <div class="mt-2">
                  <a
                    v-if="detail.hasResume"
                    href="#"
                    class="ty-body text-blue-600 underline"
                    @click.prevent="emit('download-resume')"
                  >
                    {{ safe(detail.resumeName) }}
                  </a>
                  <p v-else class="ty-body">등록된 이력서가 없습니다.</p>
                </div>
              </div>

              <!-- 수강 내역 -->
              <div class="mt-8">
                <h3 class="ty-title text-base">수강 내역</h3>

                <div class="mt-3 overflow-x-auto border border-slate-200">
                  <table class="w-full border-collapse">
                    <thead>
                      <tr class="bg-slate-100 border-b border-slate-200">
                        <th class="ty-body text-left px-4 py-3 border-r border-slate-200">강의 번호</th>
                        <th class="ty-body text-left px-4 py-3 border-r border-slate-200">강의명</th>
                        <th class="ty-body text-left px-4 py-3 border-r border-slate-200">기간</th>
                        <th class="ty-body text-left px-4 py-3">상태</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-if="props.coursesLoading" class="border-t border-slate-200">
                        <td class="ty-body px-4 py-3" colspan="4">조회 중...</td>
                      </tr>

                      <tr v-else-if="!props.courses || props.courses.length === 0" class="border-t border-slate-200">
                        <td class="ty-body px-4 py-3" colspan="4">수강 내역이 없습니다.</td>
                      </tr>

                      <tr
                        v-else
                        v-for="c in props.courses"
                        :key="String(c.course_id)"
                        class="border-t border-slate-200"
                      >
                        <td class="ty-body px-4 py-3 border-r border-slate-200">{{ c.course_id }}</td>
                        <td class="ty-body px-4 py-3 border-r border-slate-200">{{ c.title }}</td>
                        <td class="ty-body px-4 py-3 border-r border-slate-200">
                          {{ c.start_date }} ~ {{ c.end_date }}
                        </td>
                        <td class="ty-body px-4 py-3">{{ c.scs_name }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </template>

            <p v-else class="ty-body">표시할 데이터가 없습니다.</p>
          </div>

          <!-- footer -->
          <div class="flex justify-end gap-2 border-t px-6 py-4">
            <button
              type="button"
              @click="onBackdrop"
              :disabled="saving"
              class="
                ty-body
                px-4 py-2 rounded-lg
                bg-red-500 text-white
                transition-colors duration-200
                hover:bg-red-600
                disabled:bg-red-300 disabled:cursor-not-allowed
              "
            >
              취소
            </button>
            <button
              type="button"
              @click="onClickSave"
              :disabled="!canSave || saving"
              class="
                ty-body
                px-4 py-2 rounded-lg
                bg-blue-600 text-white
                transition-colors duration-200
                hover:bg-blue-700
                disabled:bg-blue-300 disabled:cursor-not-allowed
              "
            >
              {{ saving ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>