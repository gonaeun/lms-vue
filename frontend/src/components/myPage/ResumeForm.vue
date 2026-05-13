<template>
  <div class="space-y-4">
    <div v-if="user.resumeName" class="p-4 bg-blue-50 rounded-lg border border-blue-100">
      <p class="text-sm text-blue-800">
        <span class="font-bold">현재 등록된 이력서:</span><br />
        <span class="break-all">{{ prettyResumeName }}</span>
      </p>
    </div>

    <div class="flex items-center gap-4 py-4 border-2 border-dashed border-gray-200 rounded-xl justify-center bg-gray-50/50">
      <label 
        for="ResumeUpload" 
        class="cursor-pointer bg-white px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
      >
        파일 선택
      </label>
      <span v-if="file" class="text-sm text-blue-600 font-semibold truncate max-w-[200px]">
        {{ file.name }}
      </span>
      <span v-else class="text-sm text-gray-400">선택된 파일 없음 (.pdf, .doc, .docx)</span>
      
      <input
        id="ResumeUpload"
        type="file"
        class="hidden"
        accept=".pdf,.doc,.docx"
        @change="handleFileChange"
      />
    </div>

    <div class="flex justify-end gap-2 pt-2">
      <button 
        @click="$emit('close')" 
        class="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
      >
        취소
      </button>
      <button 
        @click="handleUpload"
        :disabled="uploading || !file"
        class="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-md shadow-md hover:bg-blue-700 disabled:bg-gray-400 transition"
      >
        {{ uploading ? "업로드 중..." : "이력서 저장" }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { studentApi } from '../../stores/myPage/stuApi';

const props = defineProps(['user']);
const emit = defineEmits<{
  (e: "close"): void;
  (e:"refresh"):void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
  (e: "confirm", payload: { title: string; content: string; onConfirm: () => void | Promise<void> }): void;
}>();

const file = ref<File | null>(null);
const uploading = ref(false);

const handleFileChange = (e: any) => {
  file.value = e.target.files[0];
};

const prettyResumeName = computed(()=>{
  const v = props.user?.resumeName;
  if(!v) return "";

  const first = v.indexOf("_");
  if(first < 0) return v;
  const second = v.indexOf("_",first+1);
  if(second < 0) return v;

  return v.substring(second + 1);
});

const handleUpload = async () => {

  const selected = file.value;

  if (!selected) {
    emit("notify", {
      title: "경고",
       content:"이력서를 선택하세요.",
       afterClose: () => {
        emit("close");
       },
      });
    return;
  }

  emit("confirm", {
    title: "저장 확인",
    content: "저장하시겠습니까?",
    onConfirm: async () => {
      try {
        uploading.value = true;
        const res = await studentApi.uploadResume(selected);

        if (res.result === "SUCCESS") {
        emit("notify", {
                    title: "완료",
                    content: "저장되었습니다.",
                    afterClose: () => {
                      emit("refresh");
                      emit("close");
                    },
                  });
                  return;
        } else {
          emit("notify", { title: "실패", content: "저장 실패" });
        }
      } catch (e) {
        console.error(e);
        emit("notify", { title: "통신 에러", content: "서버 통신 오류가 발생했습니다." });
      } finally {
        uploading.value = false;
      }
    },
  });
};
</script>