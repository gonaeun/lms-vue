<script setup>
import { ref, watch } from 'vue'
import { fetchCourseStudentList, registerStudentAttendance, modifyStudentAttendance } from '../instAttendance/api/instAttendanceApi'
import Pagination from '../instAttendance/InstAttendancePagination.vue'
import Button from "../ui/Button.vue"
import Separator from "../ui/Seperator.vue"

const props = defineProps({ course: Object })
const emit = defineEmits(['open-detail'])

const students = ref([])
const page = ref(1)
const total = ref(0)
const currentTab = ref('check')

const loadData = async (p = 1) => {
  if (!props.course?.course_id) return;
  try {
    const res = await fetchCourseStudentList({
      course_id: String(props.course.course_id),
      currentPage: String(p),
      pageSize: '5'
    });

    if (res && res.data) {
      students.value = (res.data.list || []).map(s => {
        const hasTodayRecord = s.today_att_code !== null && s.today_att_code !== undefined && s.today_att_code !== '';

        return {
          ...s,
          isSaved: hasTodayRecord, 
          isEditing: false, 
          att_sta_code: hasTodayRecord ? String(s.today_att_code) : '1',
          att_code: s.today_att_code_pk
        };
      });
      total.value = res.data.totalCount || 0;
      page.value = p;
    }
  } catch (error) {
    console.error(error);
  }
}

const saveSingleAttendance = async (s) => {
  try {
    let res;

    if (!s.isSaved) {
      // 1. 신규 등록 로직 (loginID 사용 + 배열로 감싸기)
      const insertParams = {
        course_id: String(props.course.course_id),
        loginID: s.stu_loginID,
        att_sta_code: String(s.att_sta_code),
        att_code: s.att_code ? String(s.att_code) : ""
      };
      console.log("신규 등록 전송:", insertParams);
      res = await registerStudentAttendance([insertParams]); 
      
    } else {
      // 2. 수정 로직 (stu_loginID 사용 + 단일 객체)
      const updateParams = {
        course_id: String(props.course.course_id),
        stu_loginID: s.stu_loginID,
        att_sta_code: String(s.att_sta_code),
        att_code: String(s.att_code)
      };
      console.log("수정 데이터 전송:", updateParams);
      res = await modifyStudentAttendance(updateParams);
    }

    if (res && (res.data.resultMsg === 'SUCCESS' || res.data.result === 'SUCCESS')) {
      alert(`${s.stu_name} 학생의 출석이 처리되었습니다.`);
      s.isEditing = false;
      await loadData(page.value); // 상태 동기화 (isSaved를 true로 만듦)
    } else {
      alert('처리 실패: ' + (res.data.resultMsg || '알 수 없는 오류'));
    }
  } catch (e) {
    console.error("전송 에러:", e);
    alert('서버 전송 중 오류가 발생했습니다.');
  }
};

const saveAllAttendance = async () => {
  const newStudents = students.value.filter(s => !s.isSaved);
  const editingStudents = students.value.filter(s => s.isSaved && s.isEditing);

  if (newStudents.length === 0 && editingStudents.length === 0) {
    alert("변경사항이 없습니다.");
    return;
  }

  try {
    // 신규 등록 처리
    if (newStudents.length > 0) {
      const payload = newStudents.map(s => ({
        course_id: String(props.course.course_id),
        loginID: s.stu_loginID,
        att_sta_code: s.att_sta_code,
        att_code: s.att_code
      }));
      await registerStudentAttendance(payload);
    }

    // 수정 처리
    if (editingStudents.length > 0) {
      const updatePromises = editingStudents.map(s => {
        const params = {
          course_id: String(props.course.course_id),
          stu_loginID: s.stu_loginID,
          att_sta_code: String(s.att_sta_code),
          att_code: String(s.att_code)
        };
        return modifyStudentAttendance(params);
      });
      await Promise.all(updatePromises);
    }

    alert('처리가 완료되었습니다.');
    await loadData(page.value); 
  } catch (e) {
    console.error("일괄 저장 에러:", e);
    alert('처리 중 오류가 발생했습니다.');
  }
};
// 출석 계산 공식
const calculateRate = (s) => {
  const att = Number(s.att_cnt) || 0;
  const late = Number(s.att_per_cnt) || 0;
  const leav = Number(s.att_leav_cnt) || 0;
  const out = Number(s.att_out_cnt) || 0;
  const abs = Number(s.att_abs_cnt) || 0;

  const totalDays = att + late + leav + out + abs;
  
  if (totalDays === 0) return 0;

  // 지각/조퇴/외출 3회당 결석 1회 페널티
  const penaltyAbsence = Math.floor((late + leav + out) / 3);
  const finalAbsence = abs + penaltyAbsence;

  // 출석률 계산
  const rate = ((totalDays - finalAbsence) / totalDays) * 100;
  console.log(`${s.stu_name} - 총일수: ${totalDays}, 결석: ${finalAbsence}`);

  return Math.max(0, Math.round(rate));
};

watch(() => props.course, (newCourse) => { if (newCourse) loadData(1); }, { immediate: true })
</script>

