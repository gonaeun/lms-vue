<template>
  <div class="max-w-5xl mx-auto p-8" v-if="detail">
    <div class="bg-white rounded-2xl mb-8">
      <h1 class="text-2xl font-bold text-gray-800 border-b-2 border-gray-800 pb-4">
        {{ rolePath === 'admin' ? '관리자' : '강사' }} 문의 상세 보기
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
          <span>답변 요청 : 
            <b class="text-blue-600">
              {{ 
                !detail.requestTargetName || detail.requestTargetName === '관리자' 
                  ? '관리자' 
                  : `${detail.requestTargetName} 강사` 
              }}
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
          <p class="text-xs text-gray-400">{{ detail.fileSize }} bytes</p>
        </div>
      </div>
      <button @click="handleDownload" class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 transition">
        다운로드
      </button>
    </div>

    <div class="flex justify-center gap-4 mt-12 border-t pt-8">
      <button @click="router.push(`/${rolePath}/qna`)" class="px-8 py-3 border rounded-full hover:bg-gray-100 transition font-medium">
        목록으로
      </button>
      <button @click="isModalOpen = true" class="px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition shadow-lg font-bold">
        댓글/답변 관리 ({{ commentCount }})
      </button>
      <button @click="router.push(`/${rolePath}/qna/edit/${detail.postId}`)" class="px-8 py-3 bg-white border border-blue-600 text-blue-600 rounded-full hover:bg-blue-50 transition font-medium">
        수정
      </button>
      <button @click="handleDelete" class="px-8 py-3 bg-red-50 text-red-600 rounded-full border border-red-200 hover:bg-red-100 transition font-medium">
        삭제
      </button>
    </div>

    <QnaCommentModal 
      v-if="isModalOpen"
      :is-open="isModalOpen" 
      :post-id="detail.postId"
      :role-path="rolePath" 
      :login-id="sessionLoginId"
      :user-type="sessionUserType"
      @close="isModalOpen = false"
      @refresh-comments="fetchCommentsCount"
    />
  </div>
  
  <div v-else class="flex justify-center items-center h-64 text-gray-400">
      데이터를 불러오는 중입니다...
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import QnaCommentModal from '../../components/qna/QnaCommentModal.vue';
import { qnaApi, IMAGE_BASE_URL } from '../../components/qna/api/qnaApi.js';

const route = useRoute();
const router = useRouter();

// [고도화 핵심] 현재 URL에서 admin인지 inst인지 자동으로 알아내기
// 예: /admin/qna/detail/1 이면 'admin' 반환
const rolePath = computed(() => {
  const pathPart = route.path.split('/')[1];
  return (pathPart === 'admin' || pathPart === 'inst') ? pathPart : 'admin';
});

const detail = ref(null);
const commentCount = ref(0);
const isModalOpen = ref(false);
const imagePreviewUrl = ref(null);

const authUser = JSON.parse(sessionStorage.getItem('authUser') || '{}');
const sessionLoginId = ref(authUser.loginId || '');
const sessionUserType = ref(authUser.userType || '');


const isImage = (fileName) => /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);

/**
 * 2. 전체 데이터 조회
 */
const fetchDetailData = async () => {
  try {
    const postId = route.params.postId;
    
    // [고도화] 모든 API 호출 시 첫 번째 인자로 rolePath.value 전달
    const data = await qnaApi.fetchDetail(rolePath.value, postId);
    detail.value = data;

    if (data.filSavName && isImage(data.filOriName)) {
        const folderPath = data.logicalPath || '/qna01/';
        imagePreviewUrl.value = `${IMAGE_BASE_URL}${folderPath}${data.filSavName}`;
    }
    
    await fetchCommentsCount();
  } catch (err) {
    console.error("로드 실패:", err);
    alert("게시글을 불러올 수 없습니다.");
    router.push(`/${rolePath.value}/qna`);
  }
};

/**
 * 3. 댓글 개수 및 상세 정보 동기화
 */
const fetchCommentsCount = async () => {
  if (!route.params.postId) return;
  try {
    // [고도화] 댓글 목록 조회 시 rolePath 전달
    const res = await qnaApi.comments.list(rolePath.value, route.params.postId);
    const list = res.list || res.data || [];
    commentCount.value = list.length;
    
    // 댓글 작성 후 상태(답변완료 등) 변경을 위해 상세 데이터 재조회
    const updatedDetail = await qnaApi.fetchDetail(rolePath.value, route.params.postId);
    detail.value = updatedDetail;
  } catch (err) {
    console.error("댓글 수 갱신 에러:", err);
  }
};

const handleDownload = async () => {
  try {
    // [고도화] 다운로드 시 rolePath 전달
    const blob = await qnaApi.downloadFile(rolePath.value, detail.value.postId);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', detail.value.filOriName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    alert("파일 다운로드 실패");
  }
};

const handleDelete = async () => {
  if(!confirm("정말 삭제하시겠습니까?")) return;
  try {
    // [고도화] 삭제 시 rolePath 전달
    await qnaApi.deletePost(rolePath.value, detail.value.postId);
    alert("삭제되었습니다.");
    router.push(`/${rolePath.value}/qna`);
  } catch (err) {
    alert("삭제에 실패했습니다.");
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
};

onMounted(fetchDetailData);

onUnmounted(() => {
    if (imagePreviewUrl.value) URL.revokeObjectURL(imagePreviewUrl.value);
});
</script>