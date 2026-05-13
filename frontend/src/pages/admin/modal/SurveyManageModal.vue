<template>
  <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div
      class="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden
        rounded-2xl bg-white border shadow"
      >
      <div class="flex items-center justify-between p-4 border-b">
        <h2 class="ty-title">설문 수정/삭제</h2>
        <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="emitClose">닫기</button>
      </div>

      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="detailLoading" class="ty-body py-6 text-center text-gray-500">불러오는 중...</div>

        <template v-else>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="ty-body block mb-1">설문제목</label>
              <input v-model.trim="form.title" class="ty-input w-full border rounded-lg px-3 py-2" type="text" />
            </div>

            <div>
              <label class="ty-body block mb-1">사용여부</label>
              <select v-model="form.useYn" class="ty-input w-full border rounded-lg px-3 py-2">
                <option value="Y">Y</option>
                <option value="N">N</option>
              </select>
            </div>

            <div class="md:col-span-2">
              <label class="ty-body block mb-1">강의ID(변경 필요 시)</label>
              <input v-model="form.courseId" class="ty-input w-full border rounded-lg px-3 py-2" type="text" />
            </div>
          </div>

          <div class="mt-5">
            <div class="flex items-center justify-between mb-2">
              <p class="ty-body font-semibold">문항</p>
              <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="addQuestion">문항 추가</button>
            </div>

            <div class="space-y-2">
              <div v-for="(_, idx) in form.questionContents" :key="idx" class="flex gap-2 items-start">
                <select v-model="form.questionTypes[idx]" class="ty-input border rounded-lg px-3 py-2">
                  <option value="score">score</option>
                  <option value="text">text</option>
                </select>

                <input
                  v-model.trim="form.questionContents[idx]"
                  class="ty-input flex-1 border rounded-lg px-3 py-2"
                  type="text"
                  :placeholder="`문항 ${idx + 1}`"
                />

                <button class="ty-body px-3 py-2 rounded-lg border" type="button" @click="removeQuestion(idx)">삭제</button>
              </div>
            </div>

            <p v-if="showValidationHint" class="ty-desc mt-3 text-red-600">
              제목을 입력하고, 공백이 아닌 문항을 최소 1개 이상 작성하세요.
            </p>
          </div>
        </template>
      </div>

      <div class="flex items-center justify-between p-4 border-t">
        <button class="ty-body px-4 py-2 rounded-lg border" type="button" :disabled="saving" @click="onDelete">
          삭제
        </button>

        <div class="flex gap-2">
          <button class="ty-body px-4 py-2 rounded-lg border" type="button" :disabled="saving" @click="emitClose">
            취소
          </button>

          <button
            class="ty-body px-4 py-2 rounded-lg bg-blue-600 text-white disabled:bg-blue-300 disabled:cursor-not-allowed"
            type="button"
            :disabled="saving || !canSave"
            @click="onUpdate"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, computed, ref } from 'vue';
import { useAdminSurveyStore, type SurveyRow, type QuestionType } from '../../../stores/admin/survey';

const props = defineProps<{
  open: boolean;
  survey: SurveyRow | null;
  saving: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'update', payload: {
    surveyId: string | number;
    loginId: string;
    title: string;
    courseId: string | number;
    useYn: 'Y' | 'N';
    questionContents: string[];
    questionTypes: QuestionType[];
  }): void;
  (e: 'delete', surveyId: string | number): void;
}>();

const store = useAdminSurveyStore();
const detailLoading = computed(() => store.detailLoading);

/** 폼 */
const form = reactive({
  surveyId: '' as string | number,
  loginId: '',
  title: '',
  courseId: '' as string | number,
  useYn: 'Y' as 'Y' | 'N',
  questionContents: [] as string[],
  questionTypes: [] as QuestionType[],
});

/** ✅ 원본 스냅샷(열릴 때 저장) */
const original = ref<string>('');

