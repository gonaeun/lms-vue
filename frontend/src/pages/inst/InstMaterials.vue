<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div>
        <h2 class="text-xl font-black text-gray-800">📚 학습 자료 관리</h2>
        <p class="text-xs text-gray-400 mt-1">강의별 학습 자료를 업로드하고 관리할 수 있습니다.</p>
      </div>
      
      <div class="flex items-center gap-3">
        <select v-model="searchCourseId" 
                class="border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[200px] cursor-pointer">
          <option value="">전체 과정 보기</option>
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
            <th class="p-4 text-center">학습 자료 제목</th> 
            <th class="p-4 text-center w-32">등록일</th>
            <th class="p-4 text-center w-32">수정일</th>
            <th class="p-4 text-center w-24">다운로드</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedMaterials" :key="item.materials_id || index"
              @dblclick="openEditModal(item)"
              class="border-b last:border-0 hover:bg-blue-50/30 transition-colors cursor-pointer group">
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="p-4 text-center">
              <span class="px-3 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-bold">
                {{ item.course_title }}
              </span>
            </td>
            <td class="p-4 text-center font-bold text-gray-700 text-sm group-hover:text-blue-600 transition-colors">
              {{ item.title }}
            </td>
            <td class="p-4 text-center text-gray-400 text-xs">{{ item.register_date }}</td>
            <td class="p-4 text-center text-gray-400 text-xs">{{ item.update_date || '-' }}</td>
            <td class="p-4 text-center">

             <button 
               @click.stop="handleDownload(item.file_id)" 
               class="text-lg hover:scale-125 transition-transform" 
               title="다운로드"
               >
                📥
              </button>            
               </td>
          </tr>
          <tr v-if="filteredMaterials.length === 0">
            <td colspan="6" class="p-20 text-center text-gray-300 font-medium">조회된 학습 자료가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-10 flex justify-center items-center px-2 relative">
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
      <button @click="openAddModal" class="absolute right-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all">자료 등록</button>
    </div>

    <transition name="slide">
      <aside v-if="showModal" class="fixed top-0 right-0 w-1/3 min-w-[450px] h-full bg-white shadow-2xl z-50 p-8 border-l rounded-l-[2.5rem] flex flex-col">
        <div class="flex justify-between items-center mb-8 border-b pb-4">
          <h2 class="text-xl font-black text-gray-800">{{ isEditMode ? '자료 정보 수정' : '새 자료 등록' }}</h2>
          <button @click="closeModal" class="text-gray-300 hover:text-black text-2xl">✕</button>
        </div>

        <div class="flex-1 space-y-6 overflow-y-auto pr-2 custom-scroll">
          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">대상 과정 선택</label>
            <select v-model="addForm.course_id" class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 text-sm font-medium">
              <option value="">과정을 선택해 주세요</option>
              <option v-for="c in courseList" :key="c.course_id" :value="c.course_id">
                {{ c.course_title }}
              </option>
            </select>
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">자료 제목</label>
            <input v-model="addForm.title" type="text" placeholder="자료 제목을 입력하세요" 
                   class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 text-sm font-medium" />
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">
              {{ isEditMode ? '수정일' : '등록일' }}
            </label>
            <input v-model="currentDisplayDate" type="date" readonly
                   class="w-full border-2 border-gray-100 p-3 rounded-xl bg-gray-200 text-sm text-gray-500 cursor-not-allowed" />
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">파일 첨부</label>
            <div class="relative border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer bg-gray-50/50">
              <input type="file" @change="handleFileChange" class="absolute inset-0 opacity-0 cursor-pointer" />
              <div class="text-gray-400">
                <span class="text-2xl block mb-2">📁</span>
                <p class="text-xs font-bold">{{ fileName || '클릭하거나 파일을 드래그하여 업로드' }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3 pt-8 border-t mt-6">
          <button @click="submitInsert" class="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all">
            {{ isEditMode ? '수정 완료' : '자료 저장' }}
          </button>
          <button v-if="isEditMode" @click="handleRemove(addForm.materials_id)" class="flex-1 bg-red-50 text-red-600 py-4 rounded-2xl font-black hover:bg-red-100 transition-all">
            삭제
          </button>
          <button @click="closeModal" class="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all">
            취소
          </button>
        </div>
      </aside>
    </transition>

    <div v-if="showModal" @click="closeModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"></div>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive, computed } from 'vue';
