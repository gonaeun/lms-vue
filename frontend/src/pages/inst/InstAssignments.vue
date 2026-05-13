<template>
  <div class="p-6 relative bg-gray-50">
    <div class="flex justify-between items-end mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="filter-group flex gap-3">
        <label v-for="status in statusOptions" :key="status.value" class="radio-label cursor-pointer">
          <input type="radio" :value="status.value" v-model="statusFilter" class="hidden" />
          <span class="px-5 py-2.5 rounded-xl text-sm font-bold transition-all inline-block shadow-sm"
                :class="statusFilter === status.value ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'">
            {{ status.label }}
          </span>
        </label>
      </div>

      <div class="action-group flex items-center gap-3">
        <select v-model="selectedCourseId" 
                class="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[200px] shadow-sm cursor-pointer">
          <option value="">전체 과정 선택</option>
          <option v-for="c in teacherCourseList" :key="c.course_id" :value="c.course_id">
            {{ c.course_title || c.course_name || c.course_nm || c.title }}
          </option>
        </select>
      </div>
    </div>

    <div class="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
      <table class="w-full border-collapse">
        <thead class="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-widest border-b">
          <tr>
            <th class="p-4 text-center w-20">번호</th>
            <th class="p-4 text-center w-32">과정명</th>
            <th class="p-4 text-left">과제명</th>
            <th class="p-4 text-center w-28">시작일</th>
            <th class="p-4 text-center w-28">마감일</th>
            <th class="p-4 text-center w-24">남은일수</th>
            <th class="p-4 text-center w-24">상태</th>
            <th class="p-4 text-center w-20">다운로드</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedAssignments" :key="item.homework_code" 
              @dblclick="getStatusText(item.start_date, item.end_date) !== '마감' ? openEditModal(item) : null" 
              class="border-b last:border-0 transition-colors"
              :class="getStatusText(item.start_date, item.end_date) === '마감' 
                      ? 'bg-gray-100/70 grayscale-active cursor-not-allowed' 
                      : 'hover:bg-blue-50/30 cursor-pointer group'">
            
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="p-4 text-center text-gray-500 text-sm font-medium">{{ item.course_name || '명칭없음' }}</td>
            <td class="p-4 text-left font-bold text-gray-700 text-sm">
              {{ item.title }}
              <span v-if="getStatusText(item.start_date, item.end_date) === '마감'" class="ml-2 text-[10px] text-gray-400 font-normal italic">[수정불가]</span>
            </td>
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ item.start_date }}</td>
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ item.end_date }}</td>
            <td class="p-4 text-center">
              <span :class="getDDay(item.start_date, item.end_date).includes('D-') ? 'text-red-500 font-black' : 'text-blue-500 font-black'" class="text-xs">
                {{ getDDay(item.start_date, item.end_date) }}
              </span>
            </td>
            <td class="p-4 text-center text-gray-500 text-xs font-medium">{{ getStatusText(item.start_date, item.end_date) }}</td>
            <td class="p-4 text-center">
              <span @click.stop="handleDownload(item)" class="cursor-pointer hover:scale-125 transition-transform inline-block text-lg" title="다운로드">📥</span>
            </td>
          </tr>
          <tr v-if="filteredAssignments.length === 0">
            <td colspan="8" class="p-16 text-center text-gray-300 font-medium">데이터가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-10 flex justify-center items-center px-2 relative">
      <div class="flex gap-2">
        <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30">이전</button>
        <div class="flex gap-1">
          <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                  :class="['w-8 h-8 rounded-xl text-xs font-bold transition-all', currentPage === page ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border border-gray-100']">
            {{ page }}
          </button>
        </div>
        <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30">다음</button>
      </div>
      <button @click="openAddModal" class="absolute right-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95">과제등록</button>
    </div>

    <transition name="slide">
      <aside v-if="isModalOpen" class="fixed top-0 right-0 w-1/3 min-w-[450px] h-full bg-white shadow-2xl z-50 p-8 border-l overflow-y-auto rounded-l-[2.5rem]">
        <div class="flex justify-between items-center mb-8 border-b pb-4">
          <h2 class="text-xl font-black text-gray-800">{{ assignmentForm.homework_code ? '과제 정보 수정' : '신규 과제 생성' }}</h2>
          <button @click="isModalOpen = false" class="text-gray-300 hover:text-black text-2xl">✕</button>
        </div>
        
        <div class="space-y-6">
          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">대상 과정 선택</label>
            <select v-model="assignmentForm.course_id" class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 font-medium text-sm">
              <option value="">과정을 선택하세요</option>
              <option v-for="course in teacherCourseList" :key="course.course_id" :value="course.course_id">
                {{ course.course_title || course.title }}
              </option>
            </select>
          </div>
          
          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">과제 제목</label>
            <input v-model="assignmentForm.title" type="text" class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 font-medium text-sm" />
          </div>
          
          <div class="flex gap-4">
            <div class="flex-1"><label class="block mb-2 text-[11px] font-bold text-gray-400 uppercase">시작</label><input v-model="assignmentForm.start_date" type="date" class="w-full border-2 border-gray-100 p-3 rounded-xl bg-gray-50" /></div>
            <div class="flex-1"><label class="block mb-2 text-[11px] font-bold text-gray-400 uppercase">마감</label><input v-model="assignmentForm.end_date" type="date" class="w-full border-2 border-gray-100 p-3 rounded-xl bg-gray-50" /></div>
          </div>
          
          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">상세 내용</label>
            <textarea v-model="assignmentForm.content" class="w-full border-2 border-gray-100 p-4 rounded-2xl h-40 outline-none focus:border-blue-600 bg-gray-50 text-sm resize-none"></textarea>
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">과제 파일 첨부</label>
            <div class="flex items-center gap-3">
              <label class="flex-1 border-2 border-dashed border-gray-200 p-4 rounded-xl bg-gray-50 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all text-center group">
                <div class="flex flex-col items-center">
                  <span class="text-lg mb-1 group-hover:scale-110 transition-transform">📁</span>
                  <span class="text-[12px] text-gray-500 font-bold">
                    {{ fileName || '여기를 클릭하여 파일 업로드' }}
                  </span>
                </div>
                <input type="file" @change="onFileChange" class="hidden" />
              </label>
              <button v-if="fileName" @click="fileName = ''; assignmentForm.file = null" 
                      class="px-3 py-1 bg-red-50 text-red-500 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">삭제</button>
            </div>
          </div>

          <div class="flex gap-3 pt-8 border-t border-gray-50">
            <button @click="submitForm" :disabled="isLoading" class="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 disabled:bg-gray-400">
              {{ isLoading ? '처리 중...' : (assignmentForm.homework_code ? '수정 완료' : '과제 생성') }}
            </button>
            <button v-if="assignmentForm.homework_code" @click="handleRemove(assignmentForm.homework_code)" class="flex-1 bg-red-600 text-white py-4 rounded-2xl font-black hover:bg-red-600 transition-all">삭제</button>
            <button @click="isModalOpen = false" class="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-200">취소</button>
          </div>
        </div>
      </aside>
    </transition>
    
    <div v-if="isModalOpen" @click="isModalOpen = false" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { fetchHomeworkList, fetchTeacherCourseList, insertAssignment, deleteAssignment, updateAssignment, downloadAssignmentFile } from '../kstapi';
