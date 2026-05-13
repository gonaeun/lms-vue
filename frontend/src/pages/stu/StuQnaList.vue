<!-- src/pages/stu/StuQnaList.vue -->
<template>
  <div class="p-6">
    <div class="bg-white rounded-2xl mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Q&A 학생 페이지</h1>
    </div>

    <div class="flex justify-between items-center mb-6">
      <div class="text-sm text-gray-500">
        원하는 질문을 검색하거나 새 질문을 작성할 수 있어요.
      </div>
      <router-link
        to="/stu/qna/write"
        class="bg-yellow-400 text-white px-5 py-2 rounded-lg font-bold shadow-md hover:bg-yellow-500 transition-colors"
      >
        + 질문 작성
      </router-link>
    </div>

    <div class="bg-gray-50 p-4 rounded-xl mb-6 flex gap-3 items-center shadow-sm">
      <select v-model="searchParams.category" class="border p-2 rounded-md w-40 outline-none focus:ring-2 focus:ring-yellow-400/20">
        <option value="">전체 카테고리</option>
        <option v-for="cat in data.categories" :key="cat.categoryCode" :value="cat.categoryCode">
          {{ cat.categoryName }}
        </option>
      </select>

      <select v-model="searchParams.answerStatus" class="border p-2 rounded-md w-32 outline-none focus:ring-2 focus:ring-yellow-400/20">
        <option value="">답변 상태</option>
        <option value="N">답변대기</option>
        <option value="Y">답변완료</option>
      </select>

      <div class="relative flex-1">
      <input
        v-model="searchParams.keyword"
        @keyup.enter="handleSearch"
        placeholder="제목 또는 내용 검색"
        class="w-full border p-2 rounded-md pr-10 outline-none focus:ring-2 focus:ring-yellow-400/20"
        />
        <button @click="handleSearch" class="absolute right-3 top-2 text-gray-400 hover:text-yellow-500 transition-colors">
            🔍
          </button>
        </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <QnaTable
        :qnaList="data.list"
        :totalCnt="data.total"
        :page="currentPage"
        :pageSize="10"
        rolePath="stu"
      />
    </div>

    <div class="flex justify-center mt-8 gap-1">
      <button
        v-for="p in totalPages"
        :key="p"
        @click="currentPage = p"
        :class="[
          'px-4 py-2 border rounded-md transition-colors',
          currentPage === p ? 'bg-yellow-400 text-white border-yellow-400' : 'bg-white hover:bg-gray-50'
        ]"
      >
        {{ p }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useQna } from '../../components/qna/composables/useQna';
import QnaTable from '../../components/qna/QnaTable.vue';

const rolePath = 'stu';
const currentPage = ref(1);

// 학생 페이지: 카테고리 + 키워드만 사용
const searchParams = ref({
  category: '',
  answerStatus: '',
  keyword: '',
});

const { data, getList } = useQna(rolePath);

const loadList = () => {
  getList(currentPage.value, searchParams.value);
};

const handleSearch = () => {
  currentPage.value = 1;
  loadList();
};

const totalPages = computed(() => Math.ceil((data.value.total || 0) / 10) || 1);

onMounted(loadList);
watch(currentPage, loadList);
</script>
