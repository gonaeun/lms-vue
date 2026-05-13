<template>
  <!-- 라디오 버튼 시작 -->
   <!-- justify : 라디오 / 셀다운박스 각 양끝에 위치하도록 해주는 것 -->
  <div class="flex justify-between items-end mb-6"> 
    <div class="filter-group flex gap-4">
      <label v-for ="status in statusOptions" :key="status.value" class="radio-lable">
        <input type="radio" :value="status.value" v-model="statusFilter" class="mr-1" @change="fetchAssignments" />
        <span class="ty-body" :class="{'font-bold text-blue-600' :statusFilter === status.value}">
          {{ status.label }}
        </span>
      </label>
    </div>
  <!-- 라디오 버튼 끝 -->

  <!-- 셀다운박스 시작 -->
  <div class="action-group flex items-center gap-3">
    <select v-model="selectedCourseId" @change="fetchAssignments" class="ty-input border border-gray-300 rounded px-3 py-2 bg-white min-w-[180px] outline-none">
      <option value="">전체 과정</option>
      <option v-for="c in teacherCourseList" :key="c.course_id" :value="c.course_id">
              {{ c.title }}
      </option>
      </select>
   </div>
 </div>
 <!-- 셀다운박스 끝  -->

<!-- 테이블시작 -->
 <!-- 테이블헤드 -->
 <table class="w-full border-collapse">
   <thead class="bg-gray-50 border-y border-gray-200">
     <tr class="ty-body text-gray-600">
       <th class="p-3 text-center w-20">번호</th>
       <th class="p-3 text-center w-24">과정명</th>
       <th class="p-3 text-center">과제명</th>
       <th class="p-3 text-center w-28">시작일</th>
       <th class="p-3 text-center w-28">마감일</th>
       <th class="p-3 text-center w-24">남은일수</th>
       <th class="p-3 text-center w-24">진행상태</th>
       <th class="p-3 text-center w-20">다운로드</th>
     </tr>
   </thead>
<!-- 테이블 바디시작 -->
   <tbody>
    <tr>
     <td class="p-3 ty-body text-center text-gray-500">1</td>
     <td class="p-3 ty-body text-center text-gray-500">JAVA</td>
     <td class="p-3 ty-body text-center text-gray-500">JAVA의역사</td>
     <td class="p-3 ty-body text-center text-gray-500">26.02.06</td>
     <td class="p-3 ty-body text-center text-gray-500">26.02.09</td>
     <td class="p-3 ty-body text-center text-gray-500">D-3</td>
     <td class="p-3 ty-body text-center text-gray-500">진행중</td>
     <td class="p-3 ty-body text-center text-gray-500">📥</td>
    </tr>
   </tbody>
 </table>
 <!-- 테이블 끝 -->

 <!-- 페이지네이션 시작 -->
 <div class="flex justify-center items-center mt-6">
    <div class="flex gap-1">
      <button class="px-3 py-1 border rounded disabled:opacity-30">이전</button>
      <button>1 2 3 4 5</button>
      <button  class="px-3 py-1 border rounded disabled:opacity-30">다음</button>
    </div>
 </div>
 <!-- 페이지네이션 끝 -->


<!-- 과제등록버튼시작 -->
  <div class="flex justify-end mt-4">
      <button class="bg-blue-600 text-white px-6 py-2.5 rounded-md font-bold hover:bg-blue-700 shadow-md">과제등록</button>
  </div>
<!-- 과제등록버튼끝 -->
    


</template>


<script setup>
import { ref , computed } from 'vue'; 

// 라디오 버튼 시작 
const statusFilter = ref('전체');
const statusOptions = [{label:'전체', value:'전체'},{label:'예정',value:'예정'},{label:'진행중', value:'진행 중'},{label:'마감', value:'마감'}];
//  라디오 버튼 끝 
</script>