<template>
  <div class="divCourseList mb-4">
    <table class="min-w-full overflow-hidden rounded-xl bg-white border border-slate-200 shadow-sm">
      <caption class="sr-only">Course List</caption>

      <colgroup>
        <col class="w-1/12" />
        <col class="w-2/12" />
        <col class="w-2/12" />
        <col class="w-2/12" />
        <col class="w-2/12" />
        <col class="w-1/12" />
        <col class="w-1/12" />
        <col class="w-1/12" />
      </colgroup>

      <thead>
        <tr>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">순번</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">과목</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">강사명</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">강의시작일</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">강의종료일</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider whitespace-nowrap">수강인원</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">정원</th>
          <th scope="col" class="py-3 px-4 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">출석</th>
        </tr>
      </thead>

      <tbody id="listCourse">
        <tr v-if="courses.length === 0">
          <td colspan="8" class="py-6 px-4 border-b border-slate-100 text-center text-slate-400">강의 목록이 없습니다</td>
        </tr>

        <tr
          v-for="(course, index) in courses"
          :key="course.course_id"
          @click="emit('select', course.course_id)"
          class="hover:bg-sky-50/70 cursor-pointer"
        >
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ rowNumber(index) }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.title }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.inst_name }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.start_date }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.end_date }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.stu_cnt }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">{{ course.people_limit }}</td>
          <td class="py-3 px-4 border-b border-slate-100 text-slate-700">0%</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
type Course = {
  course_id: string;
  title: string;
  inst_name: string;
  start_date: string;
  end_date: string;
  stu_cnt: number; // 변경: student_count -> stu_cnt
  people_limit: number; // 변경: capacity -> people_limit
  attendance_status?: string; // 변경: attendance_status는 선택적으로 만들거나 제거 (지금은 사용하지 않으므로)
};

const props = defineProps<{
  courses: Course[];
  currentPage: number;
  pageSize: number;
}>();

const emit = defineEmits<{
  (e: 'select', v: string): void;
}>();

const rowNumber = (index: number) => {
  return (props.currentPage - 1) * props.pageSize + index + 1;
};
</script>
