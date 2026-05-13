<template>
  <div class="flex justify-end gap-3">
    <!-- 기본정보 탭 -->
    <template v-if="currentTab === 'profile'">
      <button class="mp-mypage-btn" @click="$emit('edit-profile')">정보수정</button>
    </template>

    <!-- 학력/경력 탭 -->
    <template v-else-if="currentTab === 'eduCareer'">
      <button class="mp-mypage-btn" @click="$emit('edit-edu-career')">학력/경력 수정</button>
    </template>

    <!-- 강의목록 탭 -->
    <template v-else-if="currentTab === 'course'">
      <!-- 상세보기는 테이블 row 버튼/클릭으로 처리 -->
    </template>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  currentTab: 'profile' | 'eduCareer' | 'course'
}>();
defineEmits(['edit-profile', 'edit-edu-career']);
</script>
