<template>
  <div class="p-6">

    <div v-if="store.statsLoading" class="ty-body">통계 조회 중...</div>
    <div v-else-if="store.error" class="border rounded p-3">
      <p class="ty-body">{{ store.error }}</p>
    </div>

    <template v-else-if="store.statistics">
      <!-- 설문 기본 정보 -->
      <div class="border rounded p-4 mb-6 flex justify-between">
        <div>
          <h2 class="ty-title">{{ store.statistics.survey.title }}</h2>
          <p class="ty-desc mt-1">
            작성일: {{ store.statistics.survey.createdAt }} | 조회수: {{ store.statistics.survey.viewCount }}
          </p>
        </div>
        <button class="border rounded px-4 py-2" type="button" @click="goBack">목록으로</button>
      </div>

      <!-- 문항별 통계 -->
      <div class="mb-8">
        <h3 class="ty-body mb-3">문항별 통계</h3>
        <div v-if="store.statistics.questionStats.length === 0" class="ty-desc">응답 데이터가 없습니다.</div>
        
        <div
          v-for="q in store.statistics.questionStats"
          :key="q.questionId"
          class="border rounded p-4 mb-4"
        >
          <p class="ty-body">
            문항 {{ q.questionOrder }}: {{ q.questionContent }}
          </p>
          <p class="ty-desc mt-1">응답자 수: {{ q.responseCount }}명</p>

          <template v-if="q.questionType === 'score'">
            <p class="ty-desc mt-2">평균 점수: {{ q.avgScore ?? 0 }}점</p>

            <div class="mt-2">
              <button class="border rounded px-3 py-1" type="button" @click="toggle(q.questionId)">
                {{ openChart[q.questionId] ? '그래프 숨기기' : '그래프 보기' }}
              </button>
            </div>

            <div v-if="openChart[q.questionId]" class="mt-4 space-y-2">
              <ScoreBar
                label="5점 (매우 그렇다)"
                :count="q.score5Count ?? 0"
                :max="maxCount(q)"
                color="bg-emerald-500"
              />

              <ScoreBar
                label="4점 (그렇다)"
                :count="q.score4Count ?? 0"
                :max="maxCount(q)"
                color="bg-blue-500"
              />

              <ScoreBar
                label="3점 (보통)"
                :count="q.score3Count ?? 0"
                :max="maxCount(q)"
                color="bg-yellow-400"
              />

              <ScoreBar
                label="2점 (아니다)"
                :count="q.score2Count ?? 0"
                :max="maxCount(q)"
                color="bg-orange-500"
              />

              <ScoreBar
                label="1점 (매우 아니다)"
                :count="q.score1Count ?? 0"
                :max="maxCount(q)"
                color="bg-red-500"
              />
            </div>
          </template>

          <template v-else>
            <div class="mt-3">
              <button class="border rounded px-3 py-1" type="button" @click="openTextResponses(q.questionId)">
                주관식 응답 보기
              </button>
            </div>
          </template>
        </div>
      </div>

      <!-- 전체 응답 내역 -->
      <div>
  <div class="flex items-center justify-between mb-3">
    <h3 class="ty-body">전체 응답 내역</h3>

    <div class="flex gap-2">
      <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="openAllUsers">
        전체 펼치기
      </button>
      <button class="ty-body px-3 py-1 rounded-lg border" type="button" @click="closeAllUsers">
        전체 접기
      </button>
    </div>
  </div>

  <div v-if="(store.statistics?.allResponses?.length ?? 0) === 0" class="ty-desc">
    응답 데이터가 없습니다.
  </div>

  <div v-else class="space-y-3">
    <div
      v-for="g in groupedResponses"
      :key="g.loginId"
      class="rounded-xl border bg-white"
    >
      <!-- 헤더(한 사람 한 줄) -->
      <button
        type="button"
        class="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50"
        @click="toggleUser(g.loginId)"
      >
        <div>
          <p class="ty-body font-semibold">
            {{ g.userName }} ({{ g.loginId }})
          </p>
          <p class="ty-desc mt-1">
            응답 {{ g.items.length }}건 · 마지막 응답 {{ g.latestAt }}
          </p>
        </div>

        <div class="ty-body px-3 py-1 rounded-lg border">
          {{ isOpenUser(g.loginId) ? '접기' : '보기' }}
        </div>
      </button>

      <!-- 상세(문항별 응답) -->
      <div v-if="isOpenUser(g.loginId)" class="border-t px-4 py-3">
        <div class="overflow-x-auto">
            <table class="w-full border-collapse table-fixed">
            <colgroup>
                <col style="width: 40%" />
                <col style="width: 40%" />
                <col style="width: 20%" />
            </colgroup>

            <thead>
                <tr class="border-b bg-gray-50">
                <th class="ty-body text-left py-2 px-2">문항</th>
                <th class="ty-body text-left py-2 px-2">응답</th>
                <th class="ty-body text-left py-2 px-2">응답일시</th>
                </tr>
            </thead>

            <tbody>
                <tr v-for="(r, idx) in g.items" :key="idx" class="border-b">
                <td class="ty-body py-2 px-2">
                    <div class="truncate" :title="`문항 ${r.questionOrder}: ${r.questionContent}`">
                    문항 {{ r.questionOrder }}: {{ r.questionContent }}
                    </div>
                </td>

                <td class="ty-body py-2 px-2">
                    <div
                    class="truncate"
                    :title="r.questionType === 'score' ? `${r.scoreValue ?? ''}점` : (r.textValue ?? '')"
                    >
                    <span v-if="r.questionType === 'score'">{{ r.scoreValue }}점</span>
                    <span v-else>{{ r.textValue }}</span>
                    </div>
                </td>

                <td class="ty-body py-2 px-2 whitespace-nowrap">
                    {{ r.createdAt }}
                </td>
                </tr>
            </tbody>
            </table>
        </div>
      </div>
    </div>
  </div>
