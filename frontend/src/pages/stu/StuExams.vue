<template>
  <div class="p-8 bg-gray-50 min-h-screen flex flex-col items-center">
    <div class="max-w-6xl mx-auto w-full">
      <header class="flex justify-between items-center mb-10 bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
        <div class="flex gap-3">
          <label v-for="status in statusOptions" :key="status.value" class="cursor-pointer">
            <input type="radio" :value="status.value" v-model="statusFilter" @change="handleFilterChange" class="hidden" />
            <span class="px-5 py-2.5 rounded-xl text-sm font-bold transition-all inline-block shadow-sm"
                  :class="statusFilter === status.value ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'">
              {{ status.label }}
            </span>
          </label>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-[10px] font-black text-gray-400 ml-1 uppercase tracking-widest">내 강의 선택</label>
          <select v-model="selectedCourseId" @change="handleCourseChange" 
                  class="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none cursor-pointer min-w-[220px] focus:ring-2 focus:ring-blue-500 transition-all">
            <option value="">전체 수강 과정</option>
            <option v-for="c in studentCourseList" :key="c.course_id" :value="c.course_id">{{ c.title }}</option>
          </select>
        </div>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        <div v-for="exam in paginatedExams" :key="`${exam.courseId}-${exam.period}`" 
             class="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 hover:scale-[1.02] transition-transform relative group min-h-[320px] flex flex-col justify-between">
          
          <div>
            <div class="flex justify-between items-start mb-6">
              <span class="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black">{{ exam.courseName }}</span>
              <span :class="exam.date ? 'text-gray-400' : 'text-red-500'" class="text-[10px] font-black flex items-center gap-1">
                ● {{ exam.date ? '응시완료' : '미응시' }}
              </span>
            </div>
            <h3 class="text-xl font-black text-gray-800 mb-4">{{ exam.title }}</h3>
            <div class="space-y-2 mb-8 text-xs text-gray-400 font-bold">
              <p>📅 시험 일자: {{ exam.date || '미응시' }}</p>
              <p>⏱ 시험 차시: {{ exam.period }}차시</p>
            </div>
          </div>

          <button v-if="!exam.date" @click="openExamModal(exam)" 
                  class="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-sm hover:bg-blue-600 shadow-lg active:scale-95 transition-all">
            시험 응시하기
          </button>
          <button v-else @click="openResultModal(exam)" 
                  class="w-full py-4 bg-blue-50 text-blue-600 rounded-2xl font-black text-sm hover:bg-blue-100 transition-all">
            결과 확인하기 (총점: {{ exam.score }}점)
          </button>
        </div>
      </div>

      <div v-if="filteredExams.length === 0" class="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
        <p class="text-gray-300 font-black text-xl">현재 조건에 맞는 시험이 없습니다.</p>
      </div>

      <div v-if="filteredExams.length > 0" class="flex justify-center items-center gap-3 mt-4 pb-20">
        <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" 
                class="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-black text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">
          이전
        </button>
        
        <div class="flex gap-2">
          <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                  :class="['w-10 h-10 rounded-2xl text-xs font-black transition-all shadow-sm', 
                           currentPage === page ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50']">
            {{ page }}
          </button>
        </div>

        <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" 
                class="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-black text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all">
          다음
        </button>
      </div>
    </div>

    <transition name="slide">
      <aside v-if="isModalOpen" class="fixed top-0 right-0 w-[50%] h-full bg-white shadow-2xl z-50 p-12 border-l overflow-y-auto rounded-l-[3rem]">
        <div class="flex justify-between items-center mb-10">
          <div><span class="text-blue-600 font-black text-xs uppercase tracking-widest">Online Test</span><h2 class="text-2xl font-black text-gray-800">{{ currentExam.title }}</h2></div>
          <button @click="isModalOpen = false" class="text-gray-300 hover:text-black text-2xl">✕</button>
        </div>
        <div class="space-y-10 pb-20">
          <div v-for="(q, idx) in questions" :key="idx" class="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100">
            <div class="flex gap-4 mb-6"><span class="w-10 h-10 bg-white rounded-2xl flex items-center justify-center font-black text-blue-600 shadow-sm">{{ idx + 1 }}</span><p class="text-lg font-bold text-gray-700 pt-1">{{ q.content }}</p></div>
            <div class="grid gap-3">
              <label v-for="n in 4" :key="n" :class="studentAnswers[idx] === n ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-100 bg-white text-gray-500'" class="flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer hover:border-blue-200 transition-all font-bold text-sm">
                <input type="radio" :name="'question-'+idx" :value="n" v-model="studentAnswers[idx]" class="hidden">
                <span class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px]" :class="studentAnswers[idx] === n ? 'bg-blue-500 border-blue-500 text-white' : 'border-gray-200'">{{ n }}</span>
                {{ q['option' + n] }}
              </label>
            </div>
          </div>
        </div>
        <div class="fixed bottom-0 right-0 w-[50%] p-8 bg-white/80 backdrop-blur-md border-l">
          <button @click="submitTest" class="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all">최종 답안 제출하기</button>
        </div>
      </aside>
    </transition>

    <transition name="slide">
      <aside v-if="isResultModalOpen" class="fixed top-0 right-0 w-[50%] h-full bg-white shadow-2xl z-50 p-12 border-l overflow-y-auto rounded-l-[3rem]">
        <div class="flex justify-between items-center mb-10">
          <div><span class="text-green-600 font-black text-xs uppercase tracking-widest">Test Result</span><h2 class="text-2xl font-black text-gray-800">{{ resultData.title }}</h2><p class="text-blue-600 font-black text-3xl mt-2">총점: {{ resultData.totalScore }}점</p></div>
          <button @click="isResultModalOpen = false" class="text-gray-300 hover:text-black text-2xl">✕</button>
        </div>
        <div class="space-y-6 pb-10">
          <div v-for="(res, idx) in resultData.questions" :key="idx" class="p-6 rounded-[2rem] border" :class="res.correctAnswer === res.studentAnswer ? 'bg-blue-50/30 border-blue-100' : 'bg-red-50/30 border-red-100'">
            <div class="flex justify-between items-start mb-4"><span class="font-black text-gray-400">Q{{ res.questionNo }}</span><span :class="res.correctAnswer === res.studentAnswer ? 'text-blue-500' : 'text-red-500'" class="font-black text-xs uppercase">{{ res.correctAnswer === res.studentAnswer ? '정답 (+'+res.earnedScore+'점)' : '오답' }}</span></div>
            <p class="font-bold text-gray-800 mb-4">{{ res.content }}</p>
            <div class="grid grid-cols-2 gap-2 text-xs mb-4">
              <div v-for="n in 4" :key="n" :class="{'bg-blue-600 text-white font-black border-blue-600': res.correctAnswer === n, 'bg-red-500 text-white font-black border-red-500': res.studentAnswer === n && res.studentAnswer !== res.correctAnswer}" class="p-3 rounded-xl border border-gray-100">{{ n }}. {{ res['option' + n] }}</div>
            </div>
            <div v-if="res.comment" class="bg-white/60 p-4 rounded-2xl text-[11px] text-gray-500 font-medium border border-dashed border-gray-200">💡 <span class="font-black text-gray-700">해설:</span> {{ res.comment }}</div>
          </div>
        </div>
      </aside>
    </transition>

    <div v-if="isModalOpen || isResultModalOpen" @click="closeAllModals" class="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { fetchStudentExams, fetchStudentCourses, fetchExamQuestions, submitExamAnswer, fetchExamResultData } from '../kstapi3';

