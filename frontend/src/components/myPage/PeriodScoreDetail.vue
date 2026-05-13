<template>
  <div class="overflow-hidden">
    <div v-if="loading" class="flex justify-center py-10">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-100 border-b border-gray-200">
            <th class="px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider text-center">차시</th>
            <th class="px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider text-center">내 점수</th>
            <th class="px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider text-center">만점</th>
            <th class="px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider text-center">성취도</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="(p, idx) in scores" :key="idx" class="hover:bg-blue-50/30 transition">
            <td class="px-6 py-4 text-sm text-slate-700 text-center font-medium">{{ p.period }}차시</td>
            <td class="px-6 py-4 text-sm text-blue-600 text-center font-bold">{{ p.studentScore ?? 0 }}점</td>
            <td class="px-6 py-4 text-sm text-slate-500 text-center">{{ p.totalScore ?? 0 }}점</td>
            <td class="px-6 py-4 text-center">
              <span 
                class="px-2 py-1 text-[11px] rounded-full font-bold"
                :class="(p.studentScore / p.totalScore) >= 0.6 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ Math.round((p.studentScore / p.totalScore) * 100) || 0 }}%
              </span>
            </td>
          </tr>
          <tr v-if="scores.length === 0">
            <td colspan="4" class="px-6 py-10 text-center text-gray-400 text-sm">
              데이터가 없습니다.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { studentApi } from '../../stores/myPage/stuApi';

const props = defineProps({
  courseId: {
    type: Number,
    required: true
  }
});

const emit = defineEmits<{
  (e: "close"): void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
}>();
const scores = ref<any[]>([]);
const loading = ref(false);

const loadScores = async (id: number) => {
  try {
    loading.value = true;
    const data = await studentApi.fetchPeriodScores(id);
    scores.value = data.periodScores || [];
  } catch (err) {
    console.error(err);
    emit("notify",{title:"서버 오류",content:"차시별 점수를 불러오지 못했습니다."});
  } finally {
    loading.value = false;
  }
};

// ID가 바뀔 때마다 다시 로드 (싱글뷰 대응)
watch(() => props.courseId, (newId) => {
  if (newId) loadScores(newId);
});

onMounted(() => {
  if (props.courseId) loadScores(props.courseId);
});
</script>