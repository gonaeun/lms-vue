<script setup>
import { reactive } from 'vue';
import Button from "../ui/Button.vue";
import Input from "../ui/Input.vue";
import Label from "../ui/Label.vue";
import FieldGroup from "../ui/FieldGroup.vue";

const emit = defineEmits(['search']);

// 기존 JSP 파라미터 명칭 유지 (searchKey, sname 등)
const searchInfo = reactive({
  oname: 'title', // 기본값을 'title'로 세팅하면 더 편합니다.
  sname: '',
  search_sdate: '',
  search_edate: ''
});

/**
 * [로직 유지] 시작일 선택 시 1년 뒤 자동 세팅 (fSearchDate)
 */
const autoSetEndDate = () => {
  if (!searchInfo.search_sdate) return;
  const sDate = new Date(searchInfo.search_sdate);
  sDate.setFullYear(sDate.getFullYear() + 1);
  searchInfo.search_edate = sDate.toISOString().split('T')[0];
};

/**
 * 검색 실행
 */
const onSearch = () => {
  // 날짜 유효성 체크 추가
  if (searchInfo.search_sdate && searchInfo.search_edate && searchInfo.search_sdate > searchInfo.search_edate) {
    alert("시작일이 종료일보다 늦을 수 없습니다.");
    return;
  }
  emit('search', { ...searchInfo });
};

/**
 * 초기화 로직
 */
const onReset = () => {
  searchInfo.searchKey = 'title';
  searchInfo.sname = '';
  searchInfo.search_sdate = '';
  searchInfo.search_edate = '';
  onSearch();
};
</script>

<template>
  <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
      
      <div class="md:col-span-5">
        <FieldGroup>
          <Label class="text-slate-600 font-semibold mb-1">강의 검색</Label>
          <div class="flex gap-2">
            <select 
              v-model="searchInfo.oname"
              class="border border-slate-300 rounded-md px-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="title">과목</option>
            </select>
            <Input 
              v-model="searchInfo.sname" 
              placeholder="검색어를 입력하세요..." 
              class="flex-1 focus:border-blue-500"
              @keyup.enter="onSearch"
            />
          </div>
        </FieldGroup>
      </div>

      <div class="md:col-span-4">
        <FieldGroup>
          <Label class="text-slate-600 font-semibold mb-1">조회 기간</Label>
          <div class="flex items-center gap-2">
            <Input 
              type="date" 
              v-model="searchInfo.search_sdate" 
              class="flex-1" 
              @change="autoSetEndDate"
            />
            <span class="text-slate-400">~</span>
            <Input 
              type="date" 
              v-model="searchInfo.search_edate" 
              class="flex-1" 
            />
          </div>
        </FieldGroup>
      </div>

      <div class="md:col-span-3 flex gap-2">
        <Button 
          variant="outline" 
          class="flex-1"
          @click="onReset"
        >
          초기화
        </Button>
        <Button 
          variant="brightBlue" 
          class="flex-[2]"
          @click="onSearch"
        >
          <span class="mr-2">🔍</span> 검색
        </Button>
      </div>

    </div>
  </div>
</template>