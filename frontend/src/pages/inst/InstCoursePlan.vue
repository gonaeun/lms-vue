<script setup>
import { ref, onMounted, nextTick } from 'vue';
import InstCoursePlanSearch from '../../components/instCoursePlan/InstCoursePlanSearch.vue';
import InstCoursePlanList from '../../components/instCoursePlan/InstCoursePlanList.vue';
import InstCoursePlanCreate from '../../components/instCoursePlan/InstCoursePlanCreate.vue';
import { coursePlanApi } from '../../components/instCoursePlan/api/instCoursePlanApi';
import InstCoursePalnPagination from '../../components/instCoursePlan/InstCoursePalnPagination.vue';
import InstAttendancePagination from '../../components/instAttendance/InstAttendancePagination.vue';

const listHtml = ref('');
const totalCount = ref(0);
const currentPage = ref(1);

const showCreate = ref(false);
const showDetail = ref(false);
const selectedCourseId = ref(null);

const lastSearchParams = ref({});

const currentSort = ref({ column: '', order: '' });

const openDetailModal = (courseId) => {
  selectedCourseId.value = courseId;
    nextTick(() => {
      showDetail.value = true;
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
};

const handleSort = (sortData) => {
  currentSort.value = sortData;
  fetchList(1, lastSearchParams.value);
};

const fetchList = async (page = 1, searchParams = null) => {
  const pageNum = typeof page === 'number' ? page : 1;
  currentPage.value = pageNum;

  const searchData = searchParams || {};


  const params = {
    currentPage: String(pageNum),
    pageSize: "3",
    oname: searchData.oname || 'title',
    title: searchData.sname || '',
    search_sdate: searchData.search_sdate || '',
    search_edate: searchData.search_edate || '',

    sortColumn: currentSort.value.column,
    sortOrder: currentSort.value.order
  };
  
  try {
    const { data } = await coursePlanApi.searchCoursePlanList(params);
    
    listHtml.value = data; 

    const parser = new DOMParser();
    const doc = parser.parseFromString(data, 'text/html');
    const totalCountElement = doc.getElementById('coursePlanTotalCount');

    if (totalCountElement) {
      totalCount.value = parseInt(totalCountElement.value, 10);
    } else {
      totalCount.value = 0;
    }
  } catch (error) {
    console.error("리스트 조회 실패:", error);
  }
};

onMounted(() => {
  fetchList();
});

  const handleCloseDetail = () => {
    showDetail.value = false;
    selectedCourseId.value = null;
  };
  </script>

<template>
  <div class="content">
    <InstCoursePlanSearch @search="(params) => fetchList(1, params)"/>
    
    <InstCoursePlanList :htmlContent="listHtml" :currentSort="currentSort" @open-detail="openDetailModal" @sort="handleSort" />

    <InstAttendancePagination
    :page="currentPage"
    :total="totalCount"
    :pageSize="3"  @change="fetchList"
  />

    <div class="mt-8 border-t pt-8">
      <InstCoursePlanCreate 
      :courseId="selectedCourseId" 
      @refresh="fetchList" 
      @clear-id="selectedCourseId = null" 
    />
    </div>
  </div>
</template>