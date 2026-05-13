<template>
  <div class="p-6 max-w-6xl mx-auto space-y-6">
    <div v-if="isLoading" class="flex justify-center py-20">
      <p class="text-gray-500">데이터를 불러오는 중입니다...</p>
    </div>

    <template v-else-if="user">
      <!-- 탭 -->
      <div class="flex border-b border-gray-200">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="currentTab = tab.id"
          :class="[
            'px-6 py-3 text-sm font-medium transition-colors relative',
            currentTab === tab.id
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          {{ tab.name }}
        </button>
      </div>

      <!-- 공통 카드 -->
      <section class="bg-white rounded-lg shadow-sm p-6">
        <!-- 1) 기본정보 -->
        <div v-if="currentTab === 'profile'" class="space-y-6">
          <ProfileSection :user="user" />

          <IActionButtons
            :current-tab="currentTab"
            @edit-profile="toggleActionForm('edit')"
            @edit-edu-career="toggleActionForm('eduCareerEdit')"
          />
        </div>

        <!-- 2) 학력/경력 -->
        <div v-else-if="currentTab === 'eduCareer'" class="space-y-6">
          <EduCareerSection :edu-career="eduCareer" />

          <div class="flex justify-end">
            <button
              class="mp-mypage-btn px-4 py-2 rounded-lg bg-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-300"
              @click="toggleActionForm('eduCareerEdit')"
            >
              학력/경력 수정
            </button>
          </div>
        </div>

        <!-- 3) 강의목록 -->
        <div v-else-if="currentTab === 'course'" class="space-y-4">
          <MyCourseTable
            :items="myCourses"
            :page="coursePage"
            :page-size="coursePageSize"
            :total="courseTotal"
            :loading="courseLoading"
            @change-page="handleChangeCoursePage"
          />
        </div>
      </section>

      <!-- 하단 섹션(학생 방식 그대로) -->
      <transition name="slide-up">
        <section
          v-if="activeForm"
          class="mt-6 p-6 bg-slate-50 border-t-4 border-blue-500 rounded-lg shadow-inner"
        >
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-bold text-slate-800">{{ formTitle }}</h3>
            <button @click="activeForm = null" class="text-gray-400 hover:text-gray-600">✕</button>
          </div>

          <component
            :is="getFormComponent(activeForm)"
            :user="user"
            :edu-career="eduCareer"
            @close="activeForm = null"
            @refresh="refreshData"
            @open-password="openPasswordModal"
            @notify="onNotify"      
            @confirm="onConfirm"
          />
        </section>
      </transition>

      <!-- 비밀번호 변경 모달 (A안: Teleport inside component) -->
      <ChangePasswordModal
        v-if="passwordModalOpen"
        :user-type="'I'"
        @close="closePasswordModal"
        @success="refreshData"
        @notify="onNotify"
        @confirm="onConfirm"
      />

      <!-- 임시비번 안내 (A안: Teleport inside component) -->
      <TempPwNoticeModal
        v-if="tempPwModalOpen"
        @change-now="() => { tempPwModalOpen = false; openPasswordModal(); }"
        @later="() => { tempPwModalOpen = false; markTempPwSeen(); }"
      />

      <!-- 커스텀 alert/confirm 대체 모달 -->
      <MypageDialog 
        :open="dialog.open"
        :title="dialog.title"
        :content="dialog.content"
        :mode="dialog.mode"
        :confirm-text="dialog.confirmText"
        @close="closeDialog"
        @confirm="confirmDialog"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch} from "vue";
import ProfileSection from "../../components/myPage/ProfileSection.vue";
import IActionButtons from "../../components/myPage/IActionButtons.vue";
import EduCareerSection from "../../components/myPage/EduCareerSection.vue";

import EditProfileForm from "../../components/myPage/EditProfileForm.vue";
import MyCourseTable from "../../components/myPage/MyCourseTable.vue";

import ChangePasswordModal from "../../components/myPage/ChangePasswordModal.vue";
import TempPwNoticeModal from "../../components/myPage/TempPwNoticeModal.vue";

