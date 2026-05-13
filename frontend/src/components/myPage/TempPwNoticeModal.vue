<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div class="w-full max-w-[560px] bg-white rounded-[20px] shadow-[0_10px_30px_rgba(0,0,0,0.12)] overflow-hidden">
        <div class="px-6 py-4 bg-slate-50 text-slate-900 font-semibold flex items-center gap-2">
          <span aria-hidden="true">🔒</span>
          <span>보안 안내</span>
        </div>

        <div class="px-6 py-5 text-slate-700 space-y-2">
          <p class="text-base font-semibold">임시 비밀번호로 로그인하셨습니다</p>
          <p class="text-sm leading-6">
            계정 보안을 위해 <b>비밀번호 변경이 필요</b>합니다.<br />
            변경 후 모든 마이페이지 기능을 정상적으로 이용하실 수 있습니다.
          </p>
        </div>

        <div class="px-6 pb-6 flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            @click="$emit('change-now')"
          >
            지금 변경하기
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 text-sm font-semibold hover:bg-gray-300"
            @click="$emit('later')"
          >
            나중에 하기
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'change-now'): void;
  (e: 'later'): void;
}>();
</script>
