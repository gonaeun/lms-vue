<template>
  <div class="w-full min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
    <h2 class="sr-only">Header Area</h2>
    <h2 class="sr-only">Content Area</h2>

    <div class="container mx-auto px-4 py-8">
      <div class="flex">
        <div class="w-full">
          <h3 class="sr-only">Contents Area</h3>
          <div class="content space-y-6">
            <CourseSearchBar
              v-model:sname="sname"
              v-model:searchKey="searchKey"
              v-model:search_sdate="search_sdate"
              v-model:search_edate="search_edate"
              @search="fsearchCourseList(1)"
            />

            <InstCourseListTable
              :courses="courses"
              :currentPage="currentPage"
              :pageSize="pageSizeComnGrpCod"
              @select="fListCourseDetail"
            />

            <Pagination
              :currentPage="currentPage"
              :totalCount="totalCount"
              :pageSize="pageSizeComnGrpCod"
              :pageBlockSize="pageBlockSizeComnGrpCod"
              @change="fsearchCourseList"
            />

            <InstCourseDetailPanel
              v-if="selectedCourseId"
              :course="currentCourse"
              :progressMax="66"
              @close="selectedCourseId = null"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../../stores/auth';

import CourseSearchBar from './CourseSearchBar.vue';
import InstCourseListTable from './InstCourseListTable.vue';
import Pagination from './Pagination.vue';
import InstCourseDetailPanel from './InstCourseDetailPanel.vue';

const API_BASE_URL = 'http://localhost:8080';

const authStore = useAuthStore();

const sname = ref('');
const searchKey = ref('');
const search_sdate = ref('');
const search_edate = ref('');

const courses = ref<any[]>([]);
const currentPage = ref(1);
const totalCount = ref(0);

const pageSizeComnGrpCod = 15;
const pageBlockSizeComnGrpCod = 5;

const selectedCourseId = ref<string | null>(null);

type CourseDetail = {
  title: string;
  inst_name: string;
  period_cnt: string;
  content: string;
  cour_cnt: number;
  att_ratio: number;
  per_ratio: number;
  abs_ratio: number;
};

const currentCourse = reactive<CourseDetail>({
  title: '',
  inst_name: '',
  period_cnt: '',
  content: '',
  cour_cnt: 0,
  att_ratio: 0,
  per_ratio: 0,
  abs_ratio: 0,
});

// 공통 Ajax: form-urlencoded로 전송 (JSP 방식 호환)
const callAjax = async (
  url: string,
  method: 'get' | 'post' | 'put' | 'delete',
  params: Record<string, any>,
  callback: (data: any) => void
) => {
  try {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;

    const body = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([k, v]) => {
      body.append(k, v == null ? '' : String(v));
    });

    const response = await axios({
      url: fullUrl,
      method,
      data: body,
      withCredentials: true,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
    });

    callback(response.data);
  } catch (error) {
    console.error('AJAX Error:', error);
  }
};

// 상세 초기화/바인딩
const fInitFormCourse = (data: any) => {
  const course = data?.course;

  if (!course) {
    Object.assign(currentCourse, {
      title: '',
      inst_name: '',
      period_cnt: '',
      content: '',
      cour_cnt: 0,
      att_ratio: 0,
      per_ratio: 0,
      abs_ratio: 0,
    });
    return;
  }

  Object.assign(currentCourse, {
    title: course.title ?? '',
    inst_name: course.inst_name ?? '',
    period_cnt: course.period_cnt ?? '',
    content: course.content ?? '',
    cour_cnt: Number(course.cour_cnt ?? 0),
    att_ratio: Number(course.att_ratio ?? 0),
    per_ratio: Number(course.per_ratio ?? 0),
    abs_ratio: Number(course.abs_ratio ?? 0),
  });
};

// 목록 결과 반영
const fListGrpCodeResult = (data: any, page: number) => {
  totalCount.value = data?.totalCount ?? 0;
  courses.value = data?.list ?? [];
  currentPage.value = page;

  // 첫 로딩 시 자동 상세조회(기존 로직 유지)
  if (courses.value.length > 0 && selectedCourseId.value === null) {
    fListCourseDetail(courses.value[0].course_id);
  }
};

// 상세조회
const fListCourseDetail = (courseId: string) => {
  selectedCourseId.value = courseId;

  callAjax('/inst/getCourseDetail', 'post', { courseId }, (data: any) => {
    if (data?.result === 'SUCCESS') {
      fInitFormCourse(data);
    } else {
      console.error('Course detail load failed:', data);
      selectedCourseId.value = null;
    }
  });
};

// 검색/목록조회
const fsearchCourseList = (page = 1) => {
  const currentLoginID = authStore.user?.loginId;

  const param = {
    title: sname.value,
    oname: searchKey.value,
    currentPage: page,
    pageSize: pageSizeComnGrpCod,
    search_sdate: search_sdate.value,
    search_edate: search_edate.value,
    loginID: currentLoginID,
  };

  callAjax('/inst/searchCourseList.json', 'post', param, (data: any) => {
    fListGrpCodeResult(data, page);
  });
};

onMounted(() => {
  fsearchCourseList();
});
</script>