/** ✅ 사용자 입력값 정규화 */
function normalizedSnapshot() {
  const contents = (form.questionContents ?? []).map((v) => (v ?? '').trim());
  const types = (form.questionTypes ?? []).slice();

  // 길이 mismatch 방지(안전)
  const len = Math.min(contents.length, types.length);
  return JSON.stringify({
    title: (form.title ?? '').trim(),
    courseId: String(form.courseId ?? ''),
    useYn: form.useYn,
    questionContents: contents.slice(0, len),
    questionTypes: types.slice(0, len),
  });
}

/** ✅ 변경 여부 */
const dirty = computed(() => {
  if (!props.open || !original.value) return false;
  return normalizedSnapshot() !== original.value;
});

/** ✅ 저장 가능 여부(변경 + 필수값) */
const canSave = computed(() => {
  if (!dirty.value) return false;

  const titleOk = (form.title ?? '').trim().length > 0;

  // 공백 제외 문항 1개 이상
  const nonEmptyQuestionCount = (form.questionContents ?? []).filter((v) => (v ?? '').trim().length > 0).length;
  const questionOk = nonEmptyQuestionCount >= 1;

  // types/contents 길이 동일하게 맞춰져야 함
  const lengthOk = (form.questionContents?.length ?? 0) === (form.questionTypes?.length ?? 0);

  return titleOk && questionOk && lengthOk;
});

const showValidationHint = computed(() => props.open && dirty.value && !canSave.value);

/** 모달 오픈 시 데이터 로드 + 스냅샷 저장 */
watch(
  () => props.open,
  async (v) => {
    if (!v) {
      // 닫힐 때 정리
      original.value = '';
      return;
    }
    if (!props.survey) return;

    await store.fetchSurveyDetail(props.survey.surveyId);

    form.surveyId = props.survey.surveyId;
    form.loginId = store.detail?.loginId ?? props.survey.loginId ?? '';
    form.title = store.detail?.title ?? props.survey.title ?? '';
    form.courseId = store.detail?.courseId ?? props.survey.courseId ?? '';
    form.useYn = (store.detail?.useYn ?? props.survey.useYn ?? 'Y') as 'Y' | 'N';

    form.questionContents = store.questions.map((q) => q.content ?? '');
    form.questionTypes = store.questions.map((q) => (q.type ?? 'score') as QuestionType);

    // 문항 0개면 최소 1개 보장
    if (form.questionContents.length === 0) {
      form.questionContents = [''];
      form.questionTypes = ['score'];
    }

    // ✅ 스냅샷 저장(이 시점이 기준)
    original.value = normalizedSnapshot();
  }
);

/** 문항 추가/삭제 */
function addQuestion() {
  form.questionContents.push('');
  form.questionTypes.push('score');
}

function removeQuestion(idx: number) {
  form.questionContents.splice(idx, 1);
  form.questionTypes.splice(idx, 1);

  if (form.questionContents.length === 0) {
    addQuestion();
  }

  // 안전: 혹시 길이 깨지면 맞춰줌
  while (form.questionTypes.length < form.questionContents.length) form.questionTypes.push('score');
  while (form.questionTypes.length > form.questionContents.length) form.questionTypes.pop();
}

/** 닫기(변경사항 있을 때 확인) */
function emitClose() {
  if (dirty.value && !props.saving) {
    const ok = confirm('변경 사항이 있습니다. 닫으시겠습니까?');
    if (!ok) return;
  }
  emit('close');
}

/** 저장 */
function onUpdate() {
  if (!canSave.value) return;

  // payload는 정리해서 전달(공백 문항은 그대로 보내되, 원하면 필터링도 가능)
  emit('update', {
    surveyId: form.surveyId,
    loginId: form.loginId,
    title: (form.title ?? '').trim(),
    courseId: form.courseId,
    useYn: form.useYn,
    questionContents: form.questionContents.map((v) => (v ?? '').trim()),
    questionTypes: [...form.questionTypes],
  });
}

/** 삭제 */
function onDelete() {
  if (!form.surveyId) return;
  emit('delete', form.surveyId);
}
</script>