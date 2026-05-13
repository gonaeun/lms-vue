<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../../stores/auth'; // Assuming auth store exists for loginID
import type { AxiosResponse } from 'axios'; // Import AxiosResponse for type hinting

// --- TypeScript 인터페이스 (SCourseController 및 courses.jsp에서 유추) ---

// 목록 뷰의 단일 강의를 나타냅니다.
interface SCourseListDTO {
  course_id: number;
  title: string;
  name: string; // 백엔드 로그와 일치하도록 'professor'에서 'name'으로 변경됨
  class_name: string;
  start_time: string; // 예: "10:00"
  end_time: string; // 예: "12:00"
  start_date: string; // 예: "YYYY-MM-DD"
  end_date: string; // 예: "YYYY-MM-DD"
  people_limit: number;
  stu_num: number; // 백엔드 로그와 일치하도록 'current_enrollment'에서 'stu_num'으로 변경됨
  apply_status: string; // "신청 가능", "신청 완료", "정원 초과"

  // 상세한 상태 정보를 위한 필드 추가
  isCapacityFull?: boolean;
  isEnrollDeadlinePassed?: boolean;
}

// 단일 강의에 대한 상세 정보를 나타냅니다.
interface SCourseDetailDTO {
  course_id: number;
  title: string;
  professor: string;
  sub_prof: string | null; // 부교수, optional
  start_time: string;
  end_time: string;
  start_date: string;
  end_date: string;
  class_name: string;
  people_limit: number;
  stu_num: number; // 백엔드 로그와 일치하도록 'current_enrollment'에서 'stu_num'으로 변경됨
  content: string; // 강의 소개
  notice: string; // 공지사항
  plan: string; // 강의 계획
  apply_status: string; // "신청 가능", "신청 완료", "정원 초과" (백엔드에서 enrollable로 계산되어 넘어옴)
  loginID_enrolled: boolean; // 로그인한 사용자가 등록되었는지 여부
  enrollable: string; // 백엔드에서 반환하는 원본 enrollable 상태 ("available", "cancel", "conflict")

  // 상세한 상태 정보를 위한 필드 추가
  isCapacityFull?: boolean;
  isEnrollDeadlinePassed?: boolean;
}

// --- 컴포넌트 상태 ---
const authStore = useAuthStore();
const loginID = computed(() => authStore.user?.loginId || null);

const courseList = ref<SCourseListDTO[]>([]);
const totalCount = ref(0);
const currentPage = ref(1);
const pageSize = ref(10); // Default page size, can be made configurable


const selectedCourseDetail = ref<SCourseDetailDTO | null>(null);

// --- API 호출 ---

/**
 * 강의 목록을 가져옵니다.
 */
const fetchCourses = async () => {
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      loginID: loginID.value,
    };
    const response: AxiosResponse<{ totalCount?: number; items?: SCourseListDTO[] } | any> =
      await axios.get('http://localhost:8080/stu/api/courses', { params });
    
    // 할당하기 전에 response.data.items가 배열인지 확인합니다.
    if (response.data && Array.isArray(response.data.items)) {
      courseList.value = response.data.items;
      totalCount.value = response.data.totalCount || 0; // totalCount가 누락된 경우 0으로 기본 설정
    } else {
      console.warn('API /stu/api/courses가 예상 구조(items 배열)를 반환하지 않았습니다:', response.data);
      courseList.value = []; // 기본값으로 빈 배열 설정
      totalCount.value = 0;
    }
    selectedCourseDetail.value = null; // 목록이 새로 고쳐질 때 상세 정보를 숨깁니다.
  } catch (error) {
    console.error('강의를 가져오는 중 오류 발생:', error);
  }
};

/**
 * 단일 강의에 대한 상세 정보를 가져와 표시합니다.
 * @param courseId 상세 정보를 가져올 강의 ID.
 */
