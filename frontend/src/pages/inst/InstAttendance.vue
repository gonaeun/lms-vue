<template>
    <div>
            <InstAttendanceSearchForm @search="handleSearch" />
            <InstCourseList 
                ref="courseListRef"
                :selectedId="selectedCourse?.course_id"
                :searchQuery="searchParams"
                @select="onSelectCourse" 
                />
                <InstStudentTable
                :course="selectedCourse"
                @open-reg="openReg"
                @open-detail="onOpenDetail"
                />

                <InstStudentAttendanceModal
                v-if="detailStudent"
                :course="selectedCourse"
                :student="detailStudent"
                :details="detailList"
                @close="detailStudent = null"
                />
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import InstAttendanceSearchForm from '../../components/instAttendance/InstAttendanceSearchForm.vue'
import InstCourseList from '../../components/instAttendance/InstCourseList.vue'
import InstStudentTable from '../../components/instAttendance/InstStudentTable.vue'
import InstStudentAttendanceModal from '../../components/instAttendance/InstStudentAttendanceModal.vue'
import { fetchStudentAttendanceDetail } from '../../components/instAttendance/api/instAttendanceApi'


interface Course {
  course_id: number
  cour_title: string
  prof_nm: string
}

interface Student {
  stu_loginID: string
  stu_nm: string
  course_id?: number | string 
}

const selectedCourse = ref<Course | null>(null)
const detailStudent = ref<Student | null>(null)
const detailList = ref<any[]>([]) 

const searchParams = ref({
  subjectText: '',
  startDate: '',
  endDate: ''
})

const courseListRef = ref<any>(null);

const handleSearch = (params: any) => {
  searchParams.value = params
  selectedCourse.value = null 

  if (courseListRef.value) {
    courseListRef.value.load(1, params); 
  }
}

const onSelectCourse = (course: Course) => {
  selectedCourse.value = course
}

const onOpenDetail = async (student: Student) => {
  if (!selectedCourse.value) {
    alert('강의를 먼저 선택해주세요.');
    return;
  }

  try {
    const res = await fetchStudentAttendanceDetail({
      course_id: String(selectedCourse.value.course_id),
      stu_loginID: student.stu_loginID,
      currentPage: '1',
      pageSize: '10'
    });

    if (res && res.data) {
      detailList.value = res.data.list || []; 
      detailStudent.value = student;
    }
  } catch (error) {
    console.error("상세 내역 로딩 실패:", error);
    alert('데이터를 불러오는 데 실패했습니다.');
  }
}

const openReg = () => {
  if (!selectedCourse.value) {
    alert('강의를 먼저 선택해주세요');
    return;
  }
  console.log('등록 모달 오픈');
}
</script>
