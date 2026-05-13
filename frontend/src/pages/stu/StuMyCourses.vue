<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../../stores/auth';
import type { AxiosResponse } from 'axios';

// --- 인터페이스 정의 ---

interface SMyCourseListDTO {
  course_id: number;
  title: string;
  name: string; // 담당교수
  class_name: string;
  scs_name: string; // 수강상태명
  start_time: string;
  end_time: string;
}

interface SMyCosDetailDTO {
  course_id: number;
  title: string;
  professor: string;
  sub_prof: string | null;
  class_name: string;
  phone: string;
  email: string;
  stu_cou_sta_name: string; // 수강상태명
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  attendance: number;
  absen_sick: number;
  tard_levEarly: number;
  content: string;
  notice: string;
  plan: string;
  stu_num: number;
  people_limit: number;
  enrollable: string; // 수강신청 가능여부 (백엔드에서 계산된 값)
}

interface SSearchParams {
  currentPage: number;
  pageSize: number;
  searchKey: string; // 여기서는 수강상태 코드 (0: 수강중, 1: 수강완료 등)
  loginID: string | null;
}

// --- 상태 관리 ---
const authStore = useAuthStore();
const loginID = computed(() => authStore.user?.loginId || null);

const searchKey = ref(''); // 전체: '', 수강중: '0', 수강완료: '1' 등
const myCourseList = ref<SMyCourseListDTO[]>([]);
const totalCount = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

const selectedCourseDetail = ref<SMyCosDetailDTO | null>(null);

// --- API 호출 ---

/**
 * 나의 수강 목록 조회
 */
const fetchMyCourses = async () => {
  if (!loginID.value) return;

  try {
    const params = {
      currentPage: currentPage.value,
      pageSize: pageSize.value,
      searchKey: searchKey.value,
      loginID: loginID.value,
    };

    const response: AxiosResponse<SMyCourseListDTO[]> = await axios.get(
      'http://localhost:8080/stu/my-courses/loadMyCourse',
      { params }
    );

    if (Array.isArray(response.data)) {
      myCourseList.value = response.data;
      if (myCourseList.value.length === 0) {
        selectedCourseDetail.value = null;
      }
      await fetchTotalCount();
    }
  } catch (error) {
    console.error('나의 수강 목록을 가져오는 중 오류 발생:', error);
  }
};

/**
 * 전체 카운트 조회
 */
const fetchTotalCount = async () => {
  try {
    const params = {
      searchKey: searchKey.value,
      loginID: loginID.value,
    };
    const response: AxiosResponse<{ totalCnt: number }> = await axios.get(
      'http://localhost:8080/stu/my-courses/totalCount',
      { params }
    );
    totalCount.value = response.data.totalCnt || 0;
  } catch (error) {
    console.error('전체 카운트 조회 중 오류 발생:', error);
  }
};

/**
 * 강의 상세 정보 조회
 */
const fetchMyCourseDetail = async (courseId: number) => {
  try {
    const response: AxiosResponse<SMyCosDetailDTO> = await axios.get(
      'http://localhost:8080/stu/my-courses/myCourseDetail',
      {
        params: {
          loginID: loginID.value,
          course_id: courseId,
        },
      }
    );
    selectedCourseDetail.value = response.data;
  } catch (error) {
    console.error('상세 정보 조회 중 오류 발생:', error);
    alert('상세 정보를 불러오는 데 실패했습니다.');
  }
};

/**
 * 수강 취소 처리
 */
const handleCancelCourse = async (courseId: number) => {
  if (!confirm('정말로 수강을 취소하시겠습니까?')) return;

  try {
    const response = await axios.post(
      `http://localhost:8080/stu/api/courses/${courseId}/action`,
      { action: 'delete', loginID: loginID.value }
    );

    if (response.data.status === '200') {
      alert(response.data.msg);
      selectedCourseDetail.value = null;
      await fetchMyCourses();
    } else {
      alert(`오류: ${response.data.msg}`);
    }
  } catch (error: any) {
    console.error('수강 취소 중 오류 발생:', error);
    alert('처리 중 오류가 발생했습니다.');
  }
};

