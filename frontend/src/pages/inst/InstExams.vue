<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-6">
        <h2 class="text-xl font-black text-gray-800">시험 관리</h2>
        <div class="flex flex-col gap-1">
          <label class="text-[10px] font-black text-gray-400 ml-1 uppercase tracking-widest">강의 필터</label>
          <select v-model="selectedCourseId" @change="handleCourseChange"
                  class="border border-gray-200 bg-gray-50 rounded-xl px-4 py-2 text-sm font-bold outline-none cursor-pointer min-w-[200px] focus:ring-2 focus:ring-blue-500 transition-all">
            <option value="">전체 과정 보기</option>
            <option v-for="c in teacherCourseList" :key="c.course_id" :value="c.course_id">{{ c.title }}</option>
          </select>
        </div>
      </div>
      <button @click="openAddModal" class="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-100">
        + 새 시험 출제하기
      </button>
    </div>

    <div class="bg-white shadow-sm rounded-[2rem] overflow-hidden border border-gray-100 mb-10">
      <table class="w-full text-center">
        <thead class="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b">
          <tr>
            <th class="p-5 w-20">번호</th>
            <th class="w-48">과정명</th> 
            <th>시험 제목</th>
            <th class="w-24">차시</th>
            <th class="w-32">시험날짜</th>
            <th class="w-32">비고</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-for="(item, index) in paginatedExams" :key="index" @dblclick="viewExamDetail(item)"
              class="border-b last:border-0 hover:bg-blue-50/20 cursor-pointer transition-colors group">
            <td class="p-5 text-gray-300">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="font-bold text-blue-600/70 text-xs">{{ item.courseName || '-' }}</td> 
            <td class="font-bold text-gray-700">{{ item.title }}</td>
            <td class="text-gray-500 font-medium">{{ item.period }}차시</td>
            <td class="text-gray-400 text-xs">{{ item.date || '-' }}</td>
            <td>
              <button @click.stop="openSubmissionModal(item)" class="text-blue-600 font-black text-xs hover:underline bg-blue-50 px-3 py-1.5 rounded-lg transition-all">결과조회</button>
            </td>
          </tr>
          <tr v-if="filteredExams.length === 0">
            <td colspan="6" class="p-20 text-center text-gray-300 font-bold italic">조회된 시험 내역이 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-center items-center gap-3 mt-4 pb-10">
      <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" 
              class="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-black text-gray-400 disabled:opacity-30 transition-all">
        이전
      </button>
      <div class="flex gap-1">
        <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                :class="['w-10 h-10 rounded-xl text-xs font-black transition-all shadow-sm', currentPage === page ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border border-gray-100']">
          {{ page }}
        </button>
      </div>
      <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" 
              class="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-black text-gray-400 disabled:opacity-30 transition-all">
        다음
      </button>
    </div>

    <transition name="slide">
      <aside v-if="isModalOpen" class="fixed top-0 right-0 w-[45%] h-full bg-white shadow-2xl z-50 border-l overflow-hidden rounded-l-[3rem] flex flex-col">
        <div class="p-10 pb-6 bg-white border-b z-10 flex justify-between items-center">
          <div><h2 class="text-2xl font-black text-gray-800">{{ isViewMode ? '시험 문항 상세' : '새 시험 출제' }}</h2></div>
          <button @click="isModalOpen = false" class="text-gray-300 hover:text-black text-2xl transition-colors">✕</button>
        </div>

        <div class="flex-1 overflow-y-auto p-10 pt-6 space-y-8 custom-scrollbar">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><label class="text-[10px] font-black text-gray-400 ml-1">강의 선택</label>
              <select v-model="examForm.courseId" :disabled="isViewMode" class="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">과정을 선택해주세요</option>
                <option v-for="c in teacherCourseList" :key="c.course_id" :value="c.course_id">{{ c.title }}</option>
              </select>
            </div>
            <div class="space-y-2"><label class="text-[10px] font-black text-gray-400 ml-1">시험 날짜</label>
              <input v-model="examForm.date" :disabled="isViewMode" type="date" class="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><label class="text-[10px] font-black text-gray-400 ml-1">시험 제목</label>
              <input v-model="examForm.title" :disabled="isViewMode" type="text" class="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none" placeholder="시험 제목 입력">
            </div>
            <div class="space-y-2"><label class="text-[10px] font-black text-gray-400 ml-1">시험 차시</label>
              <input v-model.number="examForm.period" :disabled="isViewMode" type="number" class="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none">
            </div>
          </div>

          <hr class="border-gray-50" />

          <div class="flex justify-between items-center sticky top-0 bg-white py-4 z-10 border-b border-gray-50 mb-4">
            <h3 class="font-black text-gray-700">문항 구성 <span class="ml-2 text-blue-500">({{ currentTotalScore }} / 100점)</span></h3>
            <button v-if="!isViewMode" @click="addQuestion" 
                    class="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black hover:bg-blue-600 transition-all active:scale-95 shadow-md">
              + 문항 추가
            </button>
          </div>

          <div class="space-y-6 pb-20">
            <div v-for="(q, index) in examForm.questions" :key="index" class="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 relative group transition-all hover:white hover:shadow-md">
              <button v-if="!isViewMode" @click="removeQuestion(index)" class="absolute top-6 right-6 text-gray-300 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all">✕</button>
              <div class="flex items-center gap-3 mb-4">
                <span class="w-8 h-8 bg-white rounded-xl flex items-center justify-center font-black text-blue-600 shadow-sm border border-blue-50">{{ index + 1 }}</span>
                <input v-model="q.content" :disabled="isViewMode" type="text" class="bg-transparent border-b-2 border-gray-200 focus:border-blue-500 outline-none p-1 flex-1 text-sm font-bold" placeholder="문제를 입력하세요">
              </div>
              
              <div class="grid grid-cols-2 gap-3 mb-4">
                <input v-for="n in 4" :key="n" v-model="q['option'+n]" :disabled="isViewMode" type="text" :placeholder="n+'번 보기'" class="bg-white p-4 rounded-2xl text-[11px] border border-gray-100 outline-none focus:border-blue-200 transition-all">
              </div>

              <div class="flex justify-between items-center border-t pt-4 border-gray-100">
                <div class="flex items-center gap-2 text-[11px] font-bold text-gray-400">
                  정답: <select v-model.number="q.answer" :disabled="isViewMode" class="bg-white border-none rounded-lg p-2 text-blue-600 font-black shadow-sm outline-none cursor-pointer">
                    <option v-for="n in 4" :key="n" :value="n">{{ n }}번</option>
                  </select>
                </div>
                <div class="flex items-center gap-2 text-[11px] font-bold text-gray-400">
                  배점: <input v-model.number="q.score" :disabled="isViewMode" type="number" class="w-14 bg-white border-none rounded-lg p-2 text-center text-blue-600 font-black shadow-sm outline-none">점
                </div>
              </div>
            </div>
            <div v-if="examForm.questions.length === 0" class="text-center py-20 text-gray-300 font-black italic">문항을 추가해주세요.</div>
          </div>
        </div>

        <div v-if="!isViewMode" class="p-8 bg-white border-t flex z-20">
          <button @click="handleSave(1)" :disabled="currentTotalScore !== 100" 
                  class="w-full py-5 rounded-[2rem] font-black text-lg shadow-xl transition-all"
                  :class="currentTotalScore === 100 
                          ? 'bg-blue-600 text-white shadow-blue-100 hover:bg-blue-700 active:scale-95' 
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'">
            🚀 최종 시험 출제하기 ({{ currentTotalScore }} / 100점)
          </button>
        </div>
      </aside>
    </transition>

    <transition name="slide">
      <aside v-if="isSubModalOpen" class="fixed top-0 right-0 w-[400px] h-full bg-white shadow-2xl z-50 p-8 border-l rounded-l-[3rem] overflow-y-auto flex flex-col">
        <div class="flex justify-between items-center mb-8 border-b pb-4">
          <h2 class="text-xl font-black text-gray-800">응시생 현황</h2>
          <button @click="isSubModalOpen = false" class="text-gray-300 hover:text-black text-2xl transition-colors">✕</button>
        </div>
        <div class="space-y-4 flex-1 text-center">
          <div v-for="sub in submissionList" :key="sub.studentId" 
               class="p-5 bg-gray-50 rounded-[2rem] border border-transparent transition-all hover:bg-blue-50">
            <p class="font-black text-gray-800 text-sm">{{ sub.studentName }}</p>
            <p class="text-[10px] text-gray-400 font-bold mb-2 tracking-wider">{{ sub.studentId }}</p>
            <div class="bg-white inline-block px-4 py-1 rounded-full shadow-sm text-lg font-black text-blue-600">
              {{ sub.earnedScore || 0 }}점
            </div>
          </div>
          <div v-if="submissionList.length === 0" class="text-center py-20 text-gray-300 font-black italic text-sm">응시 데이터가 없습니다.</div>
        </div>
      </aside>
    </transition>

    <div v-if="isModalOpen || isSubModalOpen" @click="closeAllModals" class="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"></div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { fetchExamsList, fetchExamCourseList, registerExam, fetchExamDetail, fetchStudentSubmissions } from '../kstapi3';

