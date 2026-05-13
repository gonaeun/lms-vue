<template>
  <table class="w-full border-collapse text-sm table-fixed overflow-hidden">
    <thead>
      <tr class="bg-gray-100 border-b text-gray-600">
        <th class="p-3 w-16 text-center">번호</th>
        <th class="p-3 w-32 text-center">카테고리</th>
        <th class="p-3 text-left">제목</th>
        <th class="p-3 w-32 text-center">답변요청</th>
        <th class="p-3 w-28 text-center">작성일</th>
        <th class="p-3 w-24 text-center">작성자</th>
        <th class="p-3 w-28 text-center">상태</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="!qnaList || qnaList.length === 0">
        <td colspan="7" class="p-10 text-center text-gray-400">등록된 문의사항이 없습니다.</td>
      </tr>
      <tr v-for="(row, index) in qnaList" :key="row.postId" @click="goToDetail(row.postId)"
          class="border-b hover:bg-gray-50 cursor-pointer transition-colors">
        <td class="p-3 text-center text-gray-500">
          {{ totalCnt - ((page - 1) * pageSize) - index }}
        </td>
        <td class="p-3 text-center">
          <span class="bg-gray-200 px-2 py-1 rounded text-[11px] whitespace-nowrap">{{ row.categoryName }}</span>
        </td>
        <td class="p-3">
          <div class="truncate font-medium text-gray-800" :title="row.title">
            {{ row.title }}
          </div>
        </td>
        <td class="p-3 text-center text-gray-600 truncate" :title="row.requestTargetName">
          {{ row.requestTargetName || '전체' }}
        </td>
        <td class="p-3 text-center text-gray-500 whitespace-nowrap">
          {{ formatDate(row.createdAt) }}
        </td>
        <td class="p-3 text-center font-medium whitespace-nowrap">
          {{ row.writerName }}
        </td>
        <td class="p-3 text-center">
          <span :class="[
            'inline-block px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap',
            row.answerStatus === 'N' ? 'bg-red-50 text-red-500 border-red-200' : 'bg-blue-50 text-blue-500 border-blue-200'
          ]">
            {{ row.answerStatus === 'N' ? '답변 대기' : '답변 완료' }}
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import { useRouter } from 'vue-router';

const props = defineProps({
  qnaList: Array,
  totalCnt: Number,
  page: Number,
  pageSize: Number,
  rolePath: String
});

const router = useRouter();

const formatDate = (dateValue) => {
  if (!dateValue) return '-';
  const date = new Date(dateValue);
  return date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
};

const goToDetail = (postId) => {
  router.push(`/${props.rolePath}/qna/${postId}`);
};
</script>