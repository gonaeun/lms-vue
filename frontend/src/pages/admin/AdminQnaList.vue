<template>
  <div class="p-6">
    <div class="bg-white rounded-2xl mb-6">
      <h1 class="ty-title">Q&A 관리자 모드</h1>
    </div>

    <div class="flex justify-between items-center mb-6">
      <div class="flex gap-4">
        <button @click="showModal = true" class="bg-red-500 text-white px-4 py-2 rounded-lg font-bold shadow-md">
          🔥 미답변 문의 확인
        </button>
      </div>
      <router-link to="/admin/qna/write" class="bg-blue-600 text-white px-5 py-2 rounded-lg">
        문의사항 작성
      </router-link>
    </div>

    <div class="bg-gray-50 p-4 rounded-xl mb-6 flex gap-3 items-center shadow-sm">
      <select v-model="searchParams.category" class="border p-2 rounded-md w-40">
        <option value="">전체 카테고리</option>
        <option v-for="cat in categories" :key="cat.categoryCode" :value="cat.categoryCode">
          {{ cat.categoryName }}
        </option>
      </select>
      
      <select v-model="searchParams.answerStatus" class="border p-2 rounded-md w-32">
        <option value="">답변 상태</option>
        <option value="N">답변대기</option>
        <option value="Y">답변완료</option>
      </select>

      <div class="relative flex-1">
        <input 
          v-model="searchParams.keyword" 
          @keyup.enter="handleSearch"
          placeholder="제목 또는 내용으로 검색" 
          class="w-full border p-2 rounded-md pr-10"
        />
        <button @click="handleSearch" class="absolute right-3 top-2 text-gray-500">🔍</button>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <QnaTable 
        :qnaList="list" 
        :totalCnt="total" 
        :page="currentPage" 
        :pageSize="pageSize" 
        rolePath="admin" 
      />
    </div>

    <div class="flex justify-center mt-8 gap-1">
      <button 
        v-for="p in totalPages" :key="p"
        @click="currentPage = p"
        :class="['px-4 py-2 border rounded-md', currentPage === p ? 'bg-blue-600 text-white' : 'bg-white']"
      >
        {{ p }}
      </button>
    </div>

    <UnansweredModal v-if="showModal" :isOpen="showModal" rolePath="admin" @close="showModal = false" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { qnaApi } from '../../components/qna/api/qnaApi.js';
import QnaTable from '../../components/qna/QnaTable.vue';
import UnansweredModal from '../../components/qna/UnansweredModal.vue';

const list = ref([]);
const total = ref(0);
const categories = ref([]);
const currentPage = ref(1);
const pageSize = 10;
const showModal = ref(false);

const searchParams = ref({
  category: '',
  answerStatus: '',
  keyword: ''
});

// 데이터 호출 함수
const fetchList = async () => {
  try {
    const pageSize = 10; // 페이지당 개수
    const params = {
      // 백엔드 paramMap.put("startNum", startNum)에 맞게 계산해서 전달
      startNum: (currentPage.value - 1) * pageSize, 
      pageSize: pageSize,
      page: currentPage.value,
      category: searchParams.value.category,
      keyword: searchParams.value.keyword,
      answerStatus: searchParams.value.answerStatus
    };
    
    const result = await qnaApi.fetchList('admin', params);
    console.log("QNA API result:", result); // 에러 확인용
    
    if (result) {
      list.value = result.qnaList || []; 
      total.value = result.totalCnt || 0;
      
      if (result.categories) {
        categories.value = result.categories;
      }
    } else {
      // 결과값이 비어있을 때 초기화
      list.value = [];
      total.value = 0;
    }
  } catch (err) {
    console.error("데이터 로드 실패:", err);
    list.value = [];
    total.value = 0;
  }
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchList();
};

const totalPages = computed(() => Math.ceil(total.value / pageSize) || 1);

onMounted(() => {
  fetchList();
});

watch(currentPage, () => {
  fetchList();
});
</script>