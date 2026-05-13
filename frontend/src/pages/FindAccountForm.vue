<template>
  <div class="w-full max-w-[300px] flex flex-col gap-4">
    <FieldSet>
      <FieldGroup class="space-y-0">
        <div
          :class="['border-b pb-4 transition-opacity duration-200 cursor-pointer', 
                   activeTab === 'pw' ? 'opacity-30' : 'opacity-100']"
          @click="activeTab = 'id'"
        >
          <h3 :class="['ty-title font-bold mb-3', activeTab === 'id' ? 'text-blue-600' : 'text-gray-400']">
            아이디 찾기
          </h3>
          <Field>
            <div class="flex items-center gap-2">
              <FieldLabel class="w-24 ty-body mt-1">이메일</FieldLabel>
              <Input
                ref="firstInputRef"
                v-model="emailForId"
                class="flex-1 pb-3 pt-3 ty-body border-0 border-b-2 border-gray-300 rounded-none px-0 focus-visible:ring-0"
                placeholder="등록된 이메일"
                :disabled="activeTab !== 'id' || isLoading"
                @focus="activeTab = 'id'"
                @keydown.enter="handleFindID"
              />
            </div>
          </Field>
        </div>

        <div
          :class="['pt-4 transition-opacity duration-200 cursor-pointer', 
                   activeTab === 'id' ? 'opacity-30' : 'opacity-100']"
          @click="activeTab = 'pw'"
        >
          <h3 :class="['ty-title font-bold mb-3', activeTab === 'pw' ? 'text-blue-600' : 'text-gray-400']">
            비밀번호 찾기
          </h3>
          <div class="space-y-2">
            <Field>
              <div class="flex items-center gap-2">
                <FieldLabel class="w-24 ty-body mt-1">아이디</FieldLabel>
                <Input
                  ref="pwIdInputRef"
                  v-model="userId"
                  class="flex-1 pb-3 pt-3 ty-body border-0 border-b-2 border-gray-300 rounded-none px-0 focus-visible:ring-0"
                  placeholder="가입한 아이디"
                  :disabled="activeTab !== 'pw' || isLoading"
                  @focus="activeTab = 'pw'"
                  @keydown.enter="handleFindPW"
                />
              </div>
            </Field>
            <Field>
              <div class="flex items-center gap-2">
                <FieldLabel class="w-24 ty-body mt-1">이메일</FieldLabel>
                <Input
                  v-model="emailForPw"
                  class="flex-1 pb-3 pt-3 ty-body border-0 border-b-2 border-gray-300 rounded-none px-0 focus-visible:ring-0"
                  placeholder="등록된 이메일"
                  :disabled="activeTab !== 'pw' || isLoading"
                  @focus="activeTab = 'pw'"
                  @keydown.enter="handleFindPW"
                />
              </div>
            </Field>
          </div>
        </div>
      </FieldGroup>

      <Button
        size="xl"
        class="w-full h-16 font-bold text-[16px] mt-6"
        variant="brightBlue"
        :disabled="isSubmitDisabled"
        @click="activeTab === 'id' ? handleFindID() : handleFindPW()"
      >
        {{ isLoading ? "처리 중..." : buttonText }}
      </Button>

      <Button
        size="xl"
        class="w-full h-14 text-[14px] mt-1"
        variant="ghost"
        @click="$emit('change-view', 'login')"
        @keydown="handleTabCycle"
      >
        로그인 화면으로 돌아가기
      </Button>
    </FieldSet>

    <LoginModal
      :is-open="modalConfig.isOpen"
      :title="modalConfig.title"
      @close="handleModalClose"
    >
      <div v-html="modalConfig.content" class="whitespace-pre-wrap leading-relaxed">
      </div>
    </LoginModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue';
import Field from '../components/ui/Field.vue';
import FieldGroup from '../components/ui/FieldGroup.vue';
import FieldLabel from '../components/ui/FieldLabel.vue';
import FieldSet from '../components/ui/FieldSet.vue';
import Input from '../components/ui/Input.vue';
import Button from '../components/ui/Button.vue';
import LoginModal from '../components/LoginModal.vue';
import { useAuthStore } from '../stores/auth';