const fetchCourseDetail = async (courseId: number) => {
  try {
    const response: AxiosResponse<SCourseDetailDTO | any> = await axios.get(
      `http://localhost:8080/stu/api/courses/${courseId}`,
      { params: { loginID: loginID.value } }
    );
    
    const data = response.data; // 백엔드에서 apply_status를 직접 제공
    selectedCourseDetail.value = data;
  } catch (error) {
    console.error('강의 상세 정보를 가져오는 중 오류 발생:', error);
    alert('강의 상세 정보를 불러오는 데 실패했습니다.');
  }
};

/**
 * 강의 신청 또는 취소를 처리합니다.
 * @param action 'apply' (신청) 또는 'delete' (취소)
 * @param courseId 강의 ID.
 */
const handleCourseAction = async (action: 'apply' | 'delete', courseId: number) => {
  if (!loginID.value) {
    alert('로그인이 필요합니다.');
    return;
  }

  const confirmMsg = action === 'apply' ? '강의를 신청하시겠습니까?' : '강의를 취소하시겠습니까?';
  if (!confirm(confirmMsg)) {
    return;
  }

  try {
    const response: AxiosResponse<{ status: string; msg: string }> = await axios.post(
      `http://localhost:8080/stu/api/courses/${courseId}/action`,
      { action, loginID: loginID.value }
    );

    if (response.data.status === '200') {
      alert(response.data.msg);
      await fetchCourses(); // 강의 목록 새로 고침
      // 상세 정보가 열려있다면 해당 강의의 상세 정보도 새로고침하여 버튼 상태 반영
      if (selectedCourseDetail.value && selectedCourseDetail.value.course_id === courseId) {
        await fetchCourseDetail(courseId);
      } else {
        selectedCourseDetail.value = null; // 다른 강의면 닫기
      }
    } else {
      alert(`오류: ${response.data.msg}`);
    }
  } catch (error: any) {
    console.error('강의 작업 중 오류 발생:', error);
    alert(`작업 처리 중 오류가 발생했습니다: ${error.response?.data?.msg || error.message}`);
  }
};

// --- 페이지네이션 ---
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value));

const paginate = async (page: number) => {
  if (page > 0 && page <= totalPages.value) {
    currentPage.value = page;
    await fetchCourses();
  }
};

const goToNextPage = async () => paginate(currentPage.value + 1);
const goToPrevPage = async () => paginate(currentPage.value - 1);

// --- 라이프사이클 훅 ---
onMounted(async () => {
  await fetchCourses();

  // 목록에 강의가 있다면 첫 번째 강의의 상세 정보를 자동으로 표시합니다.
  if (courseList.value.length > 0) {
    await fetchCourseDetail(courseList.value[0].course_id);
  }
});
</script>

