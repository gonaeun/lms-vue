<template>
  <div class="max-w-5xl mx-auto p-8" v-if="detail">
    <div class="bg-white rounded-2xl mb-8">
      <h1 class="text-2xl font-bold text-gray-800 border-b-2 border-gray-800 pb-4 flex justify-between items-center">
        <span>{{ userType === 'A' ? '관리자' : '강사' }} Q&A 상세내용</span>
        <span :class="(detail.answerStatus === 'Y' || detail.answerStatus === '1') ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'" 
              class="text-sm px-3 py-1 rounded-full font-bold">
          {{ (detail.answerStatus === 'Y' || detail.answerStatus === '1') ? '✅ 답변완료' : '⏳ 답변대기' }}
        </span>
      </h1>
    </div>

    <div class="border-b border-gray-200 pb-6 mb-8 flex justify-between items-start">
      <div>
        <span class="inline-block px-3 py-1 bg-green-50 text-green-600 font-bold rounded-md text-xs mb-2">
          {{ detail.categoryName }}
        </span>
        <h1 class="text-3xl font-extrabold text-gray-900">{{ detail.title }}</h1>
        <div class="mt-4 flex items-center gap-4 text-sm text-gray-500">
          <span>작성자: <b class="text-gray-700">{{ detail.writerName }}</b></span>
          <span class="text-gray-300">|</span>
          <span>작성일: {{ formatDate(detail.createdAt) }}</span>
          <span class="text-gray-300">|</span>
          <span>답변 요청 : 
            <b class="text-green-600">
              {{ !detail.requestTargetName || detail.requestTargetName === '관리자' ? '관리자' : `${detail.requestTargetName} 강사` }}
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
          <p class="text-xs text-gray-400">{{ detail.fileSize || 0 }} bytes</p>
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

      <button @click="isModalOpen = true" class="px-8 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition shadow-lg font-bold">
        답변하기 / 댓글 관리 ({{ commentCount }})
      </button>

      <template v-if="isMyPost">
        <button @click="goEdit" class="px-8 py-3 bg-white border border-green-600 text-green-600 rounded-full hover:bg-green-50 transition font-medium">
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
      @close="isModalOpen = false"
      @update-count="refreshDetail"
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
const postId = route.params.postId;

/** ✅ authUser 파싱 유틸 */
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

const authUser = getAuthUser();
const userType = authUser?.userType || 'I';
const loginId = authUser?.loginId || '';
const rolePath = (userType === 'A') ? 'admin' : 'inst';

const detail = ref(null);
const isModalOpen = ref(false);
const commentCount = ref(0);
const imagePreviewUrl = ref(null);

/** ✅ 본인 게시글 여부 확인 로직 */
const isMyPost = computed(() => {
  // detail이 로드되었고, 세션의 loginId와 게시글의 loginID가 일치할 때만 true
  return detail.value && String(loginId) === String(detail.value.loginID);
});

const fetchData = async () => {
  try {
    const res = await qnaApi.fetchDetail(rolePath, postId);
    detail.value = res;
    
    // 댓글 목록 가져오기
    const commentRes = await qnaApi.comments.list(rolePath, postId);
    commentCount.value = (commentRes.list || commentRes.data || []).length;

    // 이미지 파일일 경우 프리뷰 생성
    if (res.filOriName && /\.(jpg|jpeg|png|gif|webp)$/i.test(res.filOriName)) {
      const blob = await qnaApi.downloadFile(rolePath, postId);
      imagePreviewUrl.value = window.URL.createObjectURL(blob);
    }
  } catch (err) {
    console.error("데이터 로드 실패:", err);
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
    alert("다운로드 실패");
  }
};

const handleDelete = async () => {
  if (!confirm("정말 삭제하시겠습니까?")) return;
  try {
    await qnaApi.deletePost(rolePath, postId);
    alert("삭제되었습니다.");
    router.push(`/${rolePath}/qna`);
  } catch (err) {
    alert("삭제 실패");
  }
};

const goEdit = () => router.push(`/${rolePath}/qna/edit/${postId}`);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  // 관리자 페이지와 통일성을 위해 YYYY-MM-DD 형식으로 출력 (원하시면 시간까지 유지 가능)
  return date.toISOString().split('T')[0];
};

onMounted(fetchData);

onUnmounted(() => {
  if (imagePreviewUrl.value) window.URL.revokeObjectURL(imagePreviewUrl.value);
});
</script>