<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { InstructorDetail, InstructorCourseRow } from '../../../stores/admin/instructor';

const props = defineProps<{
  open: boolean;
  detail: InstructorDetail | null;
  loading?: boolean;
  saving?: boolean;

  courses?: InstructorCourseRow[];
  coursesLoading?: boolean;

  evalText?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save-all', payload: { status: 'W' | 'R' | 'Q' | 'D'; evalText: string }): void;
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
type InstStatus = 'W' | 'R' | 'Q' | 'D';
const selectedStatus = ref<InstStatus>('W');
const evalDraft = ref<string>('');

watch(
  () => props.detail,
  (d) => {
    if (!d) return;
    const s = String((d as any).status ?? '').trim();
    if (s === 'W' || s === 'R' || s === 'Q' || s === 'D') {
      selectedStatus.value = s;
    } else {
      selectedStatus.value = 'W'; // 예상 밖 값이면 등록 중으로
    }
  },
  { immediate: true },
);


watch(
  () => props.evalText,
  (t) => {
    evalDraft.value = String(t ?? '');
  },
  { immediate: true },
);

const canSave = computed(() => {
  if (!props.detail) return false;
  if (props.loading) return false;
  if (props.saving) return false;

  const current = (['W','R','Q','D'] as const).includes((props.detail.status as any))
    ? (props.detail.status as any)
    : 'W';

  const statusChanged = selectedStatus.value !== current;
  const evalChanged = evalDraft.value !== String(props.evalText ?? '');

  return statusChanged || evalChanged;
});

/** 저장 클릭 */
function onClickSave() {
  if (!props.detail) return;

  const statusChanged = selectedStatus.value !== ((props.detail.status as any) || 'R');
  const evalChanged = evalDraft.value !== String(props.evalText ?? '');

  if (!statusChanged && !evalChanged) return;

  const ok = window.confirm('수정 하시겠습니까?');
  if (!ok) return;

  emit('save-all', { status: selectedStatus.value, evalText: evalDraft.value });
}

/** 값 출력 보정 */
function safe(v: unknown) {
  const s = String(v ?? '').trim();
  return s.length ? s : '-';
}

const addressText = computed(() => {
  if (!props.detail) return '-';
  const z = props.detail.zipcode ? `(${props.detail.zipcode}) ` : '';
  const a1 = String(props.detail.addr1 ?? '').trim();
  const a2 = String(props.detail.addr2 ?? '').trim();
  const v = `${z}${a1}${a2 ? ` ${a2}` : ''}`.trim();
  return v.length ? v : '-';
});

/** 사진 경로 */
const imgFailed = ref(false);

const profileSrc = computed(() => props.detail?.profileUrl ?? '');
const profileFallback =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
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

      <!-- wrapper: 중앙정렬 + 여백 -->
      <div class="relative z-10 flex h-full items-center justify-center p-4">
        <!-- modal box: 높이 제한 + column -->
        <div
          class="w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <!-- header: 고정 -->
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <h2 class="ty-title">강사 정보</h2>
            <button
              type="button"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              @click="onBackdrop"
            >
              X
            </button>
          </div>

        <!-- ✅ body만 스크롤 -->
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

              <!-- 오른쪽: 표 -->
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
                    <div class="truncate w-full max-w-[220px]" :title="String(detail.email ?? '')">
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
                      <option value="W">등록 중</option>
                      <option value="R">재직</option>
                      <option value="Q">휴직</option>
                      <option value="D">퇴사</option>
                    </select>
                  </div>

                  <!-- row 4 -->
                  <div class="ty-body bg-slate-100 px-4 py-3 border-r border-slate-200 font-semibold">
                    주소
                  </div>
                  <div class="ty-body px-4 py-3 col-span-3">
                    {{ addressText }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 학력사항 -->
            <div class="mt-8">
              <h3 class="ty-title text-base">학력사항</h3>
              <div class="mt-3 border border-slate-200 p-3">
                <p class="ty-body whitespace-pre-wrap">{{ safe((detail as any).eduLevel ?? (detail as any).edu_level) }}</p>
              </div>
            </div>

            <!-- 경력사항 -->
            <div class="mt-8">
              <h3 class="ty-title text-base">경력사항</h3>
              <div class="mt-3 border border-slate-200 p-3">
                <p class="ty-body whitespace-pre-wrap">{{ safe((detail as any).career) }}</p>
              </div>
            </div>

            <!-- 강의 목록 -->
            <div class="mt-8">
              <h3 class="ty-title text-base">강의 목록</h3>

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
                    <tr v-if="coursesLoading" class="border-t border-slate-200">
                      <td class="ty-body px-4 py-3" colspan="4">조회 중...</td>
                    </tr>

                    <tr v-else-if="!courses || courses.length === 0" class="border-t border-slate-200">
                      <td class="ty-body px-4 py-3" colspan="4">강의 내역이 없습니다.</td>
                    </tr>

                    <tr
                      v-else
                      v-for="c in courses"
                      :key="String((c as any).course_id ?? (c as any).course_no ?? '')"
                      class="border-t border-slate-200"
                    >
                      <td class="ty-body px-4 py-3 border-r border-slate-200">
                        {{ safe((c as any).course_id ?? (c as any).course_no) }}
                      </td>
                      <td class="ty-body px-4 py-3 border-r border-slate-200">
                        {{ safe((c as any).title) }}
                      </td>
                      <td class="ty-body px-4 py-3 border-r border-slate-200">
                        {{ safe((c as any).start_date) }} ~ {{ safe((c as any).end_date) }}
                      </td>
                      <td class="ty-body px-4 py-3">
                        {{ safe((c as any).scs_name) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 강사 평가 -->
            <div class="mt-8">
              <h3 class="ty-title text-base">강사 평가</h3>
              <div class="mt-3">
                <textarea
                  v-model="evalDraft"
                  class="ty-input w-full min-h-[110px] border border-slate-200 rounded-md bg-white px-3 py-2 leading-6"
                  placeholder="강사 평가 내용을 입력하세요."
                  :disabled="saving"
                />
              </div>
            </div>
          </template>

          <p v-else class="ty-body">표시할 데이터가 없습니다.</p>
        </div>

        <!-- footer (고정) -->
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