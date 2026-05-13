<template>
  <div class="p-6 max-w-6xl mx-auto space-y-6">
    <div v-if="isLoading" class="flex justify-center py-20">
      <p class="text-gray-500">데이터를 불러오는 중입니다...</p>
    </div>

    <template v-else-if="user">
      <div class="flex border-b border-gray-200">
        <button 
          v-for="tab in tabs" :key="tab.id"
          @click="currentTab = tab.id"
          :class="[
            'px-6 py-3 text-sm font-medium transition-colors relative',
            currentTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          {{ tab.name }}
        </button>
      </div>

      <section class="bg-white rounded-lg shadow-sm p-6">
        <div v-if="currentTab === 'profile'" class="space-y-6">
          <ProfileSection :user="user" :is-editing="isEditing" />
          <SActionButtons 
            :is-editing="isEditing"
            @edit-profile="toggleActionForm('edit')"
            @upload-resume="toggleActionForm('resume')"
          />
        </div>

        <div v-else-if="currentTab === 'course'">
          <ScourseTable :courses="courses" @open-period="handleOpenPeriod" />
        </div>
      </section>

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
            :course-id="selectedCourseId"
            @close="activeForm = null"
            @refresh="refreshData"
            @open-password="openPasswordModal"
            @notify="onNotify"
            @confirm="onConfirm"
          />
        </section>
      </transition>

      <ChangePasswordModal
        v-if="passwordModalOpen"
        :user-type="'S'"
        @close="closePasswordModal"
        @notify="onNotify"
        @confirm="onConfirm"
      />

      <TempPwNoticeModal
        v-if="tempPwModalOpen"
        @later="handleTempPwLater"
        @change-now="handleTempPwChangeNow"
      />
      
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
import { ref, onMounted, computed, watch } from 'vue';
import ProfileSection from '../../components/myPage/ProfileSection.vue';
import SActionButtons from '../../components/myPage/SActionButtons.vue';
import ScourseTable from '../../components/myPage/ScourseTable.vue';
import ResumeForm from '../../components/myPage/ResumeForm.vue'; // 이력서 등록용 폼
import PeriodScoreDetail from '../../components/myPage/PeriodScoreDetail.vue'; // 성적 상세용
import { studentApi } from '../../stores/myPage/stuApi';
import EditProfileForm from '../../components/myPage/EditProfileForm.vue';
import ChangePasswordModal from '../../components/myPage/ChangePasswordModal.vue';
import TempPwNoticeModal from '../../components/myPage/TempPwNoticeModal.vue';
import MypageDialog from '../../components/myPage/MypageDialog.vue';
import { useMypageDialog } from '../../stores/myPage/useMypageDialog';

// 상태 관리
const { dialog, closeDialog, confirmDialog, onNotify, onConfirm, openAlert } = useMypageDialog();
const user = ref<any>(null);
const courses = ref([]);
const isLoading = ref(true);
const isEditing = ref(false); // 인라인 수정 모드 상태
const currentTab = ref('profile');
const activeForm = ref<string | null>(null); // 하단에 펼쳐질 폼 종류
const selectedCourseId = ref<number | null>(null);

const passwordModalOpen = ref(false);
const openPasswordModal = () => (passwordModalOpen.value = true);
const closePasswordModal = () => (passwordModalOpen.value = false);
const tempPwModalOpen = ref(false);

const tabs = [
  { id: 'profile', name: '기본 정보' },
  { id: 'course', name: '수강 현황' }
];

watch(currentTab, (tab) => {
  if (tab === "profile" && activeForm.value === "period") activeForm.value = null;
  if (tab === "course" && ["edit","resume","password"].includes(activeForm.value ?? "")) activeForm.value = null;
  selectedCourseId.value = null;
  passwordModalOpen.value = false;
  tempPwModalOpen.value = false;
});


// 하단 폼 제목 연산
const formTitle = computed(() => {
  if (activeForm.value === 'edit') return '개인정보 수정 (교육생)';
  if (activeForm.value === 'resume') return '이력서 등록 및 수정';
  if (activeForm.value === 'period') return '주차별 성적 상세보기';
  return '';
});

// 액션 버튼 클릭 시 폼 토글
const toggleActionForm = (type: string) => {
  activeForm.value = activeForm.value === type ? null : type;
  // 폼이 열릴 때 해당 위치로 스무스하게 스크롤 이동하면 더 금융권 앱 느낌이 납니다.
};

const handleOpenPeriod = (courseId: number) => {
  selectedCourseId.value = courseId;
  activeForm.value = 'period';
};

// 동적 컴포넌트 매핑 (필요에 따라 설정)
const getFormComponent = (type: string) => {
  if (type === 'edit') return EditProfileForm;
  if (type === 'resume') return ResumeForm;
  if (type === 'period') return PeriodScoreDetail;
  return null;
};

// 임시 비밀번호 안내 모달 1회 체크
const maybeOpenTempPwNotice = () => {
  if (!user.value) return;

  // 백엔드: responseDTO.setChkTemPassword(userInfo.getChkTemPassword());
  // 예상 값: 'Y' / 'N' (프로젝트 기존 패턴)
  if (user.value.chkTemPassword !== 'Y') return;

  const key = `tempPwNoticeShown:${user.value.loginID ?? 'unknown'}`;
  if (localStorage.getItem(key) === '1') return;

  tempPwModalOpen.value = true;
};

// "나중에 하기"
const handleTempPwLater = () => {
  const key = `tempPwNoticeShown:${user.value?.loginID ?? 'unknown'}`;
  localStorage.setItem(key, '1');
  tempPwModalOpen.value = false;
};

// "지금 변경하기" -> 비번 변경 모달 오픈
const handleTempPwChangeNow = () => {
  const key = `tempPwNoticeShown:${user.value?.loginID ?? 'unknown'}`;
  localStorage.setItem(key, '1');
  tempPwModalOpen.value = false;
  openPasswordModal();
};

const refreshData = async () => {
    isLoading.value = true;
try {
    const [userData, courseData] = await Promise.all([
      studentApi.fetchUserInfo(),
      studentApi.fetchCourseStatus()
    ]);
    
    // 정상적으로 데이터를 받았을 때만 할당
    user.value = userData;
    courses.value = courseData?.list || [];

    maybeOpenTempPwNotice();
  } catch (error) {
    console.error("데이터 로드 중 오류 발생:", error);
    // [팁] 여기서 에러 페이지로 리다이렉트하거나 알림을 띄우는 것이 좋습니다.
    openAlert({title:"오류",content:"사용자 정보를 불러오는데 실패했습니다. 세션이 만료되었는지 확인하세요."});
  } finally {
    // 성공하든 실패하든 로딩 상태는 종료해야 합니다.
    isLoading.value = false;
  }
};

onMounted(refreshData);
</script>

<style scoped>
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.3s ease-out;
}
.slide-up-enter-from, .slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>