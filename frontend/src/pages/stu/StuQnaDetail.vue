<!-- src/pages/stu/StuQnaDetail.vue -->
<template>
  <div class="max-w-5xl mx-auto p-8" v-if="detail">
    <div class="bg-white rounded-2xl mb-8">
      <h1 class="text-2xl font-bold text-gray-800 border-b-2 border-gray-800 pb-4 flex justify-between items-center">
        <span>학생 Q&A 상세내용</span>
        <span
          :class="(detail.answerStatus === 'Y' || detail.answerStatus === '1') ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'"
          class="text-sm px-3 py-1 rounded-full font-bold"
        >
          {{ (detail.answerStatus === 'Y' || detail.answerStatus === '1') ? '✅ 답변완료' : '⏳ 답변대기' }}
        </span>
      </h1>
    </div>

    <div class="border-b border-gray-200 pb-6 mb-8 flex justify-between items-start">
      <div>
        <span class="inline-block px-3 py-1 bg-blue-50 text-blue-600 font-bold rounded-md text-xs mb-2">
          {{ detail.categoryName }}
        </span>

        <h1 class="text-3xl font-extrabold text-gray-900">{{ detail.title }}</h1>

        <div class="mt-4 flex items-center gap-4 text-sm text-gray-500">
          <span>작성자: <b class="text-gray-700">{{ detail.writerName }}</b></span>
          <span class="text-gray-300">|</span>
          <span>작성일: {{ formatDate(detail.createdAt) }}</span>
          <span class="text-gray-300">|</span>
          <span>
            답변 요청 :
            <b class="text-blue-600">
              {{ detail.requestTargetName || '전체' }}
            </b>
          </span>
        </div>
      </div>
    </div>

    <div class="min-h-[300px] text-lg leading-relaxed mb-10 text-gray-800 whitespace-pre-wrap">
      {{ detail.content }}

      <div v-if="imagePreviewUrl" class="mt-8 p-4 bg-gray-50 rounded-xl border border-dashed text-center">
        <img :src="imagePreviewUrl" alt="첨부 이미지" class="max-w-full rounded-lg shadow-md inline-block" />
      </div>
    </div>

    <div v-if="detail.filOriName" class="bg-gray-50 p-5 rounded-xl flex items-center justify-between border border-gray-200">
      <div class="flex items-center gap-3">
        <span class="text-2xl">📎</span>
        <div>
          <p class="font-semibold text-gray-700">{{ detail.filOriName }}</p>
        </div>
      </div>
      <button @click="handleDownload" class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 transition">
        다운로드
      </button>
    </div>

    <div class="flex justify-center gap-4 mt-12 border-t pt-8">
      <button @click="router.push(`/${rolePath}/qna`)" class="px-8 py-3 border rounded-full hover:bg-gray-100 transition font-medium text-gray-700">
        목록으로
      </button>

      <button @click="isModalOpen = true" class="px-8 py-3 bg-gray-900 text-white rounded-full hover:bg-black transition shadow-lg font-bold">
        댓글 보기 ({{ commentCount }})
      </button>

      <template v-if="isMyPost">
        <button @click="goEdit" class="px-8 py-3 bg-white border border-blue-600 text-blue-600 rounded-full hover:bg-blue-50 transition font-medium">
          수정
        </button>
        <button @click="handleDelete" class="px-8 py-3 bg-red-50 text-red-600 rounded-full border border-red-200 hover:bg-red-100 transition font-medium">
          삭제
        </button>
      </template>
    </div>

    <QnaCommentModal
      v-if="isModalOpen"
      :is-open="isModalOpen"
      :post-id="postId"
      :role-path="rolePath"
      :login-id="loginId"
      @close="isModalOpen = false"
      @refresh-comments="refreshDetail"
    />
  </div>

  <div v-else class="flex justify-center items-center h-64 text-gray-400">
    데이터를 불러오는 중입니다...
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { qnaApi } from '../../components/qna/api/qnaApi.js';
import QnaCommentModal from '../../components/qna/QnaCommentModal.vue';

const route = useRoute();
const router = useRouter();

const rolePath = 'stu';
const postId = route.params.postId;

const getAuthUser = () => {
  const authData = sessionStorage.getItem('authUser');
  if (!authData) return null;
  try { return JSON.parse(authData); } catch { return null; }
};

const authUser = getAuthUser();
const loginId = authUser?.loginId || authUser?.loginID || authUser?.id || '';

const detail = ref(null);
const isModalOpen = ref(false);
const commentCount = ref(0);
const imagePreviewUrl = ref(null);

const isMyPost = computed(() => {
  return detail.value && String(loginId) === String(detail.value.loginID);
});

const fetchData = async () => {
  try {
    const res = await qnaApi.fetchDetail(rolePath, postId);
    detail.value = res;

    const commentRes = await qnaApi.comments.list(rolePath, postId);
    const list = commentRes.data || commentRes.list || [];
    commentCount.value = list.length;

    if (res?.filOriName && /\.(jpg|jpeg|png|gif|webp)$/i.test(res.filOriName)) {
      const blob = await qnaApi.downloadFile(rolePath, postId);
      imagePreviewUrl.value = window.URL.createObjectURL(blob);
    }
  } catch (err) {
    console.error('데이터 로드 실패:', err);
  }
};

const refreshDetail = async () => {
  await fetchData();
};

const handleDownload = async () => {
  try {
    const blob = await qnaApi.downloadFile(rolePath, postId);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', detail.value.filOriName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    alert('다운로드 실패');
  }
};

const handleDelete = async () => {
  if (!confirm('정말 삭제하시겠습니까?')) return;
  try {
    const res = await qnaApi.deletePost(rolePath, postId);
    // deletePost는 axios 응답을 그대로 반환할 수 있어서 result 체크는 optional
    alert('삭제되었습니다.');
    router.push(`/${rolePath}/qna`);
  } catch (err) {
    alert('삭제 실패');
  }
};

const goEdit = () => router.push(`/${rolePath}/qna/edit/${postId}`);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toISOString().split('T')[0];
};

onMounted(fetchData);

onUnmounted(() => {
  if (imagePreviewUrl.value) window.URL.revokeObjectURL(imagePreviewUrl.value);
});
</script>