<template>
  <div class="course-page p-4">
    <h1 class="text-2xl font-bold mb-4">강의 목록</h1>
    <p class="text-gray-600 mb-6">수강 가능한 강의 리스트를 확인하고 신청할 수 있습니다.</p>

    <!-- 강의 목록 테이블 -->
    <div class="overflow-x-auto bg-white shadow-md rounded-lg">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">강의번호</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">강의명</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">담당교수</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">강의실</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">시작시간</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">종료시간</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">수강인원</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">신청/취소</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-if="courseList.length === 0">
            <td colspan="9" class="px-6 py-4 text-center text-gray-500">조회된 강의가 없습니다.</td>
          </tr>
          <tr
            v-for="course in courseList"
            :key="course.course_id"
            class="hover:bg-gray-100 cursor-pointer"
          >
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.course_id }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600" @click="fetchCourseDetail(course.course_id)">{{ course.title }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.class_name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.start_time }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.end_time }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900" @click="fetchCourseDetail(course.course_id)">{{ course.stu_num }} / {{ course.people_limit }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-center">
              <button
                v-if="course.apply_status !== '신청 완료' && course.apply_status !== '정원 초과'"
                @click.stop="handleCourseAction('apply', course.course_id)"
                class="px-3 py-1 bg-blue-500 text-white rounded-md text-xs hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                신청
              </button>
              <button
                v-else-if="course.apply_status === '신청 완료'"
                @click.stop="handleCourseAction('delete', course.course_id)"
                class="px-3 py-1 bg-red-500 text-white rounded-md text-xs hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                취소
              </button>
              <span
                v-else-if="course.apply_status === '정원 초과'"
                class="px-3 py-1 bg-gray-300 text-gray-700 rounded-md text-xs cursor-not-allowed"
              >
                정원 초과
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 페이지네이션 -->
    <div class="flex justify-center mt-4 space-x-2">
      <button
        @click="goToPrevPage"
        :disabled="currentPage === 1"
        class="px-3 py-1 border rounded-md"
        :class="{ 'bg-gray-200 cursor-not-allowed': currentPage === 1, 'bg-white hover:bg-gray-100': currentPage !== 1 }"
      >
        &lt;
      </button>
      <button
        v-for="page in totalPages"
        :key="page"
        @click="paginate(page)"
        class="px-3 py-1 border rounded-md"
        :class="{ 'bg-blue-600 text-white': page === currentPage, 'bg-white hover:bg-gray-100': page !== currentPage }"
      >
        {{ page }}
      </button>
      <button
        @click="goToNextPage"
        :disabled="currentPage === totalPages"
        class="px-3 py-1 border rounded-md"
        :class="{ 'bg-gray-200 cursor-not-allowed': currentPage === totalPages, 'bg-white hover:bg-gray-100': currentPage !== totalPages }"
      >
        &gt;
      </button>
    </div>

    <!-- Course Detail Section -->
    <div
      v-if="selectedCourseDetail"
      class="mt-8 bg-white rounded-lg shadow-xl w-full p-6 border border-gray-300"
    >
      <h2 class="text-xl font-bold mb-4 border-b pb-2">강의 상세정보</h2>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 border border-gray-300">
          <tbody>
            <tr class="bg-gray-50">
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">강의 ID</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.course_id }}</td>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">강의명</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.title }}</td>
            </tr>
            <tr>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">주교수</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.professor }}</td>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">부교수</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.sub_prof || '-' }}</td>
            </tr>
            <tr class="bg-gray-50">
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">시작 시간</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.start_time }}</td>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">종료 시간</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.end_time }}</td>
            </tr>
             <tr>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">강의실</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.class_name }}</td>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4 border-r border-gray-300">정원</th>
              <td class="px-4 py-2 text-sm text-gray-900 w-1/4">{{ selectedCourseDetail.stu_num }} / {{ selectedCourseDetail.people_limit }}</td>
            </tr>
            <tr class="bg-gray-50">
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-300">강의 기간</th>
              <td colspan="3" class="px-4 py-2 text-sm text-gray-900">{{ selectedCourseDetail.start_date }} ~ {{ selectedCourseDetail.end_date }}</td>
            </tr>
            <tr>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-300">강의 소개</th>
              <td colspan="3" class="px-4 py-2 text-sm text-gray-900 whitespace-pre-wrap">{{ selectedCourseDetail.content }}</td>
            </tr>
            <tr class="bg-gray-50">
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-300">공지사항</th>
              <td colspan="3" class="px-4 py-2 text-sm text-gray-900 whitespace-pre-wrap">{{ selectedCourseDetail.notice }}</td>
            </tr>
            <tr>
              <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-300">강의 계획</th>
              <td colspan="3" class="px-4 py-2 text-sm text-gray-900 whitespace-pre-wrap">{{ selectedCourseDetail.plan }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-6 flex justify-center space-x-4">
        <button
          @click="selectedCourseDetail = null"
          class="px-6 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2"
        >
          닫기
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Tailwind 유틸리티 클래스가 충분하지 않을 경우 여기에 스코프된 스타일을 추가할 수 있습니다. */
/* 예를 들어, Tailwind로 쉽게 표현할 수 없는 특정 타이포그래피 또는 컴포넌트 레이아웃. */
.ty-title {
  @apply text-3xl font-extrabold text-gray-900;
}
.ty-desc {
  @apply mt-2 text-lg text-gray-600;
}
.ty-body {
  @apply mt-4 text-base text-gray-500;
}
</style>
