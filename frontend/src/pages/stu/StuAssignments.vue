<template>
  <div class="p-6 relative bg-gray-50 min-h-full">
    <div class="flex justify-between items-end mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="filter-group flex gap-3">
        <label v-for="status in statusOptions" :key="status.value" class="radio-label cursor-pointer">
          <input type="radio" :value="status.value" v-model="statusFilter" class="hidden" @change="handleFilterChange" />
          <span class="px-5 py-2.5 rounded-xl text-sm font-bold transition-all inline-block shadow-sm"
                :class="statusFilter === status.value ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'">
            {{ status.label }}
          </span>
        </label>
      </div>

      <div class="action-group flex items-center gap-3">
        <select v-model="selectedCourseId" @change="handleFilterChange" 
                class="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[200px] shadow-sm cursor-pointer">
          <option value="">전체 과정 선택</option>
          <option v-for="c in teacherCourseList" :key="c.course_id" :value="c.course_id">
            {{ c.course_title || c.course_name || c.title }}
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
            <th class="p-4 text-center w-24">진행상태</th>
            <th class="p-4 text-center w-20">제출여부</th>
            <th class="p-4 text-center w-20">다운로드</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedAssignments" :key="item.homework_code" 
              @dblclick="getStatusText(item.start_date, item.end_date) === '진행중' ? openSubmitModal(item) : null" 
              class="border-b last:border-0 transition-colors"
              :class="getStatusText(item.start_date, item.end_date) !== '진행중' 
                      ? 'bg-gray-100/70 grayscale-active cursor-not-allowed opacity-80' 
                      : 'hover:bg-blue-50/30 cursor-pointer group'">
            
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="p-4 text-center text-gray-500 text-sm font-medium">{{ item.course_name }}</td>
            <td class="p-4 text-left font-bold text-gray-700 text-sm">{{ item.homework_title }}</td>
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ item.start_date }}</td>
            <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ item.end_date }}</td>
            <td class="p-4 text-center">
              <span :class="getDDay(item.start_date, item.end_date).includes('D-') ? 'text-red-500 font-black' : 'text-blue-500 font-black'" class="text-xs">
                {{ getDDay(item.start_date, item.end_date) }}
              </span>
            </td>
            <td class="p-4 text-center text-gray-500 text-xs font-medium">{{ getStatusText(item.start_date, item.end_date) }}</td>
            <td class="p-4 text-center">
              <span :class="Number(item.submission_code) > 0 ? 'text-green-600' : 'text-red-500'" class="text-xs font-black">
                {{ Number(item.submission_code) > 0 ? '제출완료' : '미제출' }}
              </span>
            </td>
            <td class="p-4 text-center">
              <span @click.stop="handleDownload(item)" class="cursor-pointer hover:scale-125 transition-transform inline-block text-lg" title="다운로드">📥</span>
            </td>
          </tr>
          <tr v-if="filteredAssignments.length === 0">
            <td colspan="9" class="p-16 text-center text-gray-300 font-medium">데이터가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-10 flex justify-center items-center px-2 relative">
      <div class="flex gap-2">
        <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" 
                class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">이전</button>
        <div class="flex gap-1">
          <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                  :class="['w-8 h-8 rounded-xl text-xs font-bold transition-all', currentPage === page ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50']">
            {{ page }}
          </button>
        </div>
        <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" 
                class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">다음</button>
      </div>
      <button @click="openSubmitModal()" class="absolute right-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95">
        과제 제출하기
      </button>
    </div>

    <transition name="slide">
      <aside v-if="isModalOpen" class="fixed top-0 right-0 w-1/3 min-w-[450px] h-full bg-white shadow-2xl z-50 p-8 border-l overflow-y-auto rounded-l-[2.5rem]">
        <div class="flex justify-between items-center mb-8 border-b pb-4">
          <h2 class="text-xl font-black text-gray-800">Assignment Submission</h2>
          <button @click="isModalOpen = false" class="text-gray-300 hover:text-black text-2xl transition-colors">✕</button>
        </div>

        <div class="space-y-6">
          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">제출할 과제 선택</label>
            <select v-model="submitForm.homework_code" class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 font-medium text-sm transition-all">
              <option value="">과제를 선택하세요</option>
              <option v-for="hw in assignments.filter(h => getStatusText(h.start_date, h.end_date) === '진행중')" 
                      :key="hw.homework_code" :value="hw.homework_code">
                [{{ hw.course_name }}] {{ hw.homework_title }}
              </option>
            </select>
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">제출 제목</label>
            <input v-model="submitForm.title" type="text" class="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-blue-500 bg-gray-50 font-medium text-sm transition-all" placeholder="과제 제목을 입력하세요" />
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">제출 내용</label>
            <textarea v-model="submitForm.content" class="w-full border-2 border-gray-100 p-4 rounded-2xl h-40 outline-none focus:border-blue-600 bg-gray-50 text-sm font-medium resize-none transition-all" placeholder="제출 관련 메모를 작성하세요."></textarea>
          </div>

          <div>
            <label class="block mb-2 font-bold text-[11px] text-gray-400 uppercase tracking-widest">첨부 파일</label>
            <div class="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-dashed border-gray-200">
              <label for="submit-file" class="bg-white px-4 py-2 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 text-[11px] font-black transition-all">파일 선택</label>
              <input id="submit-file" type="file" class="hidden" @change="onFileChange" />
              <span class="text-[11px] text-gray-400 truncate font-medium">{{ fileName || '선택된 파일이 없습니다.' }}</span>
            </div>
          </div>

          <div class="flex gap-3 pt-8 border-t border-gray-50">
            <button @click="handleAssignmentSubmit" :disabled="isLoading" class="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:bg-gray-400">
              {{ isLoading ? '처리 중...' : (isAlreadySubmitted ? '과제 수정하기' : '과제 제출하기') }}
            </button>
            <button @click="isModalOpen = false" class="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all active:scale-95">취소</button>
          </div>
        </div>
      </aside>
    </transition>
    
    <div v-if="isModalOpen" @click="isModalOpen = false" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-all"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { fetchStudentHomeworkList, fetchTeacherCourseList, downloadAssignmentFile } from '../kstapi';
