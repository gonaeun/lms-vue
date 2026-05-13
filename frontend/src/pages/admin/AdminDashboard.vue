<template>
  <section class="space-y-4">
    
    <p v-if="store.error" class="ty-body text-red-600">{{ store.error }}</p>

    <!-- ✅ 너무 좁아지면 1열 유지, xl 이상에서만 2열 + 최소 폭 보장 -->
    <div class="grid grid-cols-1 xl:grid-cols-[minmax(520px,1fr)_minmax(420px,1fr)] gap-4">
      <!-- 좌측: 사용자 통계 -->
      <div class="rounded-xl border p-4">
        <h2 class="ty-body font-semibold mb-3">사용자 인원 통계</h2>

        <div v-if="store.loading && !store.userStats" class="ty-body">조회 중...</div>
        <div v-else-if="!store.userStats" class="ty-body">통계 데이터가 없습니다.</div>

        <div v-else class="space-y-3">
          <UserStatsChart :stats="store.userStats" />
        </div>
      </div>

      <!-- ✅ 우측 컬럼: 강의실/시험 동일 높이 -->
      <div class="grid grid-rows-2 gap-4 min-h-[500px] min-w-0">
        <!-- 우측 상단: 강의실 -->
        <div class="rounded-xl border p-4 flex flex-col min-w-0 cursor-pointer hover:bg-gray-50 transition"
          @click="$router.push('/admin/courseManagement')"
        >
          <h2 class="ty-body font-semibold mb-3">수업 중인 강의실</h2>

          <div v-if="store.loading && store.classrooms.length === 0" class="ty-body">조회 중...</div>
          <div v-else-if="store.classrooms.length === 0" class="ty-body">수업 중인 강의실이 없습니다.</div>

          <!-- ✅ 카드 내부만 스크롤 (높이는 동일) -->
          <div v-else class="flex-1 max-h-[240px] overflow-auto">
            <ul class="space-y-2">
              <li v-for="(c, idx) in store.classrooms" :key="idx" class="rounded-xl border p-4">
                <div class="w-full min-w-0">
                  <div class="flex items-start justify-between gap-3 w-full min-w-0">
                    <div class="ty-body font-semibold whitespace-nowrap">
                      {{ c.courseClass_className }}호
                    </div>

                    <!-- ✅ 폭 좁아지면 배지는 줄바꿈 대신 줄여서 잘림 방지 -->
                    <span
                      class="inline-flex items-center gap-1 rounded-full border bg-gray-50 px-3 py-1 ty-desc font-medium"
                      style="max-width: 160px;"
                      title="시간대"
                    >
                      <span class="inline-block h-2 w-2 rounded-full bg-blue-400"></span>
                      <span class="truncate">
                        {{ c.courseTime_startTime }} ~ {{ c.courseTime_endTime }}
                      </span>
                    </span>
                  </div>

                  <div class="ty-desc mt-1 truncate">
                    <span class="font-medium">과목</span> : {{ c.course_title }}
                  </div>

                  <div class="ty-desc mt-1">
                    <span class="font-medium">기간</span> :
                    {{ formatDate(c.course_startDate) }} ~ {{ formatDate(c.course_endDate) }}
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- 우측 하단: 시험 -->
        <div class="rounded-xl border p-4 flex flex-col min-w-0 cursor-pointer hover:bg-gray-50 transition" 
          @click="$router.push('/admin/exam/schedule')"
        >
          <h2 class="ty-body font-semibold mb-3">이번 달 시험 과목</h2>

          <div v-if="store.loading && store.exams.length === 0" class="ty-body">조회 중...</div>
          <div v-else-if="store.exams.length === 0" class="ty-body">이번 달 시험이 없습니다.</div>

          <!-- ✅ 카드 내부만 스크롤 (높이는 동일) -->
          <div v-else class="flex-1 max-h-[240px] overflow-auto">
            <ul class="space-y-2">
              <li v-for="(e, idx) in store.exams" :key="idx" class="rounded-lg border p-3">
                <div class="ty-body font-semibold truncate">{{ e.testSchedule_title }}</div>
                <div class="ty-desc">{{ formatDate(e.testSchedule_date) }}</div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 하단 커뮤니티 -->
      <div class="rounded-xl border p-4 xl:col-span-2">
        <h2 class="ty-body font-semibold mb-3">커뮤니티 (최근 5건)</h2>

        <!-- ✅ 3카드 동일 높이 -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- 공지사항 카드 -->
          <div
            class="rounded-xl border p-4 flex flex-col min-h-[220px] cursor-pointer hover:bg-gray-50 transition"
            @click="$router.push('/admin/notices')"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="ty-body font-semibold">공지 사항</div>
            </div>

            <div class="flex-1 overflow-auto max-h-[160px]">
              <ul v-if="store.recentNotices.length" class="space-y-2">
                <li
                  v-for="n in store.recentNotices"
                  :key="n.notice_id"
                  class="rounded-lg border p-3"
                >
                  <div class="ty-body font-semibold truncate">{{ n.title }}</div>
                  <div class="ty-desc mt-1 flex items-center justify-between gap-2">
                    <span class="truncate">{{ n.user ?? n.loginID ?? '-' }}</span>
                    <span class="whitespace-nowrap">{{ formatDate(n.reg_date) }}</span>
                  </div>
                </li>
              </ul>

              <div v-else class="ty-desc text-gray-500">최근 공지가 없습니다.</div>
            </div>
          </div>

          <!-- ✅ Q&A 카드 -->
          <div
            class="rounded-xl border p-4 flex flex-col min-h-[220px] cursor-pointer hover:bg-gray-50 transition"
            @click="$router.push('/admin/qna')"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="ty-body font-semibold">Q&amp;A (미답변)</div>
            </div>

            <!-- ✅ 리스트 많으면 카드 내부만 스크롤 -->
            <div class="flex-1 overflow-auto max-h-[160px]">
              <ul v-if="store.unansweredQna.length" class="space-y-2">
                <li
                  v-for="q in store.unansweredQna"
                  :key="q.postId"
                  class="rounded-lg border p-3"
                >
                  <div class="ty-body font-semibold truncate">{{ q.title }}</div>
                  <div class="ty-desc mt-1 flex items-center justify-between gap-2">
                    <span class="truncate">{{ q.writerName }}</span>
                    <span class="whitespace-nowrap">{{ formatDate(q.createdAt) }}</span>
                  </div>
                </li>
              </ul>

              <div v-else class="ty-desc text-gray-500">미답변 문의가 없습니다.</div>
            </div>

            
          </div>

          <!-- 설문조사 카드 -->
          <div class="rounded-xl border p-4 flex flex-col min-h-[220px] cursor-pointer hover:bg-gray-50 transition"
            @click="$router.push('/survey/survey')"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="ty-body font-semibold">설문 조사</div>
            </div>

            <div class="flex-1 overflow-auto max-h-[160px]">
              <ul v-if="store.recentSurveys.length" class="space-y-2">
                <li
                  v-for="s in store.recentSurveys"
                  :key="s.surveyId"
                  class="rounded-lg border p-3"
                >
                  <div class="ty-body font-semibold truncate">{{ s.title }}</div>
                  <div class="ty-desc mt-1 flex items-center justify-between gap-2">
                    <span class="truncate">{{ s.loginId }}</span>
                    <span class="whitespace-nowrap">{{ s.createdAt }}</span>
                  </div>
                </li>
              </ul>

              <div v-else class="ty-desc text-gray-500">최근 설문이 없습니다.</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAdminDashboardStore } from '../../stores/admin/dashboard';
import UserStatsChart from '../../pages/admin/dashboard/UserStatsChart.vue';

const store = useAdminDashboardStore();

const formatDate = (v: any) => {
  if (!v) return '';

  // 숫자면 timestamp(ms)
  if (typeof v === 'number') {
    const d = new Date(v);
    return d.toISOString().split('T')[0];
  }

  // 문자열이면 기존 방식
  const s = String(v);
  return s.includes(' ')
    ? s.split(' ')[0]
    : s;
};

onMounted(() => {
  store.fetchAll();
});
</script>