<template>
  <section class="space-y-4">
    <h3 class="text-xl font-bold text-gray-800">수강 현황</h3>
    <div class="overflow-x-auto border rounded-lg shadow-sm">
      <table class="w-full text-sm text-center border-collapse bg-white">
        <thead class="bg-gray-50 text-gray-700 font-semibold border-b">
          <tr>
            <th class="py-4 px-2">NO</th>
            <th class="py-4 px-2 text-left">수강과목</th>
            <th class="py-4 px-2">평균점수</th>
            <th class="py-4 px-2">성적</th>
          </tr>
        </thead>
        <tbody class="divide-y text-gray-600">
          <tr v-for="(item, index) in courses" :key="item.courseId || index" class="hover:bg-gray-50">
            <td class="py-4">{{ index + 1 }}</td>
            <td class="py-4 text-left px-2">
              <button 
                @click="$emit('open-period', item.courseId)"
                class="text-blue-600 hover:underline font-medium"
              >
                {{ item.courseName }}
              </button>
            </td>
            <td class="py-4">
              {{ item.myAvgScore != null ? item.myAvgScore.toFixed(1) : "-" }}
            </td>
            <td class="py-4">
              <span :class="{'text-red-500': item.grade === 'F'}">
                {{ item.grade || "-" }}
              </span>
            </td>
          </tr>
          <tr v-if="!courses || courses.length === 0">
            <td colspan="4" class="py-10 text-gray-400">수강 중인 과정이 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ courses: any[] }>();
defineEmits(['open-period']);
</script>