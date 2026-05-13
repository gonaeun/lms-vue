<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <div class="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold">프로필사진 업로드</h2>
        <button @click="emit('close')" class="text-gray-400 hover:text-gray-600">✕</button>
      </div>

      <div class="flex justify-center mb-4">
        <img
          :src="preview"
          alt="preview"
          class="w-40 h-40 rounded-full object-cover border border-gray-200 shadow"
        />
      </div>

      <div class="flex flex-col items-center gap-2 mb-6">
        <label
          for="fileUpload"
          class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer"
        >
          파일 선택
        </label>

        <p v-if="fileName" class="text-xs text-gray-500">{{ fileName }}</p>

        <input
          id="fileUpload"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleFileChange"
        />
      </div>

      <div class="flex justify-center gap-2">
        <button
          type="button"
          class="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm font-medium"
          @click="emit('close')"
        >
          취소
        </button>

        <button
          type="button"
          class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="uploading"
          @click="handleUpload"
        >
          {{ uploading ? "업로드 중..." : "업로드" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { studentApi } from "../../stores/myPage/stuApi";
import { API_BASE } from "../../lib/api";

const props = defineProps<{
  user: any; // 최소: imgLogiPath, imgName 사용
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "success", payload: { imgLogiPath?: string; imgName?: string } & Record<string, any>): void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
  (e: "confirm", payload: { title: string; content: string; onConfirm: () => void | Promise<void> }): void;
}>();

const file = ref<File | null>(null);
const fileName = ref<string>("");
const uploading = ref(false);

// preview URL 관리 (objectURL)
const objectUrl = ref<string | null>(null);
const revokeObjectUrl = () => {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value);
    objectUrl.value = null;
  }
};

const basePreview = computed(() => {
  const base = props.user?.imgLogiPath ?? "";
  const name = props.user?.imgName ?? "default_img.jpg";
  // imgLogiPath가 "/profile/" 같이 끝에 /가 보장되지 않으면 붙여줌
  const sep = base && !base.endsWith("/") ? "/" : "";
  return `${API_BASE}${base}${sep}${name}`;
});

const preview = ref<string>(basePreview.value);

watch(
  () => props.user,
  () => {
    // 유저 정보 갱신되면 기본 preview 갱신
    if (!file.value) preview.value = basePreview.value;
  },
  { deep: true }
);

onBeforeUnmount(() => {
  revokeObjectUrl();
});


const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const selected = target.files?.[0];
  if (!selected) return;

  // 2MB 제한
  const maxBytes = 2 * 1024 * 1024;
  if (selected.size > maxBytes) {
    emit("notify", {
      title: "업로드 불가",
      content: "최대 2MB 이하의 파일만 업로드 가능합니다.",
      afterClose: () => {
        target.value = "";
      },
    });
    return;
  }

  file.value = selected;
  fileName.value = selected.name;

  // 미리보기 objectURL로
  revokeObjectUrl();
  objectUrl.value = URL.createObjectURL(selected);
  preview.value = objectUrl.value;
};

const doUpload = async () => {
  if (!file.value) {
    emit("notify", { title: "선택 필요", content: "사진을 선택하세요." });
    return;
  }

  try {
    uploading.value = true;
    const res = await studentApi.uploadProfileImage(file.value);

    if (res?.result === "SUCCESS") {
      emit("notify", {
        title: "완료",
        content: "프로필 사진이 변경되었습니다.",
        afterClose: () => {
          emit("success", res);
          emit("close");
        },
      });
      return;
    }

    emit("notify", { title: "실패", content: "업로드 실패" });
  } catch (error) {
    console.error("프로필 사진 업로드 실패:", error);
    emit("notify", { title: "통신 에러", content: "서버 통신 중 오류가 발생했습니다." });
  } finally {
    uploading.value = false;
  }
};

const handleUpload = async () => {
    emit("confirm", {
    title: "업로드 확인",
    content: "프로필 사진을 변경하시겠습니까?",
    onConfirm: doUpload,
  });
};
</script>
