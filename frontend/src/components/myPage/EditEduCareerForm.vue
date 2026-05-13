<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <label class="ty-body block">학력 사항</label>
      <textarea
        v-model="eduLevel"
        class="w-full min-h-[120px] rounded-lg border border-gray-200 bg-white p-3 ty-body
               focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
        @keydown="onTextareaKeydown"
      />
    </div>

    <div class="space-y-2">
      <label class="ty-body block">경력 사항</label>
      <textarea
        v-model="career"
        class="w-full min-h-[180px] rounded-lg border border-gray-200 bg-white p-3 ty-body
               focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
        @keydown="onTextareaKeydown"
      />
    </div>

    <div class="flex justify-end gap-2 pt-2">
      <button
        type="button"
        class="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
        :disabled="saving"
        @click="handleSave"
      >
        {{ saving ? "저장 중..." : "저장" }}
      </button>
      <button
        type="button"
        class="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 text-sm font-semibold hover:bg-gray-300"
        @click="emit('close')"
      >
        취소
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { instructorApi } from "../../stores/myPage/instApi";

const emit = defineEmits<{
  (e: "close"): void;
  (e:"refresh"):void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
  (e: "confirm", payload: { title: string; content: string; onConfirm: () => void | Promise<void> }): void;
}>();

const onTextareaKeydown = (e:KeyboardEvent)=> {
  if(e.key ==="Enter") {
    e.stopPropagation();
  }
};

const eduLevel = ref("");
const career = ref("");
const saving = ref(false);

const load = async () => {
  const res = await instructorApi.fetchEduCareer();
  eduLevel.value = res?.eduLevel ?? "";
  career.value = res?.career ?? "";
};

onMounted(load);

const handleSave = async () => {
  emit("confirm", {
    title: "저장 확인",
    content: "저장하시겠습니까?",
    onConfirm: async () => {
      try {
        saving.value = true;

        const res = await instructorApi.updateEduCareer({
          eduLevel: eduLevel.value,
          career: career.value,
        });

        if (res?.result === "SUCCESS") {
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
        emit("notify", { title: "통신 에러", content: "서버 통신 오류" });
      } finally {
        saving.value = false;
      }
    },
  });
};
</script>