const examList = ref([]);
const studentCourseList = ref([]);
const selectedCourseId = ref('');
const statusFilter = ref('전체');
const isModalOpen = ref(false);
const isResultModalOpen = ref(false);
const questions = ref([]);
const currentExam = ref({});
const studentAnswers = ref([]);
const resultData = ref({ questions: [], totalScore: 0, title: '' });

// [페이지네이션]
const currentPage = ref(1);
const itemsPerPage = 6;

const statusOptions = [
  { label: '전체 보기', value: '전체' },
  { label: '응시 완료', value: '응시완료' },
  { label: '응시 가능', value: '미응시' }
];

const filteredExams = computed(() => {
  return examList.value.filter(exam => {
    const itemStatus = exam.date ? '응시완료' : '미응시';
    const matchStatus = statusFilter.value === '전체' || itemStatus === statusFilter.value;
    const matchCourse = !selectedCourseId.value || String(exam.courseId) === String(selectedCourseId.value);
    return matchStatus && matchCourse;
  });
});

const paginatedExams = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredExams.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(filteredExams.value.length / itemsPerPage) || 1);
const displayedPages = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

const goTopage = (p) => { if (p >= 1 && p <= totalPages.value) currentPage.value = p; };

const handleFilterChange = () => {
  currentPage.value = 1;
};

const handleCourseChange = () => { 
  currentPage.value = 1; 
  loadExams(); 
};

const loadData = async () => {
  try {
    const courses = await fetchStudentCourses();
    studentCourseList.value = courses || [];
    await loadExams();
  } catch (err) { console.error(err); }
};

const loadExams = async () => {
  const res = await fetchStudentExams({ course: selectedCourseId.value });
  examList.value = res.list || [];
};

const openExamModal = async (exam) => {
  try {
    const res = await fetchExamQuestions(exam.courseId, exam.period);
    questions.value = res.list || [];
    currentExam.value = exam;
    studentAnswers.value = new Array(questions.value.length).fill(null);
    isModalOpen.value = true;
  } catch (err) { alert("문제 로드 실패"); }
};

const submitTest = async () => {
  if (studentAnswers.value.includes(null)) return alert("모든 문제를 풀어주세요!");
  if (!confirm("제출하시겠습니까?")) return;
  const payload = {
    courseId: currentExam.value.courseId,
    period: currentExam.value.period,
    answers: questions.value.map((q, index) => ({ 
      questionNo: q.questionNo, 
      studentAnswer: studentAnswers.value[index] 
    }))
  };
  try {
    const res = await submitExamAnswer(payload);
    if (res.result === "OK") { 
      alert("제출 완료!"); 
      isModalOpen.value = false; 
      loadExams(); 
    }
    else { alert(res.msg || "제출 실패"); }
  } catch (err) { alert("서버 통신 실패"); }
};

const openResultModal = async (exam) => {
  try {
    const res = await fetchExamResultData(exam.courseId, exam.period);
    resultData.value = { 
      questions: res.questions, 
      totalScore: res.totalScore, 
      title: res.title || exam.title 
    };
    isResultModalOpen.value = true;
  } catch (err) { alert("결과 조회 실패"); }
};

const closeAllModals = () => { 
  isModalOpen.value = false; 
  isResultModalOpen.value = false; 
};

onMounted(loadData);
</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
input[type="radio"]:checked + span { animation: scaleUp 0.2s ease-out; }
@keyframes scaleUp { 
  0% { transform: scale(1); } 
  50% { transform: scale(1.1); } 
  100% { transform: scale(1); } 
}
</style>