// 상태 관리
const isModalOpen = ref(false);
const isViewMode = ref(false);
const isSubModalOpen = ref(false);
const examList = ref([]);
const teacherCourseList = ref([]);
const submissionList = ref([]);
const selectedCourseId = ref('');

// [추가] 페이지네이션 관련 상태 변수
const currentPage = ref(1);
const itemsPerPage = 10; // 참고용 코드는 10개, 기존 템플릿은 5개였으나 참고 코드 기준인 10으로 설정 (필요시 수정)

const examForm = reactive({ courseId: '', title: '', period: 1, status: 0, date: '', questions: [] });

// 총점 계산 로직
const currentTotalScore = computed(() => examForm.questions.reduce((sum, q) => sum + (Number(q.score) || 0), 0));

// 필터링 및 페이징
const filteredExams = computed(() => {
  if (!selectedCourseId.value) return examList.value;
  return examList.value.filter(e => String(e.courseId) === String(selectedCourseId.value));
});

// [추가] 페이지네이션 계산 로직
const paginatedExams = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredExams.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(filteredExams.value.length / itemsPerPage) || 1);

const displayedPages = computed(() => {
  return Array.from({ length: totalPages.value }, (_, i) => i + 1);
});

const goTopage = (p) => { 
  if (p >= 1 && p <= totalPages.value) {
    currentPage.value = p; 
  }
};