import myApi from '../kstapi';

// 상태 관리
const assignments = ref([]);
const filteredAssignments = ref([]);
const teacherCourseList = ref([]);
const selectedCourseId = ref('');
const statusFilter = ref('전체');
const statusOptions = [
  { label: '전체', value: '전체' }, 
  { label: '예정', value: '진행 예정' },
  { label: '진행중', value: '진행중' }, 
  { label: '마감', value: '마감' }
];

// [추가] 페이지네이션 관련 상태 변수
const currentPage = ref(1);
const itemsPerPage = 10;

const isModalOpen = ref(false);
const isLoading = ref(false);
const fileName = ref('');
const submitForm = ref({ homework_code: '', title: '', content: '', file: null });

// [수정] 필터링 시 첫 페이지로 이동하는 로직 포함
const handleFilterChange = () => {
  currentPage.value = 1;
  filterAssignments();
};

// [함수] 데이터 로드 및 필터링 적용
const getStudentData = async () => {
  try {
    const res = await fetchStudentHomeworkList();
    assignments.value = res || [];
    filterAssignments();
  } catch (error) {
    console.error("데이터 로드 실패:", error);
  }
};

const filterAssignments = () => {
  filteredAssignments.value = assignments.value.filter(item => {
    const itemStatus = getStatusText(item.start_date, item.end_date);
    const matchStatus = statusFilter.value === '전체' || itemStatus === statusFilter.value;
    const matchCourse = !selectedCourseId.value || String(item.course_id) === String(selectedCourseId.value);
    return matchStatus && matchCourse;
  });
};

// [추가] 페이지네이션 계산 로직
const paginatedAssignments = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredAssignments.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(filteredAssignments.value.length / itemsPerPage) || 1);

const displayedPages = computed(() => {
  return Array.from({ length: totalPages.value }, (_, i) => i + 1);
});

const goTopage = (p) => {
  if (p >= 1 && p <= totalPages.value) {
    currentPage.value = p;
  }
};

const getCourseList = async () => {
  const res = await fetchTeacherCourseList();
  teacherCourseList.value = res || [];
};

const openSubmitModal = (item = null) => {
  if (item) {
    const status = getStatusText(item.start_date, item.end_date);
    if (status !== '진행중') {
      alert("진행중인 과제만 제출 및 수정이 가능합니다.");
      return;
    }
    submitForm.value = {
      homework_code: item.homework_code,
      title: item.submission_code && Number(item.submission_code) > 0 ? `[다시제출] ${item.homework_title}` : `[제출] ${item.homework_title}`,
      content: '',
      file: null
    };
  } else {
    submitForm.value = { homework_code: '', title: '', content: '', file: null };
  }
  fileName.value = '';
  isModalOpen.value = true;
};

const onFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    fileName.value = file.name;
    submitForm.value.file = file;
  }
};

const isAlreadySubmitted = computed(() => {
  const selected = assignments.value.find(hw => hw.homework_code === submitForm.value.homework_code);
  return !!(selected && Number(selected.submission_code) > 0);
});

const handleAssignmentSubmit = async () => {
  if (!submitForm.value.homework_code || !submitForm.value.title) {
    return alert("과제 선택과 제목은 필수입니다.");
  }

  try {
    isLoading.value = true;
    const formData = new FormData();
    
    if (submitForm.value.file) {
      formData.append('uploadFile', submitForm.value.file);
    }
    
    const voData = {
      homework_code: submitForm.value.homework_code,
      title: submitForm.value.title,
      content: submitForm.value.content
    };
    
    formData.append('vo', new Blob([JSON.stringify(voData)], { type: 'application/json' }));

    const res = await myApi.post('/stu/submitSubmission', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    if (res.data === "success") {
      alert("과제가 정상적으로 제출되었습니다.");
      isModalOpen.value = false;
      await getStudentData();
    } else {
      alert("제출 처리 중 오류가 발생했습니다.");
    }
  } catch (error) {
    alert("과제 제출 중 통신 오류가 발생했습니다.");
  } finally {
    isLoading.value = false;
  }
};

const handleDownload = (item) => {
  if (!item.file_id) {
    return alert("다운로드할 파일이 없습니다.");
  }
  try {
    downloadAssignmentFile(item.file_id);
  } catch (err) {
    console.error("다운로드 시도 중 에러:", err);
    alert("다운로드 중 오류가 발생했습니다.");
  }
};

const getDDay = (startDate, endDate) => {
  if (!endDate) return "-";
  const today = new Date().setHours(0,0,0,0);
  const start = new Date(startDate).setHours(0,0,0,0);
  const end = new Date(endDate).setHours(0,0,0,0);
  
  if (today < start) return "진행 예정";
  if (today > end) return "마감";
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  return diff === 0 ? "D-Day" : `D-${diff}`;
};

const getStatusText = (startDate, endDate) => {
  const now = new Date().setHours(0,0,0,0);
  const start = new Date(startDate).setHours(0,0,0,0);
  const end = new Date(endDate).setHours(0,0,0,0);
  if (now < start) return '진행 예정';
  if (now > end) return '마감';
  return '진행중';
};

onMounted(async () => {
  await getCourseList();
  await getStudentData();
});


</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }

.grayscale-active {
  filter: grayscale(80%);
}

input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
</style>