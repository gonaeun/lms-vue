<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { CourseOption, QuestionType } from '../../../stores/admin/survey';

const props = defineProps<{
  open: boolean;
  loginId: string;
  courses: CourseOption[];
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: {
    loginId: string;
    title: string;
    courseId: string | number;
    questionContents: string[];
    questionTypes: QuestionType[];
  }): void;
}>();

/** backdrop 클릭 닫기 */
const onBackdrop = () => emit('close');

/** ESC 닫기 */
const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  }
};

/** open/close 시 keydown + body scroll lock */
watch(
  () => props.open,
  (v) => {
    if (v) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeydown);
      // 열릴 때 초기화 + 스냅샷
      resetForm();
      initialSnapshot.value = snapshot();
    } else {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeydown);
    }
  }
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKeydown);
});

/** form */
const title = ref('');
const courseId = ref('');
const questions = ref<{ content: string; type: QuestionType }[]>([]);

function resetForm() {
  title.value = '';
  courseId.value = '';
  questions.value = [];
}

/** dirty/valid */
const initialSnapshot = ref('');

function snapshot() {
  return JSON.stringify({
    title: title.value.trim(),
    courseId: courseId.value,
    questions: questions.value.map((q) => ({ content: q.content.trim(), type: q.type })),
  });
}

const dirty = computed(() => snapshot() !== initialSnapshot.value);

const valid = computed(() => {
  if (!title.value.trim()) return false;
  // 현재 개설되어 있는 강의가 없어서 설문 등록 되는지 확인 후 주석 제거
  //if (!courseId.value) return false;

  // ✅ 문항 최소 1개 필수로 하고 싶으면 아래 주석 해제
  // if (questions.value.length === 0) return false;

  // 문항이 있으면 제목은 비면 안됨
  for (const q of questions.value) {
    if (!q.content.trim()) return false;
  }
  return true;
});

const canSave = computed(() => {
  if (!dirty.value) return false;
  if (!valid.value) return false;
  if (props.saving) return false;
  return true;
});

/** 문항 */
function addQuestion() {
  questions.value.push({ content: '', type: 'score' });
}
function removeQuestion(idx: number) {
  questions.value.splice(idx, 1);
}

/** 저장 */
function onClickSave() {
  if (!canSave.value) return;

  emit('save', {
    loginId: props.loginId,
    title: title.value,
    courseId: courseId.value || '5',
    questionContents: questions.value.map((x) => x.content),
    questionTypes: questions.value.map((x) => x.type),
  });
}
</script>

<template>
  <teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100]">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" @click="onBackdrop" />

      <!-- wrapper -->
      <div class="relative z-10 flex h-full items-center justify-center p-4">
        <!-- modal box -->
        <div
          class="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <!-- header -->
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <h2 class="ty-title">설문 등록</h2>
            <button
              type="button"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              @click="onBackdrop"
            >
              X
            </button>
          </div>

          <!-- body (only body scroll) -->
          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div>
              <label class="ty-desc block mb-1">작성자</label>
              <input class="ty-input w-full border rounded-lg px-3 py-2" type="text" :value="loginId" readonly />
            </div>

            <div>
              <label class="ty-desc block mb-1">제목</label>
              <input
                class="ty-input w-full border rounded-lg px-3 py-2"
                type="text"
                v-model.trim="title"
                placeholder="설문 제목을 입력하세요"
                :disabled="saving"
              />
            </div>

            <div>
              <label class="ty-desc block mb-1">강의</label>
              <select class="ty-input w-full border rounded-lg px-3 py-2" v-model="courseId" :disabled="saving">
                <option value="">-- 강의를 선택하세요 --</option>
                <option v-for="c in courses" :key="String(c.courseId)" :value="String(c.courseId)">
                  [{{ c.courseId }}] {{ c.title }}<span v-if="c.className"> ({{ c.className }})</span>
                </option>
              </select>
            </div>

            <div class="border-t pt-4">
              <div class="flex items-center justify-between">
                <p class="ty-body">문항</p>
                <button
                  class="ty-body px-3 py-2 rounded-lg border"
                  type="button"
                  @click="addQuestion"
                  :disabled="saving"
                >
                  + 문항추가
                </button>
              </div>

              <div v-if="questions.length === 0" class="ty-desc mt-2">문항을 추가하세요.</div>

              <div v-for="(q, idx) in questions" :key="idx" class="border border-slate-200 rounded-xl p-4 mt-3">
                <div class="flex items-center justify-between">
                  <p class="ty-body">문항 {{ idx + 1 }}</p>
                  <button
                    class="ty-body px-3 py-2 rounded-lg border"
                    type="button"
                    @click="removeQuestion(idx)"
                    :disabled="saving"
                  >
                    삭제
                  </button>
                </div>

                <div class="mt-3">
                  <label class="ty-desc block mb-1">문항 제목</label>
                  <input
                    class="ty-input w-full border rounded-lg px-3 py-2"
                    type="text"
                    v-model.trim="q.content"
                    placeholder="문항 제목을 입력하세요"
                    :disabled="saving"
                  />
                </div>

                <div class="mt-3">
                  <label class="ty-desc block mb-1">문항 타입</label>
                  <select class="ty-input w-full border rounded-lg px-3 py-2" v-model="q.type" :disabled="saving">
                    <option value="score">객관식 (5점 척도)</option>
                    <option value="text">주관식</option>
                  </select>
                </div>

                <div v-if="q.type === 'score'" class="mt-3 ty-desc">
                  5점: 매우 그렇다 / 4점: 그렇다 / 3점: 보통 / 2점: 아니다 / 1점: 매우 아니다
                </div>
                <div v-else class="mt-3">
                  <textarea
                    class="ty-input w-full border rounded-lg px-3 py-2"
                    rows="3"
                    disabled
                    placeholder="주관식 답변 작성란 표시(미리보기)"
                  />
                </div>
              </div>
            </div>

            <!-- 상태 안내 -->
            <div class="pt-2">
              <p v-if="!dirty" class="ty-desc text-right">변경사항이 있어야 저장할 수 있어요.</p>
              <p v-else-if="dirty && !valid" class="ty-desc text-right">필수 항목을 입력하세요.</p>
            </div>
          </div>

          <!-- footer (학생 모달처럼) -->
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