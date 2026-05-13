<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { buildMenuLinks } from '../../lib/menu';

const route = useRoute();
const router = useRouter();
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
      { label: '강의실 관리', to: '/admin/classrooms' },
      { label: '강의 관리', to: '/admin/courseManagement' },
      { label: '학생 목록', to: '/admin/stu' },
      { label: '강사 목록', to: '/admin/inst' },
      { label: 'Q&A 관리자 모드', to: '/admin/qna' },
    ],
  },
  {
    title: '강사 메뉴',
    children: [
      { label: '내 수업', to: '/inst/course-list' },
      { label: '과제 관리', to: '/inst/assignments' },
      { label: '과제 제출', to: '/inst/submissions' },
      { label: '성적 관리', to: '/inst/submissions' },
      { label: '시험 관리', to: '/inst/exams' },
      { label: '학습자료', to: '/inst/materials' },
      { label: '출결 관리', to: '/inst/attendance' },
      { label: '과정 계획', to: '/inst/course-plan' },
      { label: '강의 목록', to: '/inst/course-list' },
      { label: '마이페이지', to: '/inst/my-page' },
    ],
  },
  {
    title: '학생 메뉴',
    children: [
      { label: '강의 목록', to: '/stu/courses' },
      { label: '과제 제출', to: '/stu/assignments' },
      { label: '과제 결과', to: '/stu/assignments-result' },
      { label: '성적 확인', to: '/stu/my-page' },
      { label: '시험', to: '/stu/exams' },
      { label: '학습자료', to: '/stu/materials' },
      { label: '마이페이지', to: '/stu/my-page' },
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

const routeTitleMap = new Map([
  ['/admin/qna/write', 'Q&A 작성'],
  ['/admin/qna/edit/:postId', 'Q&A 수정'],
  ['/admin/qna/:postId', 'Q&A 상세'],
  ['/admin/test-exam', '시험 관리'],
  ['/admin/exam/schedule', '시험 일정'],
  ['/stu/my-courses', '내 강의'],
  ['/stu/qna', 'Q&A'],
  ['/stu/notices', '공지사항'],
  ['/inst/qna', 'Q&A'],
  ['/inst/notices', '공지사항'],
  ['/survey/survey', '설문'],
]);

const resolveMenuTitle = () => {
  const path = route.path;

  for (const group of menuGroups.value) {
    for (const child of group.children) {
      if (!child.to || child.to === '#') continue;
      if (path === child.to || path.startsWith(`${child.to}/`)) {
        return { title: child.label, group: group.title };
      }
    }
  }

  const matchedPath = route.matched[route.matched.length - 1]?.path || path;
  if (routeTitleMap.has(matchedPath)) {
    return { title: routeTitleMap.get(matchedPath) || '페이지', group: '' };
  }

  return { title: '페이지', group: '' };
};

const menuInfo = computed(() => resolveMenuTitle());
const pageTitle = computed(() => menuInfo.value.title);
const pageGroup = computed(() => menuInfo.value.group);
const breadcrumbLabel = computed(() => pageGroup.value || pageTitle.value);
const homePath = computed(() => {
  const userType = auth.user?.userType;
  if (userType === 'A') return '/admin/dashboard';
  if (userType === 'I') return '/inst/my-page';
  if (userType === 'S') return '/stu/my-page';
  return auth.homePath;
});

const onRefresh = () => {
  router.go(0);
};
</script>

<template>
  <header class="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
    <div>
      <div class="mb-1 flex items-center gap-2 text-xs text-slate-500">
        <RouterLink :to="homePath" class="flex items-center gap-1 hover:text-slate-700">
          <svg
            class="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 9l9-7 9 7" />
            <path d="M9 22V12h6v10" />
            <path d="M9 22H5a2 2 0 0 1-2-2v-7" />
            <path d="M15 22h4a2 2 0 0 0 2-2v-7" />
          </svg>
          <span>홈</span>
        </RouterLink>
        <span class="text-slate-300">/</span>
        <span class="ty-desc text-slate-500">{{ breadcrumbLabel }}</span>
      </div>
      <h1 class="ty-title text-slate-900">{{ pageTitle }}</h1>
    </div>
    <button
      type="button"
      class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-800"
      title="새로고침"
      @click="onRefresh"
    >
      <svg
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <path d="M21 3v6h-6" />
      </svg>
      <span>새로고침</span>
    </button>
  </header>
</template>
