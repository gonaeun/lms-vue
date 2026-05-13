<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import Button from '../ui/Button.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import FieldSet from '../ui/FieldSet.vue';
import Field from '../ui/Field.vue';
import Label from '../ui/Label.vue';
import Input from '../ui/Input.vue';
import Separator from '../ui/Seperator.vue';

import { coursePlanApi } from './api/instCoursePlanApi';

const props = defineProps({
  courseId: { type: [String, Number], default: null }
});

const emit = defineEmits(['refresh', 'clear-id']);
const durationMonths = ref(0);
const durationInput = ref(0);

const sessionDataString = sessionStorage.getItem('authUser');
const loginUserInfo = sessionDataString ? JSON.parse(sessionDataString) : {};

const myId = loginUserInfo.loginId || ''; 
const myName = loginUserInfo.userNm || '';

const onStartDateChange = () => {
  if (durationInput.value > 0) {
    updateEndDateByDuration();
  } else {
    calculateDuration();
  }
};


const filteredSubProfList = computed(() => {
  return commonData.instList.filter(inst => {
    const isNotMainProf = inst.loginID !== form.professor;
    const isActive = inst.status === 'R' || !inst.status;
    return isNotMainProf && isActive;
  });
});

const updateEndDateByDuration = () => {
  if (form.start_date && durationInput.value > 0) {
    const start = new Date(form.start_date);
    // 현재 월에 입력한 개월 수를 더함
    start.setMonth(start.getMonth() + parseInt(durationInput.value));
    
    // YYYY-MM-DD 형식으로 변환
    form.end_date = start.toISOString().split('T')[0];
    calculateDuration(); // 기존 개월 수 표시 UI 업데이트
  }
};

const initialForm = {
  courseId: '', 
  title: '', 
  professor: myId,
  instName: myName,
  sub_prof: '',
  classId: '',
  start_date: '', 
  end_date: '', 
  time_code: '', 
  content: '', 
  notice: '', 
  plan: ''
};

const form = reactive({ ...initialForm });
const commonData = reactive({ instList: [], classList: [], timeList: [] });

const resetForm = () => {
  Object.assign(form, initialForm);
  if (!props.courseId) {
    form.professor = myId;
    form.instName = myName;
  }
  durationMonths.value = 0;
  emit('clear-id');
};

// 1. 목록에서 항목 클릭 시 데이터 불러오기
watch(() => props.courseId, async (newId) => {
  if (newId) {
    await fetchDetailData(newId);
  } else {
    resetForm();
  }
});

const fetchDetailData = async (id) => {
  try {
    const res = await coursePlanApi.fetchDetail({ courseId: id });
    const detail = res.data.course;

    form.courseId = detail.course_id;

    Object.assign(form, {
      courseId: detail.course_id,
      title: detail.title,
      professor: detail.professor,
      instName: detail.inst_name,
      sub_prof: detail.sub_prof,
      classId: detail.class_id,
      start_date: detail.start_date,
      end_date: detail.end_date,
      time_code: detail.time_code,
      content: detail.content,
      notice: detail.notice,
      plan: detail.plan
    });
    calculateDuration();
  } catch (err) {
    console.error("상세 정보 로드 실패", err);
  }
};

const calculateDuration = () => {
  if (form.start_date && form.end_date) {
    const start = new Date(form.start_date);
    const end = new Date(form.end_date);
    const diff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    durationMonths.value = diff > 0 ? diff : 0;
  }
};