<template>
  <div class="space-y-6">
    <div class="flex gap-2 p-1 bg-slate-100/80 rounded-lg w-fit">
      <button 
        @click="currentTab = 'check'"
        class="px-6 py-2 text-sm font-medium rounded-md transition-all"
        :class="currentTab === 'check' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'"
      >
        출석 체크
      </button>
      <button 
        @click="currentTab = 'status'"
        class="px-6 py-2 text-sm font-medium rounded-md transition-all"
        :class="currentTab === 'status' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'"
      >
        출석 현황(통계)
      </button>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div v-if="currentTab === 'check'" class="p-6 space-y-4">
        <div class="flex justify-between items-center">
          <h3 class="text-lg font-bold text-slate-800">오늘의 출석 입력</h3>
          <Button 
            variant="brightBlue" 
            size="sm" 
            @click="saveAllAttendance"
            :disabled="!students.some(s => !s.isSaved || s.isEditing)"
            :class="{'opacity-50 cursor-not-allowed': !students.some(s => !s.isSaved || s.isEditing)}"
          >일괄 저장
        </Button>
        </div>
        
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-y border-slate-100">
            <tr>
              <th class="px-4 py-3 text-left">학생명</th>
              <th class="px-2 py-3">출석</th>
              <th class="px-2 py-3">지각</th>
              <th class="px-2 py-3">조퇴</th>
              <th class="px-2 py-3">외출</th>
              <th class="px-2 py-3">결석</th>
              <th class="px-4 py-3 text-center">관리</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="s in students" :key="s.stu_loginID" class="hover:bg-slate-50/50 transition-colors">
              <td class="px-4 py-4 font-medium text-slate-700">{{ s.stu_name }}</td>
              <td class="px-2 py-4 text-center">
                <input type="radio" :name="s.stu_loginID" value="1" v-model="s.att_sta_code" 
                  :disabled="s.isSaved && !s.isEditing" class="accent-blue-500 w-4 h-4 cursor-pointer">
              </td>
              <td class="px-2 py-4 text-center">
                <input type="radio" :name="s.stu_loginID" value="2" v-model="s.att_sta_code" 
                  :disabled="s.isSaved && !s.isEditing" class="accent-orange-400 w-4 h-4 cursor-pointer">
              </td>
              <td class="px-2 py-4 text-center">
                <input type="radio" :name="s.stu_loginID" value="3" v-model="s.att_sta_code" 
                  :disabled="s.isSaved && !s.isEditing" class="accent-red-500 w-4 h-4 cursor-pointer">
              </td>
              <td class="px-2 py-4 text-center">
                <input type="radio" :name="s.stu_loginID" value="4" v-model="s.att_sta_code" 
                  :disabled="s.isSaved && !s.isEditing" class="accent-slate-400 w-4 h-4 cursor-pointer">
              </td>
              <td class="px-2 py-4 text-center">
                <input type="radio" :name="s.stu_loginID" value="0" v-model="s.att_sta_code" 
                  :disabled="s.isSaved && !s.isEditing" class="accent-slate-400 w-4 h-4 cursor-pointer">
              </td>
              <td class="px-4 py-4 text-center">
                <Button v-if="s.isSaved && !s.isEditing" @click="s.isEditing = true" 
                  variant="outline" size="sm" class="btn-pop text-[11px] h-7 px-3">
                  수정 뿅!
                </Button>
                <div v-if="!s.isSaved || s.isEditing" class="flex gap-1 justify-center">
                <Button @click="saveSingleAttendance(s)" 
                  variant="brightBlue" size="sm" class="text-[11px] h-7 px-3">
                  저장
                </Button>
                <Button v-if="s.isEditing" @click="loadData(page)" 
                  variant="ghost" size="sm" class="text-[11px] h-7 px-3 text-slate-400">
                  취소
                </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-6 space-y-4">
        <h3 class="text-lg font-bold text-slate-800">누적 출석 통계</h3>
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-y border-slate-100">
            <tr>
              <th class="px-4 py-3 text-left">학생명</th>
              <th class="px-4 py-3">출석수</th>
              <th class="px-4 py-3">지각수</th>
              <th class="px-4 py-3">조퇴수</th>
              <th class="px-4 py-3">외출수</th>
              <th class="px-4 py-3">결석수</th>
              <th class="px-6 py-3 text-left">출석률</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="s in students" :key="s.stu_loginID" @click="emit('open-detail', s)" 
              class="cursor-pointer hover:bg-slate-50 transition-colors">
              <td class="px-4 py-4 font-medium text-slate-700">{{ s.stu_name }}</td>
              <td class="px-4 py-4 text-center">{{ s.att_cnt }}회</td>
              <td class="px-4 py-4 text-center">{{ s.att_per_cnt }}회</td>
              <td class="px-4 py-4 text-center">{{ s.att_leav_cnt || 0 }}회</td>
              <td class="px-4 py-4 text-center">{{ s.att_out_cnt || 0 }}회</td>
              <td class="px-4 py-4 text-center">{{ s.att_abs_cnt }}회</td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div class="bg-blue-500 h-full rounded-full transition-all duration-500"
                      :style="{ width: calculateRate(s) + '%' }">
                    </div>
                  </div>
                  <span class="text-xs font-semibold text-slate-600 min-w-[35px]">
                    {{ calculateRate(s) }}%
                  </span>
                </div>
                <p v-if="Math.floor(((Number(s.att_per_cnt)||0) + (Number(s.att_leav_cnt)||0) + (Number(s.att_out_cnt)||0)) / 3) > 0" 
         class="text-[10px] text-red-400 font-medium">
        * 지각·조퇴·외출 합산 페널티 결석 {{ Math.floor(((Number(s.att_per_cnt)||0) + (Number(s.att_leav_cnt)||0) + (Number(s.att_out_cnt)||0)) / 3) }}회 포함
        </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="flex justify-center">
      <Pagination :page="page" :total="total" :pageSize="5" @change="loadData" />
    </div>
  </div>
</template>

<style scoped>
.btn-pop {
  animation: popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes popIn {
  0% { transform: scale(0.8); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

input[type="radio"]:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>