</div>
    </template>

    <SuTextResponsesModal
      :open="textModalOpen"
      :loading="store.textRespLoading"
      :items="store.textResponses"
      :subtitle="textModalSubtitle"
      @close="textModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAdminSurveyStore, type SurveyQuestionStat } from '../../stores/admin/survey';
import ScoreBar from '../../components/survey/ScoreBar.vue';
import SuTextResponsesModal from './modal/SuTextResponsesModal.vue';

const route = useRoute();
const router = useRouter();
const store = useAdminSurveyStore();

const surveyId = computed(() => String(route.params.surveyId ?? ''));

const openChart = reactive<Record<number, boolean>>({});
function toggle(questionId: number) {
  openChart[questionId] = !openChart[questionId];
}

function maxCount(q: SurveyQuestionStat) {
  return Math.max(q.score5Count ?? 0, q.score4Count ?? 0, q.score3Count ?? 0, q.score2Count ?? 0, q.score1Count ?? 0);
}

function goBack() {
  router.push('/survey/survey');
}

const textModalOpen = ref(false);
async function openTextResponses(questionId: number) {
  // ✅ 현재 문항 정보 찾아서 subtitle 만들기
  const q = store.statistics?.questionStats.find((x) => x.questionId === questionId);
  textModalSubtitle.value = q ? `문항 ${q.questionOrder}: ${q.questionContent}` : '';

  textModalOpen.value = true;
  await store.fetchTextResponses(questionId);
}

watch(textModalOpen, (v) => {
  if (!v) textModalSubtitle.value = '';
});
const textModalSubtitle = ref('');

// ✅ 응답자별로 응답 묶기 (loginId 기준)
const groupedResponses = computed(() => {
  const list = store.statistics?.allResponses ?? [];
  const map = new Map<string, {
    loginId: string;
    userName: string;
    latestAt: string;
    items: typeof list;
  }>();

  for (const r of list) {
    const key = String(r.loginId ?? '');
    if (!key) continue;

    if (!map.has(key)) {
      map.set(key, {
        loginId: String(r.loginId),
        userName: String(r.userName ?? ''),
        latestAt: String(r.createdAt ?? ''),
        items: [],
      });
    }

    const g = map.get(key)!;
    g.items.push(r);

    // 가장 최신 응답일시(문자열 비교가 애매하면 date 파싱도 가능)
    if (String(r.createdAt ?? '') > g.latestAt) g.latestAt = String(r.createdAt ?? '');
  }

  // 문항 순서대로 정렬(같은 사람 안에서)
  for (const g of map.values()) {
    g.items.sort((a, b) => (a.questionOrder ?? 0) - (b.questionOrder ?? 0));
  }

  // 최신 응답일시 기준 내림차순
  return Array.from(map.values()).sort((a, b) => (a.latestAt < b.latestAt ? 1 : -1));
});

// ✅ 접기/펼치기 상태
const openUser = ref<Record<string, boolean>>({});

function toggleUser(loginId: string) {
  openUser.value[loginId] = !openUser.value[loginId];
}

function isOpenUser(loginId: string) {
  return !!openUser.value[loginId];
}

// (옵션) 전체 펼치기/접기
function openAllUsers() {
  const obj: Record<string, boolean> = {};
  for (const g of groupedResponses.value) obj[g.loginId] = true;
  openUser.value = obj;
}
function closeAllUsers() {
  openUser.value = {};
}

onMounted(async () => {
  if (!surveyId.value) return;
  await store.fetchSurveyStatistics(surveyId.value);
});
</script>