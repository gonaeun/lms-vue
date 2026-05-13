<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { buildMenuLinks } from '../../lib/menu';
import Modal from './Modal.vue';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

auth.restore();

const isHiddenMenu = (to) => to === '/inst/exam-register';

const fallbackMenu = [
  {
    title: '관리자 메뉴',
    children: [
      { label: '대시보드', to: '/admin/dashboard' },
      { label: '공지사항', to: '/admin/notices' },
      { label: '과정 관리', to: '/admin/courseManagement' },
    ],
  },
  {
    title: '강사 메뉴',
    children: [
      { label: '내 수업', to: '/inst/course-list' },
      { label: '과제 관리', to: '/inst/assignments' },
      { label: '성적 관리', to: '/inst/submissions' },
    ],
  },
  {
    title: '학생 메뉴',
    children: [
      { label: '강의 목록', to: '/stu/courses' },
      { label: '과제 제출', to: '/stu/assignments' },
      { label: '성적 확인', to: '/stu/my-page' },
    ],
  },
];

const menuGroups = computed(() => {
  if (auth.menuList.length) {
    const menuFromAuth = auth.menuList
      .map((group) => ({
      title: group.mnu_nm || '메뉴',
      children: buildMenuLinks(group).filter((child) => !isHiddenMenu(child.to)),
      }))
      .filter((group) => group.children.length > 0);

    if (menuFromAuth.length) return menuFromAuth;
  }

  return fallbackMenu;
});

const resolveOpenIndex = () => {
  const path = route.path;

  for (let i = 0; i < menuGroups.value.length; i += 1) {
    const group = menuGroups.value[i];
    for (const child of group.children) {
      if (!child.to || child.to === '#') continue;
      if (path === child.to || path.startsWith(`${child.to}/`)) {
        return i;
      }
    }
  }

  return 0;
};

const openIndex = ref(resolveOpenIndex());
const logoutModalOpen = ref(false);

const toggleMenu = (index) => {
  openIndex.value = openIndex.value === index ? null : index;
};

watch(
  () => route.path,
  () => {
    openIndex.value = resolveOpenIndex();
  },
  { immediate: true },
);

const onLogout = async () => {
  await auth.logout();
  logoutModalOpen.value = true;
};

const closeLogoutModal = () => {
  logoutModalOpen.value = false;
  router.push('/login');
};
</script>

<template>
  <aside class="flex h-screen w-80 shrink-0 flex-col border-r border-slate-200 bg-white">
    <div class="flex h-24 items-center justify-center border-b border-slate-100 overflow-hidden">
      <img class="w-full h-full object-contain p-2" src="../../assets/images/login/logo_img.png" alt="logo">
    </div>

    <div class="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 px-4 py-5 text-white">
      <div class="flex items-center gap-3">
        <div class="h-12 w-12 rounded-full bg-white/20" />
        <div class="min-w-0">
          <div class="ty-body truncate text-white">
            {{ auth.user?.userNm || '홍길동' }}({{ auth.user?.loginId || 'admin01' }})
          </div>
          <button
            type="button"
            class="mt-2 rounded border border-white/40 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white transition hover:bg-white hover:text-blue-700"
            @click="onLogout"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-3 py-4">
      <div class="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Navigation
      </div>
      <ul class="space-y-2">
        <li
          v-for="(group, index) in menuGroups"
          :key="`${group.title}-${index}`"
          class="list-none"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            :aria-expanded="openIndex === index"
            @click="toggleMenu(index)"
          >
            <span class="truncate">{{ group.title }}</span>
            <span
              class="ml-2 text-xs text-slate-400 transition"
              :class="{ 'rotate-90': openIndex === index }"
            >
              ▶
            </span>
          </button>

          <ul v-show="openIndex === index" class="mt-1 space-y-1 pl-4">
            <li v-for="child in group.children" :key="child.label" class="list-none">
              <RouterLink
                :to="child.to"
                class="flex w-full items-center rounded-md px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                active-class="bg-blue-50 text-blue-700 font-semibold"
              >
                <span class="ty-body">{{ child.label }}</span>
              </RouterLink>
            </li>
          </ul>
        </li>
      </ul>
    </nav>
  </aside>

  <Modal :open="logoutModalOpen" title="로그아웃 완료" @close="closeLogoutModal">
    로그아웃되었습니다. 로그인 화면으로 이동합니다.
    <template #footer>
      <button
        type="button"
        class="ty-body rounded bg-blue-600 px-4 py-2 text-white"
        @click="closeLogoutModal"
      >
        확인
      </button>
    </template>
  </Modal>
</template>
