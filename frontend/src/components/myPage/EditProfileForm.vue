<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
    <div class="flex flex-col items-center space-y-4 border-r border-gray-100 pr-8">
      <div class="relative group">
        <img :src="profileUrl" class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg" />
        <button @click="showPhotoModal = true" class="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs">
          사진 변경
        </button>
      </div>
      <p class="text-[12px] text-gray-400">JPG, PNG 최대 2MB</p>
    </div>

    <div class="md:col-span-2 space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-bold text-gray-500 mb-1">아이디</label>
          <input :value="user.loginID" readonly 
                  class="ty-input w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded text-sm text-gray-400" />
        </div>
        <div>
          <label class="block text-xs font-bold text-gray-500 mb-1">비밀번호</label>
          <button @click="$emit('open-password')" class="w-full px-3 py-2 border border-blue-200 text-blue-600 text-sm rounded font-medium hover:bg-blue-50">
            비밀번호 변경하기
          </button>
        </div>
      </div>

      <div>
        <label class="block text-xs font-bold text-gray-500 mb-1">이메일</label>
        <input v-model="formData.email" type="email" class="ty-input w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
      </div>

      <div class="space-y-2">
        <label class="block text-xs font-bold text-gray-500 mb-1">주소</label>
        <div class="flex gap-2">
          <input v-model="formData.zipcode" readonly class="w-24 px-3 py-2 bg-gray-50 border border-gray-200 rounded text-sm" />
          <button type="button" @click="isPostcodeOpen = true" class="px-4 py-2 bg-slate-700 text-white text-xs rounded hover:bg-slate-800">주소 검색</button>
        </div>
        <input v-model="formData.addr1" readonly class="ty-input w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded text-sm" />
        <input v-model="formData.addr2" placeholder="상세주소 입력" class="ty-input w-full px-3 py-2 border border-gray-300 rounded text-sm" />
      </div>

      <Teleport to="body">
        <div
            v-if="isPostcodeOpen"
            class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
            @click.self="isPostcodeOpen = false"
        >
            <div class="relative w-[420px] bg-white rounded-lg shadow-lg p-4">
            <button
                class="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
                @click="isPostcodeOpen = false"
            >
                ✕
            </button>

            <VueDaumPostcode @complete="handleAddressComplete" />
            </div>
        </div>
      </Teleport>

      <div class="flex justify-end gap-2 mt-6">
        <button @click="handleSave" :disabled="saving" class="px-8 py-2.5 bg-blue-600 text-white font-bold rounded shadow-md hover:bg-blue-700 transition">
            {{ saving ? "저장 중..." : "저장하기" }}
        </button>
      </div>
    </div>
    
    <PhotoUploadModal 
        v-if="showPhotoModal"
        :user="user" 
        @close="showPhotoModal = false" 
        @success="onPhotoSuccess"
        @notify="emit('notify', $event)"
        @confirm="emit('confirm', $event)"
      />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { studentApi } from '../../stores/myPage/stuApi';
import PhotoUploadModal from './PhotoUploadModal.vue';
import { VueDaumPostcode } from 'vue-daum-postcode';
import { API_BASE } from '../../lib/api';

const props = defineProps<{ user: any }>();
const emit = defineEmits<{
  (e: "close"): void;
  (e:"refresh"):void;
  (e:"open-password"):void;
  (e: "notify", payload: { title: string; content: string; afterClose?: () => void }): void;
  (e: "confirm", payload: { title: string; content: string; onConfirm: () => void | Promise<void> }): void;
}>();

const saving = ref(false);

const isPostcodeOpen = ref(false);

const showPhotoModal = ref(false);

const profileUrl = computed(() => {
  const base = props.user?.imgLogiPath ?? "";
  const name = props.user?.imgName ?? "default_img.jpg";
  const sep = base && !base.endsWith("/") ? "/" : "";
  return `${API_BASE}${base}${sep}${name}`;
});

const onPhotoSuccess = () => {
  emit("refresh");
};

const formData = reactive({
  email: "",
  zipcode: "",
  addr1: "",
  addr2: "",
});

watch(
  () => props.user,
  (u) => {
    formData.email = u?.email ?? "";
    formData.zipcode = u?.zipcode ?? "";
    formData.addr1 = u?.addr1 ?? "";
    formData.addr2 = u?.addr2 ?? "";
  },
  { immediate: true }
);

const handleSave = async () => {

  if(!formData.email.includes('@')){
    emit("notify", { title: "입력 오류", content: "유효한 이메일 형식이 아닙니다." });
    return;
  }

  emit("confirm", {
    title: "저장 확인",
    content: "정보를 수정하시겠습니까?",
    onConfirm: async () => {
      try {
        saving.value = true;

        const res = await studentApi.updateUserInfo({
          loginID: props.user.loginID,
          email: formData.email,
          zipcode: formData.zipcode,
          addr1: formData.addr1,
          addr2: formData.addr2,
        });

        if (res?.result === "SUCCESS") {
          // 성공 안내는 notify로, 닫힌 뒤 후속 동작은 afterClose
          emit("notify", {
            title: "완료",
            content: "저장 완료되었습니다.",
            afterClose: () => {
              emit("refresh");
              emit("close");
            },
          });
          return;
        }

        emit("notify", { title: "실패", content: "저장 중 오류가 발생했습니다." });
      } catch (e) {
        console.error(e);
        emit("notify", { title: "통신 에러", content: "서버 통신 오류" });
      } finally {
        saving.value = false;
      }
    },
  });
};

const handleAddressComplete = (data: any) => {
  formData.zipcode = data.zonecode;
  formData.addr1 = data.address;
  // 상세주소는 사용자가 입력하니 유지/비우기 선택
  // formData.addr2 = "";
  isPostcodeOpen.value = false;
};
</script>