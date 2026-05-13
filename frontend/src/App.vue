<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Sidebar from './components/common/Sidebar.vue';
import PageHeader from './components/common/PageHeader.vue';
import Modal from './components/common/Modal.vue';

const route = useRoute();
const router = useRouter();
const isAuthLayout = computed(() => route.meta.layout === 'auth');
const accessDeniedOpen = ref(false);

const clearDeniedQuery = () => {
  const { denied, ...rest } = route.query;
  router.replace({ path: route.path, query: rest });
};

watch(
  () => route.query.denied,
  (denied) => {
    if (denied === '1') {
      accessDeniedOpen.value = true;
      clearDeniedQuery();
    }
  },
  { immediate: true },
);
</script>

<template>
  <div v-if="isAuthLayout" class="min-h-screen">
    <RouterView />
  </div>
  <div v-else class="flex h-screen overflow-hidden bg-slate-100">
    <Sidebar />
    <main class="min-h-0 flex-1 overflow-y-auto p-10">
      <section
        class="mx-auto max-w-5xl min-w-[720px] rounded-2xl bg-white p-10 shadow-sm overflow-x-auto"
      >
        <PageHeader v-if="!route.meta.hidePageHeader"/>
        <RouterView />
      </section>
    </main>
  </div>

  <Modal :open="accessDeniedOpen" title="접근 권한이 없습니다" @close="accessDeniedOpen = false">
    해당 페이지에 대한 권한이 없습니다.
  </Modal>
</template>
