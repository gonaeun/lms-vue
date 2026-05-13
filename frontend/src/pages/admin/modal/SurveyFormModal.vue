<template>
  <Modal :open="open" :title="mode === 'create' ? '설문 등록' : '설문 수정'" @close="$emit('close')">
    <div class="space-y-4">
      <div>
        <label class="ty-desc block mb-1">작성자</label>
        <input class="ty-input w-full border rounded px-3 py-2" type="text" :value="form.loginId" readonly />
      </div>

      <div>
        <label class="ty-desc block mb-1">제목</label>
        <input class="ty-input w-full border rounded px-3 py-2" type="text" v-model="form.title" />
      </div>

      <div>
        <label class="ty-desc block mb-1">강의</label>
        <select class="ty-input w-full border rounded px-3 py-2" v-model="form.courseId">
          <option value="">-- 강의를 선택하세요 --</option>
          <option v-for="c in courses" :key="String(c.courseId)" :value="String(c.courseId)">
            [{{ c.courseId }}] {{ c.title }}<span v-if="c.className"> ({{ c.className }})</span>
          </option>
        </select>
      </div>

      <div class="border-t pt-4">
        <div class="flex items-center justify-between">
          <p class="ty-body">문항</p>
          <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="addQuestion">+ 문항추가</button>
        </div>

        <div v-if="form.questions.length === 0" class="ty-desc mt-2">문항을 추가하세요.</div>

        <div v-for="(q, idx) in form.questions" :key="idx" class="border rounded p-3 mt-3">
          <div class="flex items-center justify-between">
            <p class="ty-body">문항 {{ idx + 1 }}</p>
            <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="removeQuestion(idx)">삭제</button>
          </div>

          <div class="mt-3">
            <label class="ty-desc block mb-1">문항 제목</label>
            <input class="ty-input w-full border rounded px-3 py-2" type="text" v-model="q.content" />
          </div>

          <div class="mt-3">
            <label class="ty-desc block mb-1">문항 타입</label>
            <select class="ty-input w-full border rounded px-3 py-2" v-model="q.type">
              <option value="score">객관식 (5점 척도)</option>
              <option value="text">주관식</option>
            </select>
          </div>

          <div v-if="q.type === 'score'" class="mt-3 ty-desc">
            5점: 매우 그렇다 / 4점: 그렇다 / 3점: 보통 / 2점: 아니다 / 1점: 매우 아니다
          </div>
          <div v-else class="mt-3">
            <textarea
              class="ty-input w-full border rounded px-3 py-2"
              rows="3"
              disabled
              placeholder="주관식 답변 작성란 표시(미리보기)"
            />
          </div>
        </div>
      </div>

      <div class="pt-4 border-t flex justify-end gap-2">
        <button class="ty-body px-4 py-2 rounded-lg border" type="button" :disabled="saving" @click="$emit('close')">
          취소
        </button>

        <button
          v-if="mode === 'create'"
          class="ty-body px-4 py-2 rounded-lg border"
          type="button"
          :disabled="saving"
          @click="emitSave('I')"
        >
          {{ saving ? '저장 중...' : '저장' }}
        </button>

        <button
          v-else
          class="ty-body px-4 py-2 rounded-lg border"
          type="button"
          :disabled="saving"
          @click="emitSave('U')"
        >
          {{ saving ? '수정 중...' : '수정' }}
        </button>

        <button
          v-if="mode === 'edit'"
          class="ty-body px-4 py-2 rounded-lg border"
          type="button"
          :disabled="saving"
          @click="onDelete"
        >
          삭제
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import Modal from '../../../components/common/Modal.vue';
import type { CourseOption, QuestionType, SurveyDetail, SurveyQuestion } from '../../../stores/admin/survey';

const props = defineProps<{
  open: boolean;
  mode: 'create' | 'edit';
  loginId: string;
  courses: CourseOption[];
  detail?: SurveyDetail | null;
  questions?: SurveyQuestion[];
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: {
    action: 'I' | 'U';
    surveyId?: string | number;
    loginId: string;
    title: string;
    courseId: string | number;
    questionContents: string[];
    questionTypes: QuestionType[];
  }): void;
  (e: 'delete', payload: { surveyId: string | number }): void;
}>();

const form = reactive<{
  surveyId?: string | number;
  loginId: string;
  title: string;
  courseId: string;
  questions: { content: string; type: QuestionType }[];
}>({
  surveyId: undefined,
  loginId: props.loginId,
  title: '',
  courseId: '',
  questions: [],
});

watch(
  () => [props.open, props.mode, props.detail, props.questions, props.loginId] as const,
  () => {
    if (!props.open) return;

    form.loginId = props.loginId;

    if (props.mode === 'create') {
      form.surveyId = undefined;
      form.title = '';
      form.courseId = '';
      form.questions = [];
    } else {
      form.surveyId = props.detail?.surveyId;
      form.title = props.detail?.title ?? '';
      form.courseId = props.detail?.courseId ? String(props.detail.courseId) : '';
      form.questions = (props.questions ?? []).map((q) => ({
        content: q.content ?? '',
        type: (q.type ?? 'score') as QuestionType,
      }));
    }
  },
  { immediate: true }
);

function addQuestion() {
  form.questions.push({ content: '', type: 'score' });
}
function removeQuestion(idx: number) {
  form.questions.splice(idx, 1);
}

function validate() {
  if (!form.title.trim()) return alert('제목을 입력해주세요!'), false;
  if (!form.courseId) return alert('강의를 선택해주세요!'), false;
  return true;
}

function emitSave(action: 'I' | 'U') {
  if (!validate()) return;
  emit('save', {
    action,
    surveyId: form.surveyId,
    loginId: form.loginId,
    title: form.title,
    courseId: form.courseId,
    questionContents: form.questions.map((x) => x.content),
    questionTypes: form.questions.map((x) => x.type),
  });
}

function onDelete() {
  if (!form.surveyId) return;
  const ok = confirm('정말 삭제하겠습니까?\n삭제시 복구불가합니다.');
  if (!ok) return;
  emit('delete', { surveyId: form.surveyId });
}
</script>