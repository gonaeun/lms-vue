<template>
  <div v-if="user" class="bg-gray-100 p-8 rounded-[20px] shadow-inner text-[#444] leading-8 text-[15px] w-full h-full">
    <div class="grid grid-cols-[100px_1fr] gap-y-1">
      <span class="font-bold">아이디:</span> <span>{{ user.loginID }}</span>
      <span class="font-bold">이름:</span> <span>{{ user.name }}</span>
      <span class="font-bold">전화번호:</span> <span>{{ user.phone }}</span>
      <span class="font-bold">이메일:</span> <span>{{ user.email }}</span>
      <span class="font-bold">구분:</span> <span>{{ userTypeMap[user.userType] || '일반' }}</span>
      
      <template v-if="showResume">
        <span class="font-bold">이력서:</span>
        <div class="flex items-center">
          <button
            v-if="user.resumeName"
            type="button"
            @click="handleDownload"
            class="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-4 text-left"
          >
            {{ prettyResumeName }}
          </button>
          <span v-else class="text-gray-400 italic text-sm">등록된 이력서 없음</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { studentApi } from '../../stores/myPage/stuApi';



const props = defineProps<{
  user: any;
  showResume: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
}>();


const userTypeMap: Record<string, string> = {
  S: '교육생',
  I: '강사',
  A: '관리자'
};

const prettyResumeName = computed(()=>{
  const v = props.user?.resumeName;
  if(!v) return "";

  const first = v.indexOf("_");
  if(first < 0) return v;
  const second = v.indexOf("_",first+1);
  if(second < 0) return v;

  return v.substring(second + 1);
});

const handleDownload = async () => {
  if (!props.user?.resumeId || !props.user?.resumeName) return;
  
  try {
    // API 레이어에 정의한 다운로드 함수 호출
    await studentApi.downloadResume(props.user.resumeId, props.user.resumeName);
  } catch (error) {
    emit("notify",{title:"통신 에러",content:"이력서 다운로드에 실패했습니다."});
  }
};
</script>