// 날짜 및 필수값 검증 로직
const validateForm = () => {
  if (!form.title || !form.classId || !form.time_code || !form.start_date || !form.end_date) {
    alert('필수 항목을 모두 입력해주세요.');
    return false;
  }

  const startDate = new Date(form.start_date);
  const endDate = new Date(form.end_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 시간 제외 날짜만 비교

  // 1. 과거 날짜 등록 방지 (신규 등록일 때만 체크하거나, 수정 시에도 적용 가능)
  if (!props.courseId && startDate < today) {
    alert('시작일은 오늘 이후여야 합니다.');
    return false;
  }

  // 2. [핵심] 종료일이 시작일보다 빠른지 체크
  if (endDate < startDate) {
    alert('종료일은 시작일보다 빠를 수 없습니다.');
    return false;
  }

  return true;
};

// 3. 등록/수정/삭제 핸들러
const handleSave = async () => {

  if (!form.title || !form.professor || !form.classId) {
    alert('필수 항목을 입력해주세요.');
    return;
  }

  if (!validateForm()) return;

  try {
    await coursePlanApi.register(form);
    alert('성공적으로 등록되었습니다.');
    resetForm();
    emit('refresh');
  } catch (err) {
    alert(err.response?.data?.resultMsg || '등록 실패');
  }
};

const handleUpdate = async () => {
  if (!validateForm()) return;
  if (!confirm("수정하시겠습니까?")) return;

  try {
    await coursePlanApi.modify(form);
    alert('수정되었습니다.');
    emit('refresh');
  } catch (err) {
    alert(err.response?.data?.resultMsg || '수정 실패');
  }
};

const handleDelete = async (event) => {
  // 1. 이벤트 전파 방지
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  // 2. ID 확인 (form.courseId가 가장 확실한 상태값임)
  const targetId = form.courseId || props.courseId;

  console.log("삭제 시도 ID:", targetId); // 브라우저 콘솔에서 직접 확인용

  if (!targetId || targetId === '') {
    alert("삭제할 강의 정보가 없습니다. 목록에서 강의를 다시 선택해주세요.");
    return;
  }

  if (!confirm("정말 삭제하시겠습니까?")) return;

  try {
    // 3. API 호출
    const res = await coursePlanApi.remove({ courseId: targetId });
    
    // 서버 응답 처리 (성공 기준은 서버 API 명세에 맞춤)
    if(res.data.result === 'SUCCESS') {
      alert("삭제되었습니다.");
      resetForm();
      emit('refresh');
    } else {
      alert(res.data.resultMsg || "삭제 실패");
    }
  } catch (err) {
    console.error("삭제 에러 상세:", err);
    alert("삭제 중 오류가 발생했습니다.");
  }
};

onMounted(async () => {
  try {
    const [instRes, classRes, timeRes] = await coursePlanApi.fetchCommonInfo();
    commonData.instList = instRes.data.instlist;
    commonData.classList = classRes.data.classlist;
    commonData.timeList = timeRes.data.classTimelist;

    if (!props.courseId) {
      form.professor = myId;
      form.instName = myName;
      console.log("세션 연결 확인:", form.professor, form.instName);
    }
  } catch (err) {
    console.error("공통 정보 로드 실패", err);
  }
});
</script>

<template>
  <FieldGroup class="bg-card p-6 rounded-xl border shadow-sm mt-10">
    <div class="flex items-center justify-between mb-2">
      <h3 class="text-lg font-bold tracking-tight text-primary">
        {{ courseId ? '강의계획서 상세 및 수정' : '강의계획서 신규 등록' }}
      </h3>
      <Button variant="outline" size="sm" @click="resetForm">
        {{ courseId ? '신규 등록으로 전환' : '초기화' }}
      </Button>
    </div>
    
    <Separator class="mb-6" />

    <FieldSet gap="gap-6">
      <Field orientation="vertical">
        <Label class="text-sm font-semibold">과정명</Label>
        <Input v-model="form.title" placeholder="과정명을 입력하세요" class="max-w-md" />
      </Field>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">메인 강사</Label>
          <Input 
            v-model="form.instName"
            readonly 
            class="bg-slate-50 font-medium cursor-not-allowed border-slate-200 text-slate-500"
          />
          </Field>
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">보조 강사</Label>
          <select 
            v-model="form.sub_prof" 
            class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none"
          >
            <option value="">보조 선택 (선택 안함)</option>
            <option 
              v-for="inst in filteredSubProfList" 
              :key="inst.loginID" 
              :value="inst.loginID"
            >
              {{ inst.name }}
            </option>
          </select>
        </Field>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">강의실</Label>
          <select v-model="form.classId" class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none">
            <option value="">강의실 선택</option>
            <option v-for="cls in commonData.classList" :key="cls.class_id" :value="cls.class_id">{{ cls.class_name }}</option>
          </select>
        </Field>
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">강의 시간</Label>
          <select v-model="form.time_code" class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none">
            <option value="">시간 선택</option>
            <option v-for="t in commonData.timeList" :key="t.time_code" :value="t.time_code">{{ t.start_time }} - {{ t.end_time }}</option>
          </select>
        </Field>
      </div>

      <Field orientation="vertical">
        <Label class="text-sm font-semibold">강의 기간</Label>
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-2 mb-1">
            <Input 
              type="number" 
              v-model="durationInput" 
              @input="updateEndDateByDuration" 
              placeholder="0" 
              class="w-[70px] h-8"
              min="0"
            />
            <span class="text-xs text-slate-500 font-medium">개월 과정으로 자동 설정</span>
          </div>

          <div class="flex items-center gap-3">
            <Input 
              type="date" 
              v-model="form.start_date" 
              :min="new Date().toISOString().split('T')[0]" 
              @change="onStartDateChange" 
              class="w-[180px]" 
            />
            <span class="text-muted-foreground">~</span>
            <Input 
              type="date" 
              v-model="form.end_date" 
              :min="form.start_date" 
              @change="calculateDuration" 
              class="w-[180px]" 
            />
            <div v-if="durationMonths" class="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
              {{ durationMonths }}개월 과정
            </div>
          </div>
        </div>
      </Field>

      <div class="grid grid-cols-1 gap-4">
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">공지사항</Label>
          <textarea v-model="form.notice" class="min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none resize-none"></textarea>
        </Field>
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">강의계획</Label>
          <textarea v-model="form.plan" class="min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none resize-none"></textarea>
        </Field>
        <Field orientation="vertical">
          <Label class="text-sm font-semibold">수업 내용</Label>
          <textarea v-model="form.content" class="min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:ring-1 focus:ring-ring outline-none resize-none"></textarea>
        </Field>
      </div>
    </FieldSet>

    <div class="flex justify-end gap-3 mt-8">
      <template v-if="courseId || form.courseId">
        <Button type="button" variant="secondary" @click.stop.prevent="handleDelete" class="w-24">삭제</Button>
        <Button variant="brightBlue" @click="handleUpdate" class="w-24">수정하기</Button>
      </template>
      <template v-else>
        <Button variant="outline" @click="resetForm" class="w-24">취소</Button>
        <Button variant="brightBlue" @click="handleSave" class="w-24">등록하기</Button>
      </template>
    </div>
  </FieldGroup>
</template>