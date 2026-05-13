<template>
  <div class="space-y-3">
    <div class="grid grid-cols-2 gap-3">
      <StatBox label="총 사용자" :value="stats.totalUsers" />
      <StatBox label="학생" :value="stats.students" class="cursor-pointer hover:bg-gray-50 rounded-lg transition" @click="goStu" />
      <StatBox label="강사" :value="stats.teachers" class="cursor-pointer hover:bg-gray-50 rounded-lg transition" @click="goInst" />
      <StatBox label="이번달 신규" :value="stats.newUsers" />
    </div>

    <div class="rounded-lg border p-3 h-96">
      <canvas ref="canvasRef" class="block w-full h-full" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import Chart from 'chart.js';
import StatBox from './StatBox.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const goInst = () => router.push('/admin/inst'); // 학생 클릭 → 강사목록
const goStu  = () => router.push('/admin/stu');

type UserStats = {
  totalUsers: number;
  students: number;
  teachers: number;
  newUsers: number;
};

const props = defineProps<{
  stats: UserStats;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
let chart: Chart | null = null;

const buildChart = () => {
  if (!canvasRef.value) return;

  // 기존 차트 있으면 제거(중복 생성 방지)
  if (chart) {
    chart.destroy();
    chart = null;
  }

  const ctx = canvasRef.value.getContext('2d');
  if (!ctx) return;

  chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['총 사용자', '학생', '강사', '신규'],
    datasets: [
      {
        label: '인원(명)',
        data: [
          props.stats.totalUsers,
          props.stats.students,
          props.stats.teachers,
          props.stats.newUsers,
        ],
        backgroundColor: [
          '#4F6BED', // 총 사용자 - 파랑
          '#22C55E', // 학생 - 초록
          '#22B8CF', // 강사 - 청록
          '#FACC15', // 신규 - 노랑
        ],
        borderColor: [
          '#4F6BED',
          '#22C55E',
          '#22B8CF',
          '#FACC15',
        ],
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    legend: { display: false },

    tooltips: {
      callbacks: {
        // 기존 라벨
        label: function (tooltipItem: any, data: any) {
          const label = data.labels[tooltipItem.index];
          const value = data.datasets[tooltipItem.datasetIndex].data[tooltipItem.index];
          return `${label} 인원(명): ${value}`;
        },

        // ✅ 여기서 한 줄 추가
        afterLabel: function (tooltipItem: any, data: any) {
          if (tooltipItem.index === 1 || tooltipItem.index === 2) {
            const label = data.labels[tooltipItem.index];
            return `클릭 시 ${label} 목록으로 이동`;
          }
          return '';
        },
      },
    },

    // ✅ hover 판정 잘 잡히게
    hover: {
      mode: 'nearest',
      intersect: true,
      onHover: function (event: any, activeElements: any[]) {
        const canvas = event?.target as HTMLCanvasElement | null; // ✅ 2.x는 event.target
        if (!canvas) return;
        canvas.style.cursor = activeElements && activeElements.length ? 'pointer' : 'default';
      },
    },

    scales: {
      yAxes: [{ ticks: { beginAtZero: true, precision: 0 } }],
    },

    // ✅ 클릭 라우팅
    onClick: function (_event: any, activeElements: any[]) {
      if (!activeElements || activeElements.length === 0) return;

      const idx = activeElements[0]._index; // 0:총, 1:학생, 2:강사, 3:신규
      if (idx === 1) router.push('/admin/stu');
      if (idx === 2) router.push('/admin/inst');
    },
  },
});

  
};

onMounted(() => {
  buildChart();
});

watch(
  () => props.stats,
  () => buildChart(),
  { deep: true }
);

onBeforeUnmount(() => {
  if (chart) chart.destroy();
});
</script>