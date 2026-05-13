<!-- src/pages/stu/StuQnaForm.vue -->
<template>
  <div class="max-w-4xl mx-auto p-8 bg-white shadow-lg rounded-2xl my-10 border border-gray-100">
    <div class="mb-8 border-b-2 border-yellow-400 pb-4">
      <h1 class="text-2xl font-bold text-yellow-600">
        {{ isEditMode ? '학생 질문 수정' : '학생 질문 작성' }}
      </h1>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <QnaEditor
        v-model:title="formData.title"
        v-model:content="formData.content"
        v-model:category="formData.categoryCode"
        v-model:requestTarget="formData.requestTarget"
        :categories="categories"
        :teachers="teachers"
      />

      <div class="form-group">
        <label class="block mb-2 font-semibold text-sm text-gray-700">첨부파일</label>
        <div class="flex gap-2">
          <input type="file" ref="fileInput" @change="handleFileChange" class="hidden" />
          <input
            type="text"
            :value="displayFileName"
            placeholder="파일을 선택하세요"
            readonly
            class="flex-1 p-3 border rounded-md bg-gray-50 text-sm"
          />
          <button
            type="button"
            @click="$refs.fileInput.click()"
            class="px-6 py-2 bg-gray-500 text-white rounded-md font-bold hover:bg-gray-600 transition"
          >
            파일찾기
          </button>
        </div>
        <p v-if="isEditMode && oldFileName" class="text-xs text-yellow-600 mt-1">
          * 기존 파일: {{ oldFileName }} (새 파일 선택 시 교체됨)
        </p>
      </div>

      <div class="flex justify-center gap-4 mt-10">
        <button type="submit" class="px-12 py-3 bg-yellow-400 text-white rounded-lg font-bold hover:bg-yellow-500 shadow-md transition">
          저장하기
        </button>
        <button type="button" @click="router.back()" class="px-12 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition">
          취소
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { qnaApi } from '../../components/qna/api/qnaApi.js';
import QnaEditor from '../../components/qna/QnaEditor.vue';

const route = useRoute();
const router = useRouter();
const rolePath = 'stu';

const isEditMode = computed(() => !!route.params.postId);

const categories = ref([]);
const teachers = ref([]);
const selectedFile = ref(null);
const displayFileName = ref('');
const oldFileName = ref('');

const formData = ref({
  title: '',
  content: '',
  categoryCode: '',
  requestTarget: '', // 학생도 특정 강사에게 질문 요청 가능
  answerStatus: 'N'
});

/** ✅ 학생도 authUser 기반으로 loginID 확보 (강사/관리자와 동일 패턴) */
const getAuthUser = () => {
  const authData = sessionStorage.getItem('authUser');
  if (!authData) return null;
  try { return JSON.parse(authData); } catch (e) { return null; }
};

onMounted(async () => {
  try {
    // 카테고리
    categories.value = await qnaApi.fetchCategories(rolePath);

    // ✅ 학생은 teachers를 /inst/qna/teachers 로 가져오는 경우가 많아서 rolePath를 inst로 호출
    // (공통 api는 rolePath를 받으니 inst로 명시)
    const teacherData = await qnaApi.fetchTeachers('inst');
    teachers.value = (teacherData || []).filter(t => t.id && !String(t.name).includes('null'));

    // 수정 모드면 detail 로드
    if (isEditMode.value) {
      const detail = await qnaApi.fetchDetail(rolePath, route.params.postId);
      formData.value = {
        title: detail.title || '',
        content: detail.content || '',
        categoryCode: detail.categoryCode || '',
        requestTarget: detail.requestTarget || '',
        answerStatus: detail.answerStatus || 'N'
      };
      oldFileName.value = detail.filOriName || '';
      displayFileName.value = detail.filOriName || '';
    }
  } catch (err) {
    console.error('초기 데이터 로드 실패', err);
  }
});

const handleFileChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  selectedFile.value = file;
  displayFileName.value = file.name;
};

const handleSubmit = async () => {
  if (!formData.value.categoryCode || !formData.value.title.trim()) {
    return alert('필수 항목을 입력해주세요.');
  }

  const user = getAuthUser();
  const loginID = user?.loginId || user?.loginID || user?.id;

  if (!loginID) {
    alert('로그인 정보가 없습니다. 다시 로그인해주세요.');
    return;
  }

  const sendData = new FormData();
  sendData.append('loginID', loginID);
  sendData.append('title', formData.value.title);
  sendData.append('content', formData.value.content);
  sendData.append('categoryCode', formData.value.categoryCode);
  sendData.append('requestTarget', formData.value.requestTarget || '');

  if (isEditMode.value) sendData.append('postId', route.params.postId);
  if (selectedFile.value) sendData.append('uploadFile', selectedFile.value);

  try {
    await qnaApi.savePost(rolePath, sendData, isEditMode.value);
    alert(isEditMode.value ? '수정되었습니다.' : '등록되었습니다.');
    router.push(`/${rolePath}/qna`);
  } catch (err) {
    console.error('저장 에러:', err);
    alert('저장 실패: ' + (err.response?.data?.message || err.message));
  }
};
</script>
