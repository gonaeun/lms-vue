<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <div class="w-full max-w-lg bg-white rounded-xl shadow-xl p-6">
      <h2 class="text-xl font-bold">비밀번호 변경</h2>
      <p class="mt-2 text-sm text-gray-500">
        안전한 계정 사용을 위해 주기적으로 비밀번호를 변경해주세요.
      </p>

      <form
        class="mt-6 space-y-4"
        @submit.prevent="handleChangePassword"
      >
        <div>
          <label class="block text-xs font-bold text-gray-500 mb-1">현재 비밀번호</label>
          <input
            v-model="oldPw"
            type="password"
            autocomplete="off"
            placeholder="현재 비밀번호 입력"
            class="w-full px-3 py-2 border border-gray-300 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-500 mb-1">새 비밀번호</label>
          <input
            v-model="newPw"
            type="password"
            autocomplete="new-password"
            placeholder="새 비밀번호 입력"
            class="w-full px-3 py-2 border border-gray-300 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-500 mb-1">새 비밀번호 확인</label>
          <input
            v-model="confirmPw"
            type="password"
            autocomplete="new-password"
            placeholder="새 비밀번호 다시 입력"
            class="w-full px-3 py-2 border border-gray-300 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm font-medium"
            @click="emit('close')"
          >
            취소
          </button>

          <button
            type="submit"
            class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="loading"
          >
            {{ loading ? "변경 중..." : "변경하기" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { studentApi } from "../../stores/myPage/stuApi";

type UserType = "S" | "I";

const props = defineProps<{
  userType: UserType; // 학생=S, 강사=I
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "success"): void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
  (e: "confirm", payload: { title: string; content: string; onConfirm: () => void | Promise<void> }): void;
}>();

const oldPw = ref("");
const newPw = ref("");
const confirmPw = ref("");
const loading = ref(false);

const handleChangePassword = async () => {
  
  if (!oldPw.value || !newPw.value || !confirmPw.value) {
    emit("notify", { title: "입력 오류", content: "비밀번호를 모두 입력하세요." });
    return;
  }

  if (newPw.value !== confirmPw.value) {
    emit("notify", { title: "입력 오류", content: "새 비밀번호가 일치하지 않습니다." });
    return;
  }

  emit("confirm", {
    title: "변경 확인",
    content: "비밀번호를 변경하시겠습니까?",
    onConfirm: async () => {
      try {
        loading.value = true;

        const res = await studentApi.changePassword({
          oldPassword: oldPw.value,
          newPassword: newPw.value,
          userType: props.userType,
        });

        if (res?.result === "SUCCESS") {
          emit("notify", {
            title: "완료",
            content: "비밀번호가 변경되었습니다.",
            afterClose: () => {
              emit("success");
              emit("close");
            },
          });
          return;
        }

        if (res?.result === "WRONG_OLD_PASSWORD") {
          emit("notify", { title: "실패", content: "현재 비밀번호가 올바르지 않습니다." });
          return;
        }

        if (res?.result === "SAME_PASSWORD") {
          emit("notify", { title: "실패", content: "기존 비밀번호와 동일합니다." });
          return;
        }

        emit("notify", { title: "실패", content: "비밀번호 변경 실패" });
      } catch (e) {
        console.error(e);
        emit("notify", { title: "통신 에러", content: "서버 통신 오류" });
      } finally {
        loading.value = false;
      }
    },
  });
};
</script>
