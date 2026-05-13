<template>
  <div>
    <form @submit.prevent="onSubmit" class="w-full max-w-[250px] flex flex-col gap-6">
      <FieldSet>
        <FieldGroup class="space-y-0">
          <Field>
            <div class="flex items-center gap-2">
              <FieldLabel
                for="id"
                class="w-24 flex-shrink-0 !text-[16px] font-semibold pt-2"
              >
                아이디
              </FieldLabel>
              <Input
                autofocus
                id="id"
                type="text"
                placeholder="ID"
                v-model="loginInfo.id"
                @input="handleIdInput"
                :class="[
                  'flex-1 pb-4 pt-4 !text-[16px] border-0 border-b-2 rounded-none px-0 focus-visible:ring-0 placeholder:text-gray-300',
                  loginInfo.id.length > 0 && loginInfo.id.length < 3 ? 'border-red-500' : 'border-gray-300'
                ]"
              />
            </div>
            <FieldError v-if="showError" 
              :errors="[{ message: '아이디는 3자 이상 입력해주세요.' }]" 
              class="ml-24" />            
          </Field>
          
          <Field>
            <div class="flex items-center gap-2">
              <FieldLabel
                for="password"
                class="w-24 flex-shrink-0 !text-[16px] font-semibold pt-2"
              >
                비밀번호
              </FieldLabel>
              <Input
                id="password"
                type="password"
                placeholder="PASSWORD"
                v-model="loginInfo.password"
                autocomplete="off" 
                @input="handlePwInput"
                :class="[
                  'flex-1 pb-4 pt-4 !text-[16px] border-0 border-b-2 rounded-none px-0 focus-visible:ring-0 placeholder:text-gray-300',
                  loginInfo.password.length > 0 && loginInfo.password.length < 3 ? 'border-red-500' : 'border-gray-300'
                ]"
              />
            </div>
          </Field>
          <FieldError class="text-center" />
        </FieldGroup>

        <div class="flex items-center gap-2 ml-2">
          <input
            type="checkbox"
            id="remember"
            class="w-4 h-4 ml-2 -mb-2 cursor-pointer accent-blue-500"
            v-model="rememberMe"
          />
          <label
            for="remember"
            class="text-[13px] font-medium text-gray-600 cursor-pointer pl-1 mb-[-6px]"
          >
            아이디 저장
          </label>
        </div>

        <div class="flex justify-center items-center gap-2 mt-4 text-[13px] text-gray-500 font-medium">
          <button
            type="button"
            @click="$emit('change-view', 'signup')"
            class="hover:text-blue-600 hover:underline"
          >
            회원가입
          </button>
          <span class="text-gray-300">|</span>
          <button
            type="button"
            @click="$emit('change-view', 'find')"
            class="hover:text-blue-600 hover:underline"
          >
            아이디 & 비밀번호 찾기
          </button>
        </div>

        <Button
          size="xl"
          class="h-14 font-bold text-[24px]"
          variant="brightBlue"
          :disabled="isLoading || !loginInfo.id || !loginInfo.password"
        >
          {{ isLoading ? "로그인 중..." : "Login" }}
        </Button>
      </FieldSet>
    </form>

    <LoginModal
      :is-open="modalConfig.isOpen"
      :title="modalConfig.title"
      @close="closeModal"
    >
      {{ modalConfig.content }}
    </LoginModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';

import Field from '../components/ui/Field.vue';
import FieldLabel from '../components/ui/FieldLabel.vue';
import FieldGroup from '../components/ui/FieldGroup.vue';
import FieldSet from '../components/ui/FieldSet.vue';
import FieldError from '../components/ui/FieldError.vue';
import  Input  from '../components/ui/Input.vue';
import LoginModal from '../components/LoginModal.vue';
import Button from '../components/ui/Button.vue';
import { useAuthStore } from '../stores/auth';


// Props & Emits 정의
const emit = defineEmits(['change-view']);

const router = useRouter();
const auth = useAuthStore();

// 상태 관리
const loginInfo = reactive({ id: "", password: "" });
const rememberMe = ref(false);
const isLoading = ref(false);
const showError = ref(false);
const serverErrorMessage = ref("");

const modalConfig = reactive({
  isOpen: false,
  title: "",
  content: "",
});

// 공백 제거 핸들러
const handleIdInput = () => {
  loginInfo.id = loginInfo.id.replace(/\s+/g, "");
};
const handlePwInput = () => {
  loginInfo.password = loginInfo.password.replace(/\s+/g, "");
};

const closeModal = () => {
  modalConfig.isOpen = false;
};

// Lifecycle: 아이디 저장 불러오기
onMounted(() => {
  const savedId = localStorage.getItem("savedId");
  if (savedId) {
    loginInfo.id = savedId;
    rememberMe.value = true;
  }
});

// 로그인 제출
const onSubmit = async () => {
  
  if (isLoading.value) return;
  serverErrorMessage.value = ""; 

  if(loginInfo.id.length>0 && loginInfo.id.length <3){
    showError.value = true;
    return;
  }
  showError.value = false;

  const trimmedId = loginInfo.id.trim();
  const trimmedPw = loginInfo.password.trim();

  if (!trimmedId || !trimmedPw) {
    modalConfig.isOpen = true;
    modalConfig.title = "입력 오류";
    modalConfig.content = "아이디/비밀번호를 입력해주세요.";
    return;
  }

  isLoading.value = true;

  const params = new URLSearchParams();
  params.append("lgn_Id", trimmedId);
  params.append("pwd", trimmedPw);

  try {
    await auth.login(trimmedId, trimmedPw);

    if (rememberMe.value) {
          localStorage.setItem("savedId", trimmedId);
        } else {
          localStorage.removeItem("savedId");
    } 

    await router.push(auth.homePath);

  } catch (error) {
    console.error("통신 에러:", error);
    serverErrorMessage.value = "아이디 또는 비밀번호를 확인해주세요.";
    modalConfig.isOpen = true;
    modalConfig.title = "통신 에러";
    modalConfig.content = serverErrorMessage.value;
  } finally {
    isLoading.value = false;
  }
};
</script>