const props = defineProps<{
  setView?: (view: string) => void;
}>();

const emit = defineEmits(['change-view']);
const auth = useAuthStore();

// 상태 관리
const activeTab = ref('id');
const isLoading = ref(false);
const emailForId = ref("");
const emailForPw = ref("");
const userId = ref("");

const modalConfig = reactive({
  isOpen: false,
  title: "",
  content: "",
  onClose: null as (() => void) | null,
});

// Ref 참조 (컴포넌트 인스턴스)
const firstInputRef = ref<any>(null);
const pwIdInputRef = ref<any>(null);

const buttonText = computed(() => activeTab.value === 'id' ? "아이디 찾기" : "비밀번호 찾기");

// 아이디/비밀번호 찾기 버튼 활성화 조건
const isidBtnDisabled = computed(()=> {
  return !emailForId.value.trim();
});

const isPwBtnDisabled = computed(()=>{
  return !userId.value.trim() || !emailForPw.value.trim();
});

const isSubmitDisabled = computed(()=>{
  if(isLoading.value) return true;
  return activeTab.value === 'id' ? isidBtnDisabled.value : isPwBtnDisabled.value;
})

// 모달 제어
const openModal = (title: string, content: string, customClose: (() => void) | null = null) => {
  modalConfig.title = title;
  modalConfig.content = content;
  modalConfig.onClose = customClose;
  modalConfig.isOpen = true;
};

const handleModalClose = () => {
  if (modalConfig.onClose) {
    modalConfig.onClose();
  } else {
    modalConfig.isOpen = false;
  }
};

// 아이디 찾기
const handleFindID = async () => {
  if (!emailForId.value) return openModal("알림", "이메일을 입력해주세요.");
  isLoading.value = true;
  try {
    
    const message = await auth.findId(emailForId.value);

    if (message.includes("[")) {
      const fullId = message.match(/\[(.*?)\]/)?.[1] || "";
      const maskedId = fullId.slice(0, -1) + "*";
      
      openModal(
        "아이디 찾기 결과",
        `찾으시는 아이디는 <span class="text-blue-600 font-bold">[${maskedId}]</span> 입니다.`,
        () => {
          modalConfig.isOpen = false;
          activeTab.value = "pw";
          emailForPw.value = emailForId.value;
          nextTick(() => pwIdInputRef.value?.$el?.querySelector('input')?.focus() || pwIdInputRef.value?.focus());
        }
      );
    } else {
      openModal("알림", message);
    }
  } catch (error) {
    openModal("에러", "아이디 찾기 도중 오류가 발생했습니다.");
  } finally {
    isLoading.value = false;
  }
};

// 비밀번호 찾기
const handleFindPW = async () => {
  if (!userId.value || !emailForPw.value)
    return openModal("알림", "아이디와 이메일을 모두 입력해주세요.");
  isLoading.value = true;
  try {
    
    const message = await auth.findPassword(userId.value, emailForPw.value);

    if (message.includes("발급했습니다") || message.includes("성공")) {
      openModal("비밀번호 재발급", message, () => emit('change-view', 'login'));
    } else {
      openModal("알림", message);
    }
  } catch (error) {
    openModal("에러", "비밀번호 찾기 도중 오류가 발생했습니다.");
  } finally {
    isLoading.value = false;
  }
};

// 탭 순환 제어 (Accessibility)
const handleTabCycle = (e: KeyboardEvent) => {
  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    firstInputRef.value?.$el?.querySelector('input')?.focus() || firstInputRef.value?.focus();
  }
};

onMounted(() => {
  setTimeout(() => {
    // Input 컴포넌트가 커스텀 컴포넌트일 경우 $el을 통해 접근하거나 컴포넌트 내부 focus 메서드 호출
    const input = firstInputRef.value?.$el?.querySelector('input') || firstInputRef.value;
    input?.focus();
  }, 100);
});
</script>