import { fetchMaterialsList, insertMaterial, fetchTeacherCourseList, deleteMaterial, updateMaterials, downloadFile } from '../kstapi2';

const materials = ref([]);
const courseList = ref([]);
const isLoading = ref(false);
const showModal = ref(false);
const isEditMode = ref(false);
const searchCourseId = ref('');
const fileName = ref('');

// [추가] 페이지네이션 관련 상태 변수
const currentPage = ref(1);
const itemsPerPage = 10;

const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
}

const addForm = reactive({
  materials_id: null,
  course_id: '',
  title: '',
  register_date: '',
  update_date: '',
  file_id: null,
  file: null
});

const currentDisplayDate = computed(() => {
  return isEditMode.value ? addForm.update_date : addForm.register_date;
});

const filteredMaterials = computed(() => {
  // [수정] 필터링 시 첫 페이지로 이동 로직 보완
  const filtered = !searchCourseId.value 
    ? materials.value 
    : materials.value.filter(m => String(m.course_id) === String(searchCourseId.value));
  return filtered;
});

// [추가] 페이지네이션 계산 로직
const paginatedMaterials = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredMaterials.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(filteredMaterials.value.length / itemsPerPage) || 1);

const displayedPages = computed(() => {
  return Array.from({ length: totalPages.value }, (_, i) => i + 1);
});

const goTopage = (p) => {
  if (p >= 1 && p <= totalPages.value) {
    currentPage.value = p;
  }
};

const openAddModal = () => {
  isEditMode.value = false;
  resetForm();
  addForm.register_date = getTodayDate();
  addForm.update_date = getTodayDate();
  showModal.value = true;
};

const openEditModal = (item) => {
  isEditMode.value = true;
  Object.assign(addForm, { ...item, file: null });
  addForm.update_date = getTodayDate();
  fileName.value = ''; 
  showModal.value = true;
};

const resetForm = () => {
  Object.assign(addForm, { 
    materials_id: null, 
    course_id: '', 
    title: '', 
    register_date: getTodayDate(), 
    update_date: getTodayDate(), 
    file: null 
  });
  fileName.value = '';
};

const closeModal = () => { showModal.value = false; };

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    addForm.file = file;
    fileName.value = file.name;
  }
};

const submitInsert = async () => {
  if (!addForm.course_id || !addForm.title) {
    return alert("과정 선택 및 제목을 입력하세요.");
  }

  try {
    isLoading.value = true;
    let res;
    
    if (isEditMode.value) {
      res = await updateMaterials(addForm);
    } else {
      if (!addForm.file) return alert("등록할 파일을 선택해 주세요.");
      res = await insertMaterial(addForm);
    }

    if (res.status === 200) {
      alert(isEditMode.value ? "수정되었습니다." : "등록되었습니다.");
      closeModal();
      await loadData();
    }
  } catch (error) {
    console.error(error);
    alert("처리 중 오류가 발생했습니다.");
  } finally {
    isLoading.value = false;
  }
};

const handleRemove = async (materialsId) => {
  if (!confirm("정말 삭제하시겠습니까?")) return;
  try {
    const res = await deleteMaterial(materialsId, addForm.file_id);
    if (res.status === 200) {
      alert("삭제되었습니다.");
      closeModal();
      await loadData();
    }
  } catch (error) {
    alert("삭제 중 오류가 발생했습니다.");
  }
};

const loadData = async () => {
  isLoading.value = true;
  try {
    // 백엔드 전체 데이터를 가져와 프론트에서 페이징 처리하는 방식 유지
    const res = await fetchMaterialsList({ currentPage: 1, pageSize: 100 });
    if (res && res.materialList) materials.value = res.materialList;
  } finally { isLoading.value = false; }
};

const loadCourses = async () => {
  const res = await fetchTeacherCourseList();
  courseList.value = res || [];
};

onMounted(() => { 
  loadData(); 
  loadCourses(); 
});


// <script setup> 내 로직
const handleDownload = (fileId) => {
  if (!fileId) {
    alert("첨부된 파일이 없습니다.");
    return;
  }
  downloadFile(fileId); // import한 함수 호출
};
</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }

.custom-scroll::-webkit-scrollbar { width: 4px; }
.custom-scroll::-webkit-scrollbar-track { background: #f1f1f1; }
.custom-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
</style>