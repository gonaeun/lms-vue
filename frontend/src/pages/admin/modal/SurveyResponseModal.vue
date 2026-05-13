<template>
  <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div
      class="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden
        rounded-2xl bg-white border shadow"
    >
      <div class="flex items-center justify-between p-4 border-b">
        <div>
          <h2 class="ty-title">설문 응답</h2>
        </div>
        <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="emitClose">닫기</button>
      </div>

      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="detailLoading" class="ty-body py-6 text-center text-gray-500">불러오는 중...</div>

        <template v-else>
          <div v-if="questions.length === 0" class="ty-body py-8 text-center text-gray-500">
            문항이 없습니다.
          </div>

          <div v-else class="space-y-4">
            <div v-for="(q, idx) in questions" :key="String(q.questionId ?? idx)" class="border rounded-xl p-4">
              <p class="ty-body font-semibold">
                {{ idx + 1 }}. {{ q.content }}
                <span class="ty-desc ml-2">({{ q.type }})</span>
              </p>

              <!-- score -->
              <div v-if="q.type === 'score'" class="mt-3 flex flex-wrap gap-2">
                <label
                  v-for="s in [5, 4, 3, 2, 1]"
                  :key="s"
                  class="ty-body inline-flex items-center gap-2 border rounded-lg px-3 py-2"
                >
                  <input type="radio" :name="`q_${idx}`" :value="s" v-model.number="answersScore[idx]" />
                  {{ s }}
                </label>

                <p class="ty-desc w-full mt-2">
                  5점: 매우 그렇다 / 4점: 그렇다 / 3점: 보통 / 2점: 아니다 / 1점: 매우 아니다
                </p>
              </div>

              <!-- text -->
              <div v-else class="mt-3">
                <textarea
                  class="ty-input w-full border rounded-lg px-3 py-2"
                  rows="4"
                  v-model.trim="answersText[idx]"
                  placeholder="답변을 입력해주세요"
                />
              </div>
            </div>
          </div>

          <p v-if="open && triedSubmit && !canSubmit" class="ty-desc mt-4 text-red-600">
            모든 문항에 응답해주세요.
          </p>
        </template>
      </div>

      <div class="flex justify-end gap-2 p-4 border-t">
        <button class="ty-body px-4 py-2 rounded-lg border" type="button" :disabled="saving" @click="emitClose">
          취소
        </button>

        <button
          class="ty-body px-4 py-2 rounded-lg bg-blue-600 text-white disabled:bg-blue-300 disabled:cursor-not-allowed"
          type="button"
          :disabled="saving"
          @click="submit"
        >
          {{ saving ? '제출 중...' : '제출' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useAdminSurveyStore, type SurveyRow } from '../../../stores/admin/survey';

type QuestionType = 'score' | 'text';

type SurveyQuestionForResponse = {
  questionId: string | number;
  content: string;
  type: QuestionType;
};

const props = defineProps<{
  open: boolean;
  survey: SurveyRow | null;
  saving: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', payload: {
    surveyId: string | number;
    answers: Array<{
      questionId: string | number;
      type: QuestionType;
      scoreValue?: number;
      textValue?: string;
    }>;
  }): void;
}>();

const store = useAdminSurveyStore();

const detailLoading = computed(() => store.detailLoading);

// ✅ store.questions에 questionId/content/type이 들어온다는 전제
const questions = computed(() => store.questions as unknown as SurveyQuestionForResponse[]);

const answersScore = ref<number[]>([]);
const answersText = ref<string[]>([]);
const triedSubmit = ref(false);

watch(
  () => props.open,
  (v) => {
    if (!v) {
      triedSubmit.value = false;
      answersScore.value = [];
      answersText.value = [];
      return;
    }

    // 열릴 때 문항 개수만큼 초기화
    const len = questions.value.length;
    answersScore.value = Array.from({ length: len }, () => 0);
    answersText.value = Array.from({ length: len }, () => '');
    triedSubmit.value = false;
  }
);

const canSubmit = computed(() => {
  if (!props.survey) return false;
  if (!questions.value.length) return false;

  for (let i = 0; i < questions.value.length; i++) {
    const q = questions.value[i];
    if (q.type === 'score') {
      const v = answersScore.value[i];
      if (!(v >= 1 && v <= 5)) return false;
    } else {
      const t = (answersText.value[i] ?? '').trim();
      if (!t) return false;
    }
  }
  return true;
});

function emitClose() {
  emit('close');
}

function submit() {
  triedSubmit.value = true;
  if (!props.survey) return;
  if (!canSubmit.value) return;

  const answers = questions.value.map((q, idx) => {
    if (q.type === 'score') {
      return {
        questionId: q.questionId,
        type: 'score' as const,
        scoreValue: answersScore.value[idx],
        textValue: '',
      };
    }
    return {
      questionId: q.questionId,
      type: 'text' as const,
      scoreValue: undefined,
      textValue: (answersText.value[idx] ?? '').trim(),
    };
  });

  emit('submit', { surveyId: props.survey.surveyId, answers });
}
</script>