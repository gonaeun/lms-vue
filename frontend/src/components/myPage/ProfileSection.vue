<template>
  <div class="flex flex-col md:flex-row gap-8 md:items-stretch items-start mb-10 md:h-[250px]">
    <ProfileImage :user="user" />

    <div class="flex-1 w-full h-full flex flex-col gap-4">
      <ProfileInfo :user="user" :show-resume="isStudent" class="flex-1 h-full" />
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ProfileImage from './ProfileImage.vue';
import ProfileInfo from './ProfileInfo.vue';

const props = defineProps<{
  user: any;
}>();

const isStudent = computed(() => props.user?.userType === 'S');
</script>