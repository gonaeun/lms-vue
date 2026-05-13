<template>
  <div class="space-y-10">
    <!-- 학력 -->
    <div class="space-y-3">
      <h3 class="ty-title font-bold text-slate-900">학력 사항</h3>

      <div class="bg-gray-100 p-6 rounded-[20px] shadow-inner text-[#444] leading-7 ty-body whitespace-pre-line">
        {{ eduCareer?.eduLevel || "" }}
      </div>
    </div>

    <!-- 경력 -->
    <div class="space-y-3">
      <h3 class="ty-title font-bold text-slate-900">경력 사항</h3>

      <div class="bg-gray-100 p-6 rounded-[20px] shadow-inner text-[#444] leading-7 ty-body whitespace-pre-line">
        {{ eduCareer?.career || "" }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type EduCareer = {
  eduLevel?: string;
  career?: string;
};

defineProps<{
  eduCareer: EduCareer;
}>();
</script>
