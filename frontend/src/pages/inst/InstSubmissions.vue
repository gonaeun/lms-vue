<template>
  <div class="p-6 relative bg-gray-50 min-h-full">
    
    <div class="flex justify-between items-end mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="filter-group flex gap-4">
        <label v-for="status in statusOptions" :key="status.value" class="radio-label cursor-pointer">
          <input type="radio" :value="status.value" v-model="statusFilter" class="hidden" />
          <span class="px-5 py-2 rounded-xl text-sm font-bold transition-all inline-block shadow-sm"
                :class="statusFilter === status.value ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'">
            {{ status.label }}
          </span>
        </label>
      </div>

      <div class="action-group flex items-center gap-3">
        <select v-model="selectedCourseId" class="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[220px]">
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
            <th class="p-4 text-center w-16">번호</th>
            <th class="p-4 text-center w-32">과정명</th>
            <th class="p-4 text-left">과제명</th>
            <th class="p-4 text-center w-28">학생명</th>
            <th class="p-4 text-center w-24">마감여부</th>
            <th class="p-4 text-center w-24">상태</th>
            <th class="p-4 text-center w-40">채점 및 검토</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(item, index) in filteredSubmissions" :key="item.submission_code">
            <tr @dblclick="isExpired(item.end_date) ? toggleGradeEditor(item) : null" 
                class="border-b last:border-0 transition-colors"
                :class="isExpired(item.end_date) 
                        ? 'hover:bg-blue-50/30 cursor-pointer group' 
                        : 'bg-gray-50/50 opacity-60 cursor-not-allowed'">
              
              <td class="p-4 text-center text-gray-400 text-xs font-medium">{{ index + 1 }}</td>
              <td class="p-4 text-center text-gray-500 text-sm font-medium">{{ item.course_name }}</td>
              <td class="p-4 text-left font-bold text-gray-700 text-sm">{{ item.homework_title }}</td>
              <td class="p-4 text-center font-bold text-gray-800 text-sm">{{ item.student_name || '미확인' }}</td>
              
              <td class="p-4 text-center">
                <span :class="isExpired(item.end_date) ? 'text-red-500' : 'text-blue-500'" class="text-xs font-black tracking-tighter uppercase">
                  {{ isExpired(item.end_date) ? '마감' : '진행중' }}
                </span>
              </td>

              <td class="p-4 text-center">
                <span :class="item.score !== null ? 'text-green-600' : 'text-orange-500'" class="text-xs font-black">
                  {{ item.score !== null ? '채점완료' : (isExpired(item.end_date) ? '미채점' : '대기중') }}
                </span>
              </td>

              <td class="p-4 text-center">
                <button @click.stop="toggleGradeEditor(item)" 
                        :disabled="!isExpired(item.end_date)"
                        class="px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 border"
                        :class="[
                          activeEditorId === item.submission_code ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-blue-600 border-blue-100 hover:bg-blue-50',
                          !isExpired(item.end_date) ? 'opacity-30 grayscale cursor-not-allowed' : ''
                        ]">
                  {{ !isExpired(item.end_date) ? '마감전' : (activeEditorId === item.submission_code ? '닫기' : (item.score !== null ? '수정하기' : '채점하기')) }}
                </button>
              </td>
            </tr>

            <tr v-if="activeEditorId === item.submission_code">
              <td colspan="7" class="p-6 bg-blue-50/20 border-b">
                <div class="bg-white rounded-3xl shadow-xl border-2 border-blue-100 p-8 animate-expand flex flex-col md:flex-row gap-8">
                  <div class="flex-1 space-y-6">
                    <div class="flex items-center gap-4 border-b pb-6">
                      <div class="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg shadow-blue-200 uppercase">
                        {{ item.student_name ? item.student_name[0] : '?' }}
                      </div>
                      <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-black uppercase tracking-tighter">{{ item.course_name }}</span>
                            <span class="text-xs text-gray-300 font-bold">#{{ item.loginID }}</span>
                        </div>
                        <p class="text-xl font-black text-gray-800">{{ item.student_name }} 학생</p>
                        <p class="text-sm font-bold text-gray-500 leading-tight">과제: {{ item.homework_title }}</p>
                      </div>
                    </div>

                    <div v-if="item.appeal_content" class="bg-red-50 border-2 border-red-100 p-6 rounded-[2rem] relative overflow-hidden">
                      <div class="absolute -top-2 -right-2 opacity-10 text-red-500 text-6xl font-black italic">!</div>
                      <label class="block mb-3 font-black text-red-600 text-xs tracking-widest flex items-center gap-2 uppercase">
                        <span class="w-2 h-2 bg-red-500 rounded-full animate-ping"></span> Student Appeal
                      </label>
                      <p class="text-sm text-gray-700 leading-relaxed font-bold italic bg-white/50 p-4 rounded-xl border border-red-50">
                        "{{ item.appeal_content }}"
                      </p>
                    </div>
                    <div v-else class="p-6 border-2 border-dashed border-gray-100 rounded-[2rem] text-center text-gray-300 text-sm font-bold">
                        접수된 이의제기 내용이 없습니다.
                    </div>
                  </div>

                  <div class="flex-1 space-y-6 border-l pl-8 border-gray-100">
                    <div class="grid grid-cols-2 gap-4">
                      <div class="space-y-2">
                        <label class="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">부여 점수 (0-100)</label>
                        <input v-model="gradeForm.score" type="number" class="w-full border-2 border-gray-100 p-4 rounded-2xl outline-none focus:border-blue-600 bg-gray-50 text-2xl font-black text-blue-600 transition-all shadow-inner" />
                      </div>
                      <div class="flex items-end pb-1">
                        <span class="text-xs font-bold text-gray-300">/ 100 점</span>
                      </div>
                    </div>

                    <div v-if="item.appeal_content" class="space-y-2">
                      <label class="block text-[11px] font-black text-orange-500 uppercase tracking-widest ml-1">📢 이의제기 검토 답변</label>
                      <textarea v-model="gradeForm.appeal_reply" class="w-full border-2 border-orange-100 p-5 rounded-[2rem] h-28 outline-none focus:border-orange-500 bg-orange-50/30 text-sm font-medium resize-none transition-all shadow-inner" placeholder="학생의 이의제기에 대한 답변을 남겨주세요."></textarea>
                    </div>

                    <div class="space-y-2">
                      <label class="block text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">강사 일반 피드백</label>
                      <textarea v-model="gradeForm.feedback" class="w-full border-2 border-gray-100 p-5 rounded-[2rem] h-28 outline-none focus:border-blue-600 bg-gray-50 text-sm font-medium resize-none transition-all shadow-inner" placeholder="과제 전반에 대한 평가를 남겨주세요."></textarea>
                    </div>

                    <div class="flex gap-3 pt-4">
                      <button @click="submitGrade" :disabled="isSubmitting" class="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:bg-gray-400">
                        {{ isSubmitting ? '저장 중...' : '평가 및 답변 저장' }}
                      </button>
                      <button @click="activeEditorId = null" class="px-6 py-4 rounded-2xl font-bold bg-gray-100 text-gray-500 hover:bg-gray-200">취소</button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div class="mt-10 flex justify-center items-center px-2 relative">
      <div class="flex gap-2">
        <button class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 shadow-sm transition-all">이전</button>
        <div class="flex gap-1">
          <button class="w-8 h-8 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-lg shadow-blue-100">1</button>
          <button class="w-8 h-8 rounded-xl text-xs font-bold transition-all bg-white text-gray-400 border border-gray-100 hover:bg-gray-50">2</button>
        </div>
        <button class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 disabled:opacity-30 shadow-sm transition-all">다음</button>
      </div>
    </div>

    <div class="fixed bottom-10 right-10 z-[60] flex flex-col items-end gap-4">
      <transition name="pop">
        <div v-if="isAppealListOpen" class="w-80 bg-white shadow-2xl rounded-[2rem] border border-gray-200 overflow-hidden mb-3 ring-8 ring-black/5 animate-fade-in">
          <div class="p-5 bg-red-600 text-white font-black text-sm flex justify-between items-center">
            <span>📢 이의제기 접수 목록 ({{ appealSubmissions.length }}건)</span>
            <button @click="isAppealListOpen = false" class="text-white/70 hover:text-white">✕</button>
          </div>
          <div class="max-h-72 overflow-y-auto">
            <div v-for="appeal in appealSubmissions" :key="appeal.submission_code" 
                 @click="handleAppealClick(appeal)"
                 class="p-5 border-b last:border-0 hover:bg-red-50 cursor-pointer transition-colors group">
              <div class="flex justify-between items-start mb-1">
                <span class="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-md font-bold uppercase">New</span>
                <span class="text-[9px] text-gray-300 font-medium">{{ appeal.submit_date }}</span>
              </div>
              <p class="text-xs font-black text-gray-800 truncate group-hover:text-red-600 transition-colors">
                {{ appeal.student_name }} : {{ appeal.homework_title }}
              </p>
            </div>
            <div v-if="appealSubmissions.length === 0" class="p-12 text-center text-gray-300 text-xs font-medium">현재 접수된 이의제기가 없습니다.</div>
          </div>
        </div>
      </transition>
      <button @click="isAppealListOpen = !isAppealListOpen" 
              class="group flex items-center gap-3 bg-red-600 text-white pl-6 pr-4 py-4 rounded-[2rem] shadow-[0_20px_40px_rgba(220,38,38,0.3)] hover:bg-red-700 transition-all hover:-translate-y-1 active:scale-95 relative overflow-hidden border-2 border-white/20">
        <span class="text-sm font-black tracking-tighter">이의제기 확인</span>
        <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl shadow-inner">🔔</div>
        <span v-if="appealSubmissions.length > 0" 
              class="absolute top-2 right-2 w-6 h-6 bg-white text-red-600 text-[11px] font-black rounded-full flex items-center justify-center shadow-lg animate-bounce">
          {{ appealSubmissions.length }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { fetchTeacherCourseList, fetchAllSubmissions } from '../kstapi';
import myApi from '../kstapi';

// 필터 상태
const statusFilter = ref('전체');
const statusOptions = [
  { label: '전체', value: '전체' }, 
  { label: '채점완료', value: '채점완료' }, 
  { label: '미채점', value: '미채점' },
  { label: '마감과제', value: '마감과제' }
];

// 데이터 상태
const submissions = ref([]);
const teacherCourseList = ref([]);
const selectedCourseId = ref('');
const activeEditorId = ref(null); 
const isAppealListOpen = ref(false);
const isSubmitting = ref(false);

// 폼 데이터 (appeal_reply 필드 추가)
const gradeForm = ref({ submissionCode: '', loginID: '', student_name: '', score: null, feedback: '', appeal_content: '', appeal_reply: '' });

const initData = async () => {
  try {
    const [courseRes, subRes] = await Promise.all([fetchTeacherCourseList(), fetchAllSubmissions()]);
    teacherCourseList.value = courseRes || [];
    submissions.value = subRes || [];
  } catch (error) { console.error("로드 실패:", error); }
};

const appealSubmissions = computed(() => submissions.value.filter(item => item.appeal_content && item.appeal_content.trim() !== ''));

const isExpired = (endDate) => {
  if (!endDate) return false;
  const today = new Date().setHours(0,0,0,0);
  const end = new Date(endDate).setHours(0,0,0,0);
  return today > end;
};

const toggleGradeEditor = (item) => {
  if (!isExpired(item.end_date)) return;
  if (activeEditorId.value === item.submission_code) {
    activeEditorId.value = null;
  } else {
    gradeForm.value = {
      submissionCode: item.submission_code,
      loginID: item.loginID,
      student_name: item.student_name,
      score: item.score,
      feedback: item.feedback || '',
      appeal_content: item.appeal_content || '',
      appeal_reply: item.appeal_reply || '' // 기존 답변이 있다면 로드
    };
    activeEditorId.value = item.submission_code;
  }
};

const handleAppealClick = (appeal) => {
  activeEditorId.value = appeal.submission_code;
  gradeForm.value = { 
    submissionCode: appeal.submission_code, 
    loginID: appeal.loginID,
    student_name: appeal.student_name,
    score: appeal.score,
    feedback: appeal.feedback || '',
    appeal_content: appeal.appeal_content,
    appeal_reply: appeal.appeal_reply || '' 
  };
  isAppealListOpen.value = false;
  setTimeout(() => {
    const targetRow = document.querySelector(`tr[key="${appeal.submission_code}"]`);
    if (targetRow) targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
};

const submitGrade = async () => {
  if (gradeForm.value.score === null || gradeForm.value.score === '') return alert("점수를 입력해주세요.");
  try {
    isSubmitting.value = true;
    // appealReply 필드를 서버 파라미터(VO)와 맞춰서 전송
    const res = await myApi.post('/inst/submissions/update', {
      submissionCode: gradeForm.value.submissionCode,
      score: gradeForm.value.score,
      feedback: gradeForm.value.feedback,
      appealReply: gradeForm.value.appeal_reply 
    });
    if (res.data > 0) {
      alert("성공적으로 저장되었습니다.");
      activeEditorId.value = null;
      await initData();
    }
  } catch (error) { alert("저장 중 서버 오류"); } finally { isSubmitting.value = false; }
};

const filteredSubmissions = computed(() => {
  return submissions.value.filter(item => {
    const matchCourse = !selectedCourseId.value || String(item.course_id) === String(selectedCourseId.value);
    const itemStatus = item.score !== null ? '채점완료' : '미채점';
    let matchStatus = false;
    if (statusFilter.value === '전체') matchStatus = true;
    else if (statusFilter.value === '마감과제') matchStatus = isExpired(item.end_date);
    else matchStatus = itemStatus === statusFilter.value;
    return matchCourse && matchStatus;
  });
});

onMounted(initData);
</script>

<style scoped>
.animate-expand { animation: expand 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes expand { from { max-height: 0; opacity: 0; transform: translateY(-10px); } to { max-height: 1200px; opacity: 1; transform: translateY(0); } }

.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

.pop-enter-active, .pop-leave-active { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.5) translateY(50px); }

input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
</style>