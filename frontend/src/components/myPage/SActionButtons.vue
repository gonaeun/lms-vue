<template>
  <div class="flex justify-end gap-3 mt-6">
    <button 
      type="button"
      class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-[13px] rounded-lg transition-colors shadow-sm"
      @click="$emit('edit-profile')"
    >
      정보수정
    </button>

    <button 
      type="button"
      class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-[13px] rounded-lg transition-colors shadow-sm"
      @click="$emit('upload-resume')"
    >
      이력서 등록
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * 부모 컴포넌트로 전달할 이벤트 정의
 * edit-profile: 정보 수정 모달 열기
 * upload-resume: 이력서 업로드 모달 열기
 */
defineEmits<{
  (e: 'edit-profile'): void;
  (e: 'upload-resume'): void;
}>();
</script>

<style scoped>

</style>