import myApi from '../kstapi';

// [1] 상태 변수
const statusFilter = ref('전체');
const selectedCourseId = ref('');
const assignments = ref([]); 
const teacherCourseList = ref([]);
const instructorName = ref('');
const isModalOpen = ref(false);
const fileName = ref(''); // 파일명 표시용
const isLoading = ref(false);
const currentPage = ref(1);
const itemsPerPage = 5;

const statusOptions = [
  { label: '전체', value: '전체' },
  { label: '예정', value: '진행 예정' }, 
  { label: '진행중', value: '진행중' },
  { label: '마감', value: '마감' }
];

const assignmentForm = ref({ 
  homework_code: '', 
  course_id: '', 
  title: '', 
  content: '', 
  start_date: '', 
  end_date: '', 
  file: null 
});

// [2] 필터링 로직
const filteredAssignments = computed(() => {
  return assignments.value.filter(item => {
    const itemStatus = getStatusText(item.start_date, item.end_date);
    const filterStatus = statusFilter.value;
    const matchStatus = filterStatus === '전체' || itemStatus === filterStatus;
    const matchCourse = !selectedCourseId.value || String(item.course_id) === String(selectedCourseId.value);
    return matchStatus && matchCourse;
  });
});

// [3] 페이지네이션
const paginatedAssignments = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredAssignments.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(filteredAssignments.value.length / itemsPerPage) || 1);
const displayedPages = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