// --- 유틸리티 ---
const attPercent = computed(() => {
  if (!selectedCourseDetail.value) return '0%';
  const { attendance, absen_sick, tard_levEarly } = selectedCourseDetail.value;
  const total = attendance + absen_sick + tard_levEarly;
  if (total === 0) return '0%';
  return Math.round((attendance / total) * 100) + '%';
});

// --- 페이지네이션 ---
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value));
const paginate = (page: number) => {
  if (page > 0 && page <= totalPages.value) {
    currentPage.value = page;
    fetchMyCourses();
  }
};

onMounted(async () => {
  await fetchMyCourses();

  if (myCourseList.value.length > 0) {
    await fetchMyCourseDetail(myCourseList.value[0].course_id);
  }
});
</script>

<template>
  <div class="my-courses-page p-6">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">나의 수강현황</h1>
        <p class="text-sm text-gray-500 mt-1">내가 신청한 강의 목록과 학습 진행 상황을 확인할 수 있습니다.</p>
      </div>
      <div class="flex items-center space-x-2">
        <select
          v-model="searchKey"
          @change="currentPage = 1; fetchMyCourses()"
          class="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        >
          <option value="">전체 상태</option>
          <option value="0">수강중</option>
          <option value="1">수강완료</option>
          <option value="-1">수강취소</option>
        </select>
        <button
          @click="fetchMyCourses"
          class="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          조회
        </button>
      </div>
    </div>

    <!-- 강의 목록 테이블 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-50 border-b border-gray-200">
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">강의번호</th>
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">강의명</th>
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">담당교수</th>
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">강의실</th>
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">강의시간</th>
            <th class="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">상태</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-if="myCourseList.length === 0">
            <td colspan="6" class="px-6 py-12 text-center text-gray-400">
              수강 중인 강의가 없습니다.
            </td>
          </tr>
          <tr
            v-for="course in myCourseList"
            :key="course.course_id"
            @click="fetchMyCourseDetail(course.course_id)"
            class="hover:bg-blue-50 cursor-pointer transition-colors"
          >
            <td class="px-6 py-4 text-sm text-gray-600">{{ course.course_id }}</td>
            <td class="px-6 py-4 text-sm font-medium text-blue-600">{{ course.title }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ course.name }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ course.class_name }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">
              {{ course.start_time }} ~ {{ course.end_time }}
            </td>
            <td class="px-6 py-4">
              <span
                :class="{
                  'px-2.5 py-1 rounded-full text-xs font-medium': true,
                  'bg-green-100 text-green-700': course.scs_name === '수강중',
                  'bg-blue-100 text-blue-700': course.scs_name === '수강완료',
                  'bg-gray-100 text-gray-600': course.scs_name === '수강취소',
                }"
              >
                {{ course.scs_name }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 페이지네이션 -->
    <div class="flex justify-center mt-8 space-x-1">
      <button
        @click="paginate(currentPage - 1)"
        :disabled="currentPage === 1"
        class="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-all"
      >
        &lt;
      </button>
      <button
        v-for="page in totalPages"
        :key="page"
        @click="paginate(page)"
        :class="{
          'px-4 py-2 rounded-lg border transition-all': true,
          'bg-blue-600 border-blue-600 text-white shadow-sm': currentPage === page,
          'bg-white border-gray-200 text-gray-600 hover:bg-gray-50': currentPage !== page,
        }"
      >
        {{ page }}
      </button>
      <button
        @click="paginate(currentPage + 1)"
        :disabled="currentPage === totalPages"
        class="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-all"
      >
        &gt;
      </button>
    </div>

    <!-- 상세 모달 -->
    <div
      v-if="selectedCourseDetail"
      class="mt-8 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
    >
      <div class="w-full flex flex-col">
        <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 class="text-xl font-bold text-gray-800">강의 상세정보 및 학습현황</h2>
        </div>

        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <!-- 기본 정보 -->
            <div class="space-y-4">
              <h3 class="text-sm font-semibold text-blue-600 uppercase tracking-wider">강의 정보</h3>
              <div class="bg-gray-50 rounded-xl p-4 space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-500">강의명</span>
                  <span class="font-medium text-gray-900">{{ selectedCourseDetail.title }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">담당교수</span>
                  <span class="font-medium text-gray-900">{{ selectedCourseDetail.professor }} {{ selectedCourseDetail.sub_prof ? `(부: ${selectedCourseDetail.sub_prof})` : '' }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">강의실</span>
                  <span class="font-medium text-gray-900">{{ selectedCourseDetail.class_name }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">강의기간</span>
                  <span class="font-medium text-gray-900">{{ selectedCourseDetail.start_date }} ~ {{ selectedCourseDetail.end_date }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">강의시간</span>
                  <span class="font-medium text-gray-900">{{ selectedCourseDetail.start_time }} ~ {{ selectedCourseDetail.end_time }}</span>
                </div>
              </div>
            </div>

            <!-- 학습 현황 (출석) -->
            <div class="space-y-4">
              <h3 class="text-sm font-semibold text-green-600 uppercase tracking-wider">나의 학습 현황</h3>
              <div class="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-sm text-gray-600">출석율</span>
                  <span class="text-2xl font-bold text-green-600">{{ attPercent }}</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2.5 mb-6">
                  <div class="bg-green-500 h-2.5 rounded-full" :style="{ width: attPercent }"></div>
                </div>
                <div class="grid grid-cols-3 gap-2 text-center">
                  <div class="bg-blue-50 p-2 rounded-lg">
                    <div class="text-xs text-blue-600 font-medium">출석</div>
                    <div class="text-lg font-bold text-blue-700">{{ selectedCourseDetail.attendance }}</div>
                  </div>
                  <div class="bg-yellow-50 p-2 rounded-lg">
                    <div class="text-xs text-yellow-600 font-medium">지각/조퇴</div>
                    <div class="text-lg font-bold text-yellow-700">{{ selectedCourseDetail.tard_levEarly }}</div>
                  </div>
                  <div class="bg-red-50 p-2 rounded-lg">
                    <div class="text-xs text-red-600 font-medium">결석/병가</div>
                    <div class="text-lg font-bold text-red-700">{{ selectedCourseDetail.absen_sick }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 탭/섹션: 강의 상세 내용 -->
          <div class="space-y-6">
            <section>
              <h4 class="font-bold text-gray-800 mb-2 flex items-center">
                <span class="w-1 h-4 bg-blue-500 rounded-full mr-2"></span>강의 소개
              </h4>
              <p class="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-xl whitespace-pre-wrap">
                {{ selectedCourseDetail.content || '등록된 소개가 없습니다.' }}
              </p>
            </section>
            
            <section>
              <h4 class="font-bold text-gray-800 mb-2 flex items-center">
                <span class="w-1 h-4 bg-orange-500 rounded-full mr-2"></span>공지사항
              </h4>
              <p class="text-gray-600 text-sm leading-relaxed bg-orange-50 p-4 rounded-xl whitespace-pre-wrap">
                {{ selectedCourseDetail.notice || '최근 공지사항이 없습니다.' }}
              </p>
            </section>

            <section>
              <h4 class="font-bold text-gray-800 mb-2 flex items-center">
                <span class="w-1 h-4 bg-purple-500 rounded-full mr-2"></span>주차별 계획
              </h4>
              <p class="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-xl whitespace-pre-wrap">
                {{ selectedCourseDetail.plan || '등록된 강의 계획이 없습니다.' }}
              </p>
            </section>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-center space-x-3">
          <button
            v-if="selectedCourseDetail.stu_cou_sta_name === '수강중'"
            @click="handleCancelCourse(selectedCourseDetail.course_id)"
            class="px-8 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-md active:scale-95"
          >
            수강 취소
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
