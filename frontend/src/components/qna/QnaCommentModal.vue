<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-4"
  >
    <div
      class="bg-white w-full max-w-2xl max-h-[85vh] rounded-[28px] flex flex-col overflow-hidden shadow-2xl"
    >
      <div
        class="px-8 py-6 border-b flex justify-between items-center bg-white"
      >
        <h3 class="text-2xl font-extrabold text-gray-900">
          댓글
          <span class="text-blue-600 ml-1">{{ commentList.length }}</span>
        </h3>
        <button
          @click="$emit('close')"
          class="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div
        class="flex-1 px-8 py-4 overflow-y-auto space-y-6 bg-gray-50/30"
      >
        <div
          v-if="commentList.length === 0"
          class="py-20 text-center text-gray-400"
        >
          <p class="text-lg">아직 등록된 댓글이 없습니다.</p>
        </div>

        <div
          v-for="cmt in commentList"
          :key="cmt.commentId"
          class="group relative bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
        >
          <div class="flex justify-between items-start mb-3">
            <div class="flex items-center gap-2">
              <strong class="font-bold text-gray-800 text-base">
                {{ cmt.writerName }}
              </strong>
              <span
                v-if="cmt.isTeacher === 'Y'"
                class="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full border border-blue-100"
              >
                강사
              </span>
            </div>

            <div class="flex items-center gap-3">
              <span class="text-gray-400 text-xs">
                {{ formatDate(cmt.createdAt) }}
              </span>

              <div
                v-if="cmt.loginID === loginId || rolePath === 'admin'"
                class="flex gap-2 transition-opacity"
              >
                <button
                  @click="startEdit(cmt)"
                  class="text-blue-400 hover:text-blue-600 text-xs font-semibold"
                >
                  수정
                </button>
                <button
                  @click="handleDelete(cmt.commentId)"
                  class="text-red-400 hover:text-red-600 text-xs font-semibold"
                >
                  삭제
                </button>
              </div>
            </div>
          </div>

          <!-- 수정 모드 -->
          <div v-if="editingId === cmt.commentId">
            <textarea
              v-model="editText"
              class="w-full p-3 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 outline-none resize-none h-20"
            ></textarea>
            <div class="flex justify-end gap-2 mt-2">
              <button
                @click="cancelEdit"
                class="px-3 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                취소
              </button>
              <button
                @click="handleUpdate(cmt.commentId)"
                class="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg font-bold"
              >
                수정완료
              </button>
            </div>
          </div>

          <!-- 일반 표시 모드 -->
          <p
            v-else
            class="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm"
          >
            {{ cmt.content }}
          </p>
        </div>
      </div>

      <!-- 댓글 입력 영역 -->
      <div class="p-6 border-t bg-white">
        <div class="flex flex-col gap-3">
          <textarea
            v-model="commentText"
            placeholder="답변이나 댓글을 남겨주세요..."
            class="w-full h-24 p-4 border border-gray-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          ></textarea>
          <div class="flex justify-end">
            <button
              type="button"
              @click="handleSave"
              :disabled="!commentText.trim()"
              class="bg-blue-600 text-white px-10 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30"
            >
              등록하기
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { qnaApi } from "./api/qnaApi.js";

const props = defineProps({
  isOpen: Boolean,
  postId: [String, Number],
  rolePath: String, // 'admin', 'teacher', 'student'
  loginId: String,
});

const emit = defineEmits(["close", "refresh-comments"]);

const commentList = ref([]);
const commentText = ref("");
const editingId = ref(null);
const editText = ref("");

// 댓글 목록 로드
const fetchComments = async () => {

  if (!props.rolePath || !props.postId) return;

  // 1. qnaApi.js의 정의에 맞춰 postId만 전달
  // const res = await qnaApi.comments.list(props.postId); 
  const res = await qnaApi.comments.list(props.rolePath, props.postId);

  
  if (res.result === "SUCCESS") {
    // 2. 백엔드가 보낸 { result: "SUCCESS", data: [...] } 구조에서 data만 쏙 뽑기
    commentList.value = res.data || []; 
  } else {
    commentList.value = [];
  }
};

// 날짜 포맷
const formatDate = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(dateValue);
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(
    2,
    "0"
  )} ${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
};

// 등록 처리
const handleSave = async () => {
  if (!commentText.value.trim())
    return alert("내용을 입력해주세요.");

  try {
    const res = await qnaApi.comments.save(
      props.rolePath,
      props.postId,
      commentText.value
    );
    if (res.result === "SUCCESS") {
      commentText.value = "";
      await fetchComments();
      emit("refresh-comments");
    } else {
      alert(res.message || "등록 실패");
    }
  } catch (err) {
    alert("댓글 등록에 실패했습니다.");
  }
};

// 삭제 처리
const handleDelete = async (commentId) => {
  if (!confirm("댓글을 삭제하시겠습니까?")) return;

  try {
    const res = await qnaApi.comments.delete(
      props.rolePath,
      commentId
    );
    if (res.result === "SUCCESS") {
      await fetchComments();
      emit("refresh-comments");
    } else {
      alert("삭제에 실패했습니다: " + (res.message || "알 수 없는 오류"));
    }
  } catch (err) {
    console.error("삭제 요청 중 에러:", err);
    alert("삭제 처리 중 오류가 발생했습니다.");
  }
};

// 수정 로직
const startEdit = (cmt) => {
  editingId.value = cmt.commentId;
  editText.value = cmt.content;
};

const cancelEdit = () => {
  editingId.value = null;
  editText.value = "";
};

const handleUpdate = async (commentId) => {
  if (!editText.value.trim()) return;

  try {
    const res = await qnaApi.comments.update(
      props.rolePath,
      commentId,
      editText.value
    );
    if (res.result === "SUCCESS") {
      editingId.value = null;
      await fetchComments();
    }
  } catch (err) {
    alert("수정 실패");
  }
};

// 모달 열리거나 postId 변경 시 자동 로드
watch(
  () => [props.isOpen, props.postId],
  ([newOpen, newPostId]) => {
    if (newOpen && newPostId) fetchComments();
  },
  { immediate: true }
);
</script>