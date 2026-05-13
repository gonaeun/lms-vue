<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const title = computed(() => {
  const queryTitle = route.query.title;
  if (typeof queryTitle === 'string' && queryTitle.trim()) return queryTitle;
  return route.path;
});
</script>

<template>
  <section class="space-y-3">
    <h1 class="ty-title">{{ title }}</h1>
    <p class="ty-desc">연결된 메뉴의 빈 페이지입니다.</p>
    <p class="ty-body">추후 실제 화면을 이 경로로 연결할 예정입니다.</p>
  </section>
</template>
