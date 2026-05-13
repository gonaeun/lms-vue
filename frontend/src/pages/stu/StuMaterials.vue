<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div>
        <h2 class="text-xl font-black text-gray-800">📖 학습 자료실</h2>
        <p class="text-xs text-gray-400 mt-1">수강 중인 강의의 학습 자료를 확인하고 다운로드할 수 있습니다.</p>
      </div>
      
      <div class="flex items-center gap-3">
        <select v-model="selectedCourseId" 
                @change="handleCourseChange"
                class="border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[220px] shadow-sm cursor-pointer">
          <option value="">전체 수강 과정</option>
          <option v-for="c in courseList" :key="c.course_id" :value="c.course_id">
            {{ c.course_title }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="isLoading" class="flex flex-col items-center justify-center py-20">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      <p class="text-gray-400 mt-4 font-medium">자료를 불러오는 중입니다...</p>
    </div>

    <div v-else class="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
      <table class="w-full border-collapse">
        <thead class="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-widest border-b">
          <tr>
            <th class="p-4 text-center w-20">번호</th>
            <th class="p-4 text-center w-40">과정명</th>
            <th class="p-4 text-center w-32">강사명</th> 
            <th class="p-4 text-center">학습 자료 제목</th> 
            <th class="p-4 text-center w-40">등록일</th>
            <th class="p-4 text-center w-24">다운로드</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedMaterials" :key="item.materials_id || index"
              class="border-b last:border-0 hover:bg-blue-50/30 transition-colors group">
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="p-4 text-center">
              <span class="px-3 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-bold">
                {{ item.course_title }}
              </span>
            </td>
            <td class="p-4 text-center text-gray-500 text-sm font-medium">
              {{ item.teacher_name || '담당강사' }}
            </td>
            <td class="p-4 text-center font-bold text-gray-700 text-sm group-hover:text-blue-600 transition-colors">
              {{ item.title }}
            </td>
            <td class="p-4 text-center text-gray-400 text-xs font-medium">
              {{ item.register_date ? item.register_date.split(' ')[0] : '-' }}
            </td>
            <td class="p-4 text-center">
              <button @click="handleDownload(item)" 
                      class="hover:scale-125 transition-transform inline-block text-lg" 
                      title="자료 다운로드">
                📥
              </button>
            </td>
          </tr>
          <tr v-if="materials.length === 0">
            <td colspan="6" class="p-20 text-center text-gray-300 font-medium">조회된 학습 자료가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-10 flex justify-center items-center px-2">
      <div class="flex gap-2">
        <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">이전</button>
        <div class="flex gap-1">
          <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                  :class="['w-8 h-8 rounded-xl text-xs font-bold transition-all', currentPage === page ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50']">
            {{ page }}
          </button>
        </div>
        <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">다음</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { fetchStudentMaterialsList, fetchStudentCourseList, downloadFile, API_BASE } from '../kstapi2';
import myApi from '../kstapi2';

const materials = ref([]);
const courseList = ref([]);
const selectedCourseId = ref('');
const isLoading = ref(false);

const currentPage = ref(1);
const itemsPerPage = 10;

const paginatedMaterials = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return materials.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(materials.value.length / itemsPerPage) || 1);

const displayedPages = computed(() => {
  return Array.from({ length: totalPages.value }, (_, i) => i + 1);
});

const goTopage = (p) => {
  if (p >= 1 && p <= totalPages.value) {
    currentPage.value = p;
  }
};

const handleCourseChange = () => {
  currentPage.value = 1;
  loadData();
};

const loadData = async () => {
  isLoading.value = true;
  try {
    const params = { 
      currentPage: 1, 
      pageSize: 100, 
      course_id: selectedCourseId.value || '' 
    };
    const res = await fetchStudentMaterialsList(params);
    if (res && res.materialList) {
      materials.value = res.materialList;
    }
  } catch (error) {
    console.error("자료 로드 실패:", error);
  } finally {
    isLoading.value = false;
  }
};

const loadCourses = async () => {
  try {
    const res = await fetchStudentCourseList(); // kstapi2의 함수 사용
    courseList.value = res || [];
  } catch (err) {
    console.error("과정 로드 실패:", err);
  }
};

// ⭐ 파일 다운로드 핸들러 수정
const handleDownload = (item) => {
  if (!item.file_id) return alert("다운로드할 파일 정보가 없습니다.");
  
  // kstapi2.ts의 공용 함수 호출 ('stu' 인자 추가)
  downloadFile(item.file_id, 'stu');
};

onMounted(async () => {
  await loadCourses();
  await loadData();
});
</script>

<style scoped>
.animate-spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.custom-scroll::-webkit-scrollbar { width: 4px; }
.custom-scroll::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
</style>