import { instructorApi } from "../../stores/myPage/instApi";
import EditEduCareerForm from "../../components/myPage/EditEduCareerForm.vue";
import MypageDialog from "../../components/myPage/MypageDialog.vue";
import { useMypageDialog } from '../../stores/myPage/useMypageDialog';

const { dialog, closeDialog, confirmDialog, onNotify, onConfirm, openAlert } = useMypageDialog();

const tabs = [
  { id: "profile", name: "기본 정보" },
  { id: "eduCareer", name: "학력/경력" },
  { id: "course", name: "강의목록" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const user = ref<any>(null);
const eduCareer = ref<any>({});
const isLoading = ref(true);

const currentTab = ref<TabId>("profile");
const activeForm = ref<string | null>(null);

const passwordModalOpen = ref(false);
const tempPwModalOpen = ref(false);

/** 강의목록 */
const myCourses = ref<any[]>([]);
const coursePage = ref(1);
const coursePageSize = ref(5);
const courseTotal = ref(0);
const courseLoading = ref(false);

const openPasswordModal = () => (passwordModalOpen.value = true);
const closePasswordModal = () => (passwordModalOpen.value = false);

const TEMP_PW_SEEN_KEY = "inst_temp_pw_notice_seen";
const markTempPwSeen = () => localStorage.setItem(TEMP_PW_SEEN_KEY, "Y");
const hasTempPwSeen = () => localStorage.getItem(TEMP_PW_SEEN_KEY) === "Y";

const formTitle = computed(() => {
  if (activeForm.value === "edit") return "개인정보 수정 (강사)";
  if (activeForm.value === "eduCareerEdit") return "학력/경력 수정";
  return "";
});

const toggleActionForm = (type: string) => {
  activeForm.value = activeForm.value === type ? null : type;
};

const getFormComponent = (type: string) => {
  if (type === "edit") return EditProfileForm;
  if (type === "eduCareerEdit") return EditEduCareerForm;
  return null;
};

// 탭 이동 시 하단 섹션 잔류 방지(너가 지적한 UX 개선)
watch(currentTab, async (tab) => {
  activeForm.value = null;
    // 강의목록 탭으로 진입할 때만 목록 로드
  if (tab === "course") {
    // 첫 진입 시 page 1로 보고 싶으면 초기화
    coursePage.value = 1;
    await fetchMyCourses();
  }
});

// 강의목록 페이징
const fetchMyCourses = async () => {
  courseLoading.value = true;
    try {
        const res = await instructorApi.fetchMyCourseList({
        currentPage: coursePage.value,
        pageSize: coursePageSize.value,
        });

        myCourses.value = res?.list ?? res?.myCourseList ?? [];
        courseTotal.value = res?.totalCount ?? res?.total ?? 0;
    } finally {
        courseLoading.value = false;
    }
  
};

const handleChangeCoursePage = async (nextPage: number) => {
  coursePage.value = nextPage;
  await fetchMyCourses();
};

// const handleCloseCourseSection = () => {
//   // “닫기” 눌렀을 때: 탭을 기본정보로 돌리고, (원하면) 목록도 초기화
//   currentTab.value = "profile";
//   activeForm.value = null;
//   // 선택: 초기화하고 싶으면 아래도
//   // myCourses.value = [];
//   // courseTotal.value = 0;
//   // coursePage.value = 1;
// };

const refreshData = async () => {
  isLoading.value = true;
  try {
    const [userRes, eduRes] = await Promise.all([
      instructorApi.fetchUserInfo(),
      instructorApi.fetchEduCareer(),
    ]);

    user.value = userRes;
    eduCareer.value = eduRes ?? {};

    // 임시 비번 1회 안내 (React와 동일)
    if (userRes?.chkTemPassword === "Y" && !hasTempPwSeen()) {
      tempPwModalOpen.value = true;
    }

    // 현재 탭이 강의목록이면 목록도 같이 갱신
    if (currentTab.value === "course") {
      await fetchMyCourses();
    }
  } catch (e) {
    console.error(e);
    openAlert({title:"오류",content:"강사 마이페이지 정보를 불러오는데 실패했습니다."});
  } finally {
    isLoading.value = false;
  }
};

onMounted(refreshData);
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease-out;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