const handleCourseChange = () => { 
  currentPage.value = 1; // 필터 변경 시 첫 페이지로 리셋
  loadExams(); 
};

// 데이터 로드
const loadExams = async () => {
  try {
    const res = await fetchExamsList({ course: selectedCourseId.value });
    examList.value = res.list || [];
    const courses = await fetchExamCourseList();
    teacherCourseList.value = courses || [];
  } catch (err) { console.error("데이터 로드 실패", err); }
};

// 학생 점수 현황 조회
const openSubmissionModal = async (item) => {
  try {
    const res = await fetchStudentSubmissions(item.courseId, item.period);
    submissionList.value = res || []; 
    isSubModalOpen.value = true;
  } catch (err) { alert("데이터 로드 실패"); }
};

// 시험 저장 (최종 출제)
const handleSave = async (status) => {
  examForm.status = status;
  if (examForm.questions.length < 10) return alert("최소 10문항 이상 작성하세요.");
  if (currentTotalScore.value !== 100) return alert("총점 100점 필수입니다.");
  if (!examForm.date || !examForm.courseId || !examForm.title) return alert("필수 정보를 모두 입력하세요.");

  const payload = { ...examForm, questions: examForm.questions.map(q => ({ ...q, courseId: examForm.courseId, period: examForm.period })) };
  try {
    const res = await registerExam(payload);
    if (res.success) { alert("시험이 정상적으로 출제되었습니다."); isModalOpen.value = false; loadExams(); }
  } catch (err) { alert("서버 저장 오류"); }
};

// 상세 정보 보기
const viewExamDetail = async (item) => {
  try {
    const res = await fetchExamDetail(item.courseId, item.period);
    isViewMode.value = true;
    Object.assign(examForm, { courseId: item.courseId, title: res.title || item.title, period: item.period, status: item.status, date: item.date || '', questions: res.questions || [] });
    isModalOpen.value = true;
  } catch (err) { alert("조회 실패"); }
};

// 시험 등록 모달 열기
const openAddModal = () => {
  isViewMode.value = false;
  Object.assign(examForm, { courseId: selectedCourseId.value || '', title: '', period: 1, status: 0, date: new Date().toISOString().split('T')[0], questions: [] });
  addQuestion();
  isModalOpen.value = true;
};

// 문항 관리
const addQuestion = () => {
  if (examForm.questions.length >= 20) return alert("최대 20문제까지 가능");
  examForm.questions.push({ questionNo: examForm.questions.length + 1, content: '', option1: '', option2: '', option3: '', option4: '', answer: 1, score: 5 });
};

const removeQuestion = (index) => {
  examForm.questions.splice(index, 1);
  examForm.questions.forEach((q, idx) => q.questionNo = idx + 1);
};

const closeAllModals = () => { isModalOpen.value = false; isSubModalOpen.value = false; };
onMounted(loadExams);
</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
</style>