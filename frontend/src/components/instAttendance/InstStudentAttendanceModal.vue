<template>
  <div class="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
      <div class="bg-slate-50 px-6 py-4 border-b flex justify-between items-center">
        <h3 class="font-bold text-slate-800 text-lg">
          <span class="text-blue-600">{{ student?.stu_nm || student?.stu_name }}</span> 학생 상세 내역
        </h3>
        <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
      </div>

      <div class="p-6 max-h-[400px] overflow-y-auto">
        <table class="w-full text-sm">
          <tbody class="divide-y divide-slate-100">
            <tr v-for="detail in details" :key="detail.att_date">
              <td class="py-3 text-slate-600">{{ detail.att_date }}</td>
              <td class="py-3 text-center">
                <span class="font-bold">{{ getStatusName(detail.att_sta_code) }}</span>
              </td>
            </tr>
            <tr v-if="!details || details.length === 0">
              <td colspan="2" class="py-10 text-center text-slate-400">내역이 없습니다.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-4 bg-slate-50 border-t text-right">
        <button @click="$emit('close')" class="px-5 py-2 bg-white border rounded-lg">닫기</button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  isOpen: Boolean,
  student: Object,
  details: Array
});
defineEmits(['close']);

const getStatusName = (code) => {
  const statusMap = { 1: '출석', 2: '지각', 0: '결석', 3: '조퇴', 4: '외출' };
  return statusMap[Number(code)] || '미입력';
};

const statusClass = (code) => {
  const classes = {
    1: 'bg-blue-50 text-blue-600',
    0: 'bg-red-50 text-red-600',
    2: 'bg-orange-50 text-orange-600',
    3: 'bg-slate-50 text-slate-600'
  };
  return `px-2 py-1 rounded-md text-xs font-bold ${classes[code] || ''}`;
};
</script>