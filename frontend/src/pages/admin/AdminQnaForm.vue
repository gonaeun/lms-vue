<template>
  <div class="max-w-4xl mx-auto p-8 bg-white shadow-lg rounded-2xl my-10">
    <div class="bg-white rounded-2xl mb-8">
      <h1 class="text-2xl font-bold text-gray-800 border-b-2 border-gray-800 pb-4">
        {{ isEditMode ? '문의사항 수정' : '문의사항 등록' }}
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
          <input 
            type="file" 
            ref="fileInput" 
            @change="handleFileChange" 
            class="hidden" 
            id="qna-file"
          />
          <input 
            type="text" 
            :value="displayFileName" 
            placeholder="파일을 선택해주세요" 
            readonly 
            class="flex-1 p-3 border rounded-md bg-gray-50 text-sm cursor-default"
          />
          <button 
            type="button" 
            @click="$refs.fileInput.click()" 
            class="px-6 py-2 bg-gray-600 text-white rounded-md font-bold hover:bg-gray-700 transition"
          >
            찾기
          </button>
        </div>
        <p v-if="isEditMode && oldFileName" class="text-xs text-blue-500 mt-1">
          * 기존 파일: {{ oldFileName }} (새 파일 선택 시 교체됩니다)
        </p>
      </div>

      <div class="flex justify-center gap-4 mt-10">
        <button 
          type="submit" 
          class="px-12 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg transition"
        >
          {{ isEditMode ? "수정 저장" : "등록" }}
        </button>
        <button 
          type="button" 
          @click="$router.back()" 
          class="px-12 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition"
        >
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
  requestTarget: '',
  isDeleted: 'N',
  answerStatus: 'N'
});

/** ✅ 추가: authUser 파싱 (강사쪽에서 해결한 것과 동일) */
const getAuthUser = () => {
  const authData = sessionStorage.getItem('authUser');
  if (!authData) return null;
  try {
    return JSON.parse(authData);
  } catch (e) {
    console.error("Parsing error in authUser", e);
    return null;
  }
};

onMounted(async () => {
  try {
    // ✅ 관리자 페이지도 rolePath 명시해서 호출 (안전)
    const [catData, teacherData] = await Promise.all([
      qnaApi.fetchCategories('admin'),
      qnaApi.fetchTeachers('admin')
    ]);

    categories.value = catData;

    teachers.value = (teacherData || []).filter(t => {
      const name = t?.name;
      if (name === null || name === undefined) return false;
      const s = String(name).trim();
      if (s === '' || s.toLowerCase() === 'null') return false;
      return true;
    });

    if (isEditMode.value) {
      // ✅ fetchDetail도 rolePath 필요
      const detail = await qnaApi.fetchDetail('admin', route.params.postId);

      formData.value = {
        postId: detail.postId,
        title: detail.title,
        content: detail.content,
        categoryCode: detail.categoryCode,
        requestTarget: detail.requestTarget || '',
        isDeleted: 'N',
        answerStatus: detail.answerStatus
      };

      oldFileName.value = detail.filOriName || '';
      displayFileName.value = detail.filOriName || '';
    }
  } catch (err) {
    console.error("데이터 초기화 실패:", err);
    alert("데이터를 불러오는 중 오류가 발생했습니다.");
  }
});

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile.value = file;
    displayFileName.value = file.name;
  }
};

const handleSubmit = async () => {
  if (!formData.value.categoryCode) return alert("카테고리를 선택하세요.");
  if (!formData.value.title.trim()) return alert("제목을 입력하세요.");
  if (!formData.value.content.trim()) return alert("내용을 입력하세요.");

  // ✅ 로그인 정보(authUser) 확인
  const user = getAuthUser();
  const loginId = user?.loginId;
  const userType = user?.userType;

  if (!loginId) {
    alert("로그인 정보가 없습니다. 다시 로그인해주세요.");
    return;
  }

  const sendData = new FormData();

  // ✅ 서버가 요구하는 기본 필드
  sendData.append('title', formData.value.title);
  sendData.append('content', formData.value.content);
  sendData.append('categoryCode', formData.value.categoryCode);
  sendData.append('requestTarget', formData.value.requestTarget || '');
  sendData.append('answerStatus', formData.value.answerStatus || 'N');
  sendData.append('isDeleted', 'N');

  // ✅ 작성자(loginID) 반드시 넣기
  sendData.append('loginID', loginId);

  // ✅ 수정 모드
  if (isEditMode.value) {
    sendData.append('postId', route.params.postId);
  }

  // ✅ 파일
  if (selectedFile.value) {
    sendData.append('uploadFile', selectedFile.value);
  }

  try {
    const res = await qnaApi.savePost('admin', sendData, isEditMode.value);

    if (res.result === "SUCCESS" || res.result > 0) {
      alert(isEditMode.value ? "수정되었습니다." : "등록되었습니다.");
      router.push('/admin/qna'); // ✅ 수정/등록 모두 목록으로
    } else {
      alert(res.message || "처리에 실패했습니다.");
    }
  } catch (err) {
    console.error("저장 오류:", err);
    alert("서버 통신 중 오류가 발생했습니다.");
  }
};
</script>
