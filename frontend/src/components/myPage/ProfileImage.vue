<template>
  <div class="w-[180px] h-full bg-gray-200 rounded-lg overflow-hidden border border-gray-100 shadow-sm flex-shrink-0">
    <img
      :src="imageUrl"
      alt="profile"
      class="w-full h-full object-cover"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { API_BASE } from '../../lib/api';

const props = defineProps<{
  user: any;
}>();

const imageUrl = computed(() => {
  const defaultImg = "default_profile.jpg";
  const imgName = props.user?.imgName || defaultImg;
  const imgPath = props.user?.imgLogiPath || "";
  // v= 파라미터는 캐시 방지용으로 유지합니다.
  return `${API_BASE}/${imgPath}${imgName}?v=${imgName}`;
});
</script>