// [4] 서버 데이터 로드
const loadData = async () => {
  try {
    const res = await fetchHomeworkList();
    if (res) assignments.value = res; 
  } catch (error) {
    console.error("데이터 로드 에러:", error);
  }
};

// [5] 날짜 및 상태 함수
const getDDay = (startDate, endDate) => {
  if (!endDate) return "-";
  const today = new Date().setHours(0,0,0,0);
  const start = new Date(startDate).setHours(0,0,0,0);
  const end = new Date(endDate).setHours(0,0,0,0);
  if (today < start) return "진행 예정";
  if (today > end) return "마감";
  const diffDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  return diffDays === 0 ? "D-Day" : `D-${diffDays}`;
};

const getStatusText = (startDate, endDate) => {
  const now = new Date().setHours(0,0,0,0);
  const start = new Date(startDate).setHours(0,0,0,0);
  const end = new Date(endDate).setHours(0,0,0,0);
  if (now < start) return '진행 예정';
  if (now > end) return '마감';
  return '진행중';
};

const goTopage = (p) => { if (p >= 1 && p <= totalPages.value) currentPage.value = p; };

// [6] 모달 및 파일 핸들링
const openAddModal = () => { 
  assignmentForm.value = { homework_code: '', course_id: '', title: '', content: '', start_date: '', end_date: '', file: null }; 
  fileName.value = ''; 
  isModalOpen.value = true; 
};

const openEditModal = (item) => { 
  assignmentForm.value = { ...item, file: null }; 
  fileName.value = ''; 
  isModalOpen.value = true; 
};

const onFileChange = (e) => { 
  const file = e.target.files[0]; 
  if (file) { 
    fileName.value = file.name; 
    assignmentForm.value.file = file; 
  } 
};

// [7] 등록 및 수정 실행
const submitForm = async () => {
  if (!assignmentForm.value.course_id || !assignmentForm.value.title) {
    return alert("필수 정보를 입력하세요.");
  }
  
  try {
    isLoading.value = true;
    if (assignmentForm.value.homework_code) {
      await updateAssignment(assignmentForm.value);
    } else {
      await insertAssignment(assignmentForm.value);
    }
    isModalOpen.value = false;
    await loadData(); 
  } catch (error) { 
    console.error("제출 에러 상세:", error.response?.data || error.message); 
    alert("처리 중 오류가 발생했습니다.");
  } finally { 
    isLoading.value = false; 
  }
};

const handleRemove = async(code) =>{
  if(!confirm("삭제하시겠습니까?")) return;
  try {
    const res = await deleteAssignment(code);
    if(res > 0) { await loadData(); isModalOpen.value = false; }
  } catch(error) { alert("제출물이 있는 과제는 삭제 불가"); }
};

// ⭐ [수정됨] 파일 다운로드 핸들러
const handleDownload = (item) => {
  // DB에서 조회된 file_id 또는 fileList의 첫 번째 ID 추출
  const fileId = item.file_id || (item.fileList && item.fileList.length > 0 ? item.fileList[0].file_id : null);
  
  if (!fileId) {
    return alert("첨부된 파일이 없습니다.");
  }
  
  // kstapi.ts의 window.location.href 방식 함수 호출
  downloadAssignmentFile(fileId);
};

onMounted(async () => {
  try {
    const res = await myApi.get('/inst/getInstName');
    instructorName.value = res.data;
    const courseRes = await fetchTeacherCourseList();
    teacherCourseList.value = courseRes || [];
    await loadData(); 
  } catch (err) { console.error(err); }
});

</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
.grayscale-active { filter: grayscale(80%); opacity: 0.6; }
</style>