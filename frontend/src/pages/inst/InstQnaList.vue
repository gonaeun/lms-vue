<template>
  <div class="p-6">
    <div class="bg-white rounded-2xl mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Q&A 강사 전용 페이지</h1>
    </div>

    <div class="flex justify-between items-center mb-6">
      <button @click="showModal = true" class="bg-orange-500 text-white px-4 py-2 rounded-lg font-bold shadow-md hover:bg-orange-600 transition-colors">
        🔥 내 답변을 기다리는 질문들 
      </button>
      <router-link to="/inst/qna/write" class="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors">
        문의사항 작성
      </router-link>
    </div>

    <div class="bg-gray-50 p-4 rounded-xl mb-6 flex gap-3 items-center shadow-sm">
      <select v-model="searchParams.category" class="border p-2 rounded-md w-40">
        <option value="">전체 카테고리</option>
        <option v-for="cat in data.categories" :key="cat.categoryCode" :value="cat.categoryCode">
          {{ cat.categoryName }}
        </option>
      </select>

      <select v-model="searchParams.answerStatus" class="border p-2 rounded-md w-32 outline-none">
        <option value="">답변 상태</option>
        <option value="N">답변대기</option>
        <option value="Y">답변완료</option>
      </select>

      <div class="relative flex-1">
        <input
          v-model="searchParams.keyword"
          @keyup.enter="handleSearch"
          placeholder="제목 또는 내용으로 검색"
          class="w-full border p-2 rounded-md pr-10 outline-none"
        />
        <button @click="handleSearch" class="absolute right-3 top-2 text-gray-500">🔍</button>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <QnaTable 
        :qnaList="data.list" 
        :totalCnt="data.total" 
        :page="currentPage" 
        :pageSize="10" 
        rolePath="inst" 
      />
    </div>

    <div class="flex justify-center mt-8 gap-1">
      <button 
        v-for="p in totalPages" :key="p"
        @click="currentPage = p"
        :class="['px-4 py-2 border rounded-md transition-colors', currentPage === p ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-50']"
      >
        {{ p }}
      </button>
    </div>

    <UnansweredModal v-if="showModal" :isOpen="showModal" @close="showModal = false" rolePath="inst" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useQna } from '../../components/qna/composables/useQna';
import QnaTable from '../../components/qna/QnaTable.vue';
import UnansweredModal from '../../components/qna/UnansweredModal.vue';

const currentPage = ref(1);
const showModal = ref(false);
const searchParams = ref({ category: '', answerStatus: '', keyword: '' });

const { data, getList } = useQna('inst');

const handleSearch = () => {
  currentPage.value = 1;
  loadList();
};

const loadList = () => {
  getList(currentPage.value, searchParams.value);
};

const totalPages = computed(() => Math.ceil(data.value.total / 10) || 1);

onMounted(loadList);
watch(currentPage, loadList);
</script>