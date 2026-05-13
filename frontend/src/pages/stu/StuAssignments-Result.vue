<template>
  <div class="p-6 bg-white min-h-full font-sans text-slate-800">
    <div class="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-end">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">과제 제출 결과 리포트</h2>
        <p class="text-xs text-slate-400 mt-1">강사 피드백 확인 및 성적 이의제기를 진행할 수 있습니다.</p>
      </div>
      <div class="flex gap-4">
        <div class="text-right">
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">미확인 답변</p>
          <p class="text-lg font-black text-blue-600">{{ results.filter(hasUnreadReply).length }}건</p>
        </div>
      </div>
    </div>

    <div class="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
      <table class="w-full text-center border-collapse">
        <thead class="bg-slate-50 border-b border-slate-200">
          <tr class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <th class="p-4 w-16">번호</th>
            <th class="p-4 w-48">과정명</th>
            <th class="p-4">과제명</th>
            <th class="p-4 w-32">담당강사</th>
            <th class="p-4 w-28 text-blue-600">내 점수</th>
            <th class="p-4 w-32">피드백</th>
            <th class="p-4 w-32">이의제기/답변</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="(item, index) in paginatedResults" :key="item.submission_code" class="hover:bg-slate-50/50 transition-colors">
            <td class="p-4 text-slate-400 text-sm font-medium">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="p-4">
              <span class="text-[10px] font-bold text-blue-500 uppercase px-2 py-1 bg-blue-50 rounded">
                {{ item.course_name }}
              </span>
            </td>
            <td class="p-4 text-sm font-black text-slate-800">{{ item.homework_title }}</td>
            <td class="p-4 text-sm font-medium text-slate-600">{{ item.teacher_name }} 강사</td>
            <td class="p-4 font-black text-blue-600 text-base italic">
              {{ item.score !== null ? item.score + '점' : '-' }}
            </td>
            <td class="p-4">
              <button @click="openFeedback(item)" 
                      class="px-3 py-1.5 rounded text-[11px] font-bold border transition-all"
                      :class="item.feedback ? 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50' : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'">
                피드백 확인
              </button>
            </td>
            <td class="p-4">
              <button @click="openAppeal(item)" 
                      class="relative px-3 py-1.5 rounded text-[11px] font-bold border transition-all"
                      :class="item.appeal_content ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'">
                {{ item.appeal_content ? '답변/내역' : '이의제기' }}
                <span v-if="hasUnreadReply(item)" class="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                <span v-if="hasUnreadReply(item)" class="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            </td>
          </tr>
          <tr v-if="results.length === 0">
            <td colspan="7" class="p-16 text-center text-gray-300 font-medium">조회된 결과가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-8 flex justify-center items-center gap-2">
      <button @click="goTopage(currentPage - 1)" :disabled="currentPage === 1" 
              class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all">
        이전
      </button>
      <div class="flex gap-1">
        <button v-for="page in displayedPages" :key="page" @click="goTopage(page)" 
                :class="['w-8 h-8 rounded-lg text-xs font-bold transition-all', currentPage === page ? 'bg-slate-800 text-white' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50']">
          {{ page }}
        </button>
      </div>
      <button @click="goTopage(currentPage + 1)" :disabled="currentPage === totalPages" 
              class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all">
        다음
      </button>
    </div>

    <div v-if="showAppealModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div class="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-orange-50/50">
          <h3 class="font-black text-orange-700 text-sm uppercase italic">Appeal & Response</h3>
          <button @click="closeAppealModal" class="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <div class="p-8 space-y-6 text-left">
          <div v-if="selectedItem?.appeal_reply" class="p-5 bg-blue-600 rounded-xl text-white shadow-lg relative">
            <h4 class="text-[10px] font-black text-blue-200 uppercase mb-2">Reviewer Answer</h4>
            <p class="font-bold text-sm leading-relaxed">{{ selectedItem.appeal_reply }}</p>
            <button v-if="hasUnreadReply(selectedItem)" @click="markAsRead(selectedItem)" 
                    class="mt-4 px-4 py-1.5 bg-white text-blue-600 rounded text-[10px] font-black hover:bg-blue-50">
              답변 확인 완료
            </button>
          </div>
          <div v-if="selectedItem?.appeal_content" class="p-4 bg-slate-50 rounded-xl border border-slate-100">
             <h4 class="text-[10px] font-black text-slate-400 uppercase mb-1 italic">Your Appeal</h4>
             <p class="text-xs text-slate-500 font-bold italic">" {{ selectedItem.appeal_content }} "</p>
          </div>
          <div>
            <h4 class="text-[10px] font-black text-slate-400 uppercase mb-2">New Appeal Reason</h4>
            <textarea v-model="appealReason" 
                      class="w-full h-32 p-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-orange-100 outline-none resize-none"
                      placeholder="사유를 입력해 주세요."></textarea>
          </div>
        </div>
        <div class="p-4 bg-slate-50 flex justify-end gap-2 border-t border-slate-100">
          <button @click="closeAppealModal" class="px-6 py-2 bg-white text-slate-400 border border-slate-200 rounded-lg text-xs font-bold">취소</button>
          <button @click="handleAppealSubmit" class="px-6 py-2 bg-orange-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-orange-100">
            {{ selectedItem?.appeal_content ? '재신청하기' : '이의제기 제출' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showFeedbackModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div class="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div class="p-5 border-b flex justify-between items-center bg-blue-50">
          <h3 class="font-black text-blue-700 text-sm uppercase">Instructor Feedback</h3>
          <button @click="showFeedbackModal = false" class="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <div class="p-8 text-left">
          <div class="mb-4">
            <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</span>
            <p class="text-3xl font-black text-blue-600">{{ selectedItem?.score }} 점</p>
          </div>
          <div class="p-6 bg-slate-50 rounded-2xl border border-slate-100 min-h-[100px]">
            <p class="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">{{ selectedItem?.feedback }}</p>
          </div>
        </div>
        <div class="p-4 bg-slate-50 text-center border-t">
          <button @click="showFeedbackModal = false" class="w-full py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-500">닫기</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'; // [수정] computed 추가
import { fetchSubmittedList, updateStudentAppeal } from '../kstapi';

const results = ref([]);
const selectedItem = ref(null);
const showAppealModal = ref(false);
const showFeedbackModal = ref(false);
const appealReason = ref('');
const readStatusSet = ref(new Set());

// [추가] 페이지네이션 관련 상태 변수
const currentPage = ref(1);
const itemsPerPage = 10;

// [추가] 페이지네이션 계산 로직
const paginatedResults = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return results.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(results.value.length / itemsPerPage) || 1);

const displayedPages = computed(() => {
  return Array.from({ length: totalPages.value }, (_, i) => i + 1);
});

const goTopage = (p) => {
  if (p >= 1 && p <= totalPages.value) {
    currentPage.value = p;
  }
};

const loadData = async () => {
  try {
    results.value = await fetchSubmittedList();
    // 데이터 로드 시 페이지 초기화가 필요하다면 아래 주석 해제
    // currentPage.value = 1; 
  } catch (err) {
    console.error("데이터 로드 실패:", err);
  }
};

const hasUnreadReply = (item) => {
  return item.appeal_content && item.appeal_reply && !readStatusSet.value.has(item.submission_code);
};

const openAppeal = (item) => {
  selectedItem.value = item;
  appealReason.value = ''; 
  showAppealModal.value = true;
};

const openFeedback = (item) => {
  if (!item.feedback) return;
  selectedItem.value = item;
  showFeedbackModal.value = true;
};

const handleAppealSubmit = async () => {
  if (!appealReason.value.trim()) {
    return alert("이의제기 사유를 입력해 주세요.");
  }

  try {
    const appealData = {
      submission_code: selectedItem.value.submission_code,
      homework_code: selectedItem.value.homework_code,
      appeal_content: appealReason.value
    };

    // [수정] myApi.post 대신 상단에서 import한 전용 함수를 사용합니다.
    const res = await updateStudentAppeal(appealData); 

    // API 구조에 따라 res.data 혹은 res 자체를 체크합니다.
    if (res.data === "success" || res === "success") {
      alert("이의제기가 정상적으로 접수되었습니다.");
      showAppealModal.value = false;
      await loadData(); 
    } else {
      alert("처리 중 오류가 발생했습니다.");
    }
  } catch (error) {
    console.error("이의제기 제출 에러:", error);
    alert("통신 오류가 발생했습니다.");
  }
};

const closeAppealModal = () => {
  showAppealModal.value = false;
  selectedItem.value = null;
};

const markAsRead = (item) => {
  readStatusSet.value.add(item.submission_code);
};

onMounted(loadData);
</script>