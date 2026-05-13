<template>
  <div class="w-full max-w-[420px] mx-auto overflow-hidden px-4">
    <div class="flex gap-2 mb-8 px-4">
      <div :class="['h-1 flex-1 rounded-full transition-all duration-300', step >= 1 ? 'bg-blue-500' : 'bg-gray-200']"></div>
      <div :class="['h-1 flex-1 rounded-full transition-all duration-300', step >= 2 ? 'bg-blue-500' : 'bg-gray-200']"></div>
    </div>

    <Transition :name="direction > 0 ? 'slide-left' : 'slide-right'" mode="out-in" @after-enter="handleAfterEnter">
      <div :key="step" class="min-h-[550px] w-full flex flex-col items-center">
        
        <section v-if="step === 1" class="w-full">
          <FieldSet gap="gap-4">
            <h2 class="text-center ty-title mb-4">회원가입</h2>
            <FieldGroup class="space-y-1">
              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">아이디<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <div class="flex-1 flex items-center gap-2">
                    <Input ref="idInputRef" 
                           v-model="formData.loginID" 
                           class="border-0 focus-visible:ring-0 px-0 h-10" 
                           placeholder="ID" @input="isIdChecked = false" />
                    <Button variant="outline" size="sm" class="h-8 px-2 text-xs shrink-0" @click="handleDuplicateCheck('ID')">중복확인</Button>
                  </div>
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">이름<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <Input ref="nameInputRef" v-model="formData.userName" class="flex-1 border-0 focus-visible:ring-0 px-0 h-10" placeholder="이름" />
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">비밀번호<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <Input ref="passwordInputRef" v-model="formData.password" type="password" class="flex-1 border-0 focus-visible:ring-0 px-0 h-10" placeholder="비밀번호" />
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600 tracking-tighter">비밀번호 확인<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <Input ref="confirmPasswordInputRef" v-model="formData.confirmPassword" type="password" 
                    :class="['flex-1 border-0 focus-visible:ring-0 px-0 h-10', formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword ? 'text-red-500' : '']" 
                    placeholder="비밀번호 확인" />
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">생년월일<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <div class="flex-1 flex items-center gap-2">
                    <Input ref="birth6InputRef"
                           v-model="formData.birth6" 
                           class="w-20 border-0 focus-visible:ring-0 px-0 text-center"
                           @input="handleBirthInput" 
                           placeholder="6자리" 
                           maxlength="6" />
                    <span class="text-gray-300">-</span>
                    <div class="flex items-center gap-1">
                      <Input ref="genderInputRef"
                             v-model="formData.birthGender" 
                             @input="formData.birthGender = formData.birthGender.replace(/[^0-9]/g, '')"
                             class="w-8 border-0 focus-visible:ring-0 px-0 text-center" 
                             maxlength="1" />
                      <span class="text-[12px] text-gray-300 tracking-widest leading-none">●●●●●●</span>
                    </div>
                  </div>
                </div>
              </Field>

              <Button class="w-full !mt-2 h-12" variant="brightBlue" @click="nextStep">다음 단계로</Button>
              <button type="button" class="w-full ty-body mt-4 text-gray-500 hover:text-gray-800 transition-colors py-2" 
                      @click="handleViewChange('login')">이미 계정이 있으신가요?</button>
            </FieldGroup>
          </FieldSet>
        </section>

        <section v-else class="w-full">
          <FieldSet gap="gap-4">
            <h2 class="text-center ty-title font-bold mb-4">상세 정보</h2>
            <FieldGroup class="space-y-0">
              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">이메일<span class="text-red-500 ml-0.5">*</span></FieldLabel>
                  <div class="flex-1 flex items-center gap-2">
                    <Input ref="emailInputRef" v-model="formData.email" class="flex-1 border-0 focus-visible:ring-0 px-0 h-10" placeholder="이메일" @input="isEmailChecked = false" />
                    <Button variant="outline" size="sm" class="h-8 px-2 text-xs shrink-0" @click="handleDuplicateCheck('EMAIL')">중복확인</Button>
                  </div>
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">우편번호</FieldLabel>
                  <div class="flex-1 flex items-center gap-2">
                    <Input v-model="formData.zipCode" readonly class="flex-1 border-0 focus-visible:ring-0 px-0 h-10 bg-gray-50/50" placeholder="우편번호" />
                    <Button variant="outline" size="sm" class="h-8 px-2 text-xs shrink-0" @click="isPostcodeOpen = true">검색</Button>
                  </div>
                </div>
              </Field>

              <Field>
                <div class="flex flex-col gap-1 border-b border-gray-200 py-2">
                  <Input v-model="formData.address" readonly class="border-0 focus-visible:ring-0 px-0 h-10 bg-gray-50/50" placeholder="기본 주소" />
                  <Input v-model="formData.detailAddress" class="border-0 focus-visible:ring-0 px-0 h-10" placeholder="상세주소를 입력하세요" />
                </div>
              </Field>

              <Field>
                <div class="flex items-center gap-4 border-b border-gray-200 py-2">
                  <FieldLabel class="w-28 shrink-0 ty-body font-semibold text-gray-600">연락처</FieldLabel>
                  <Input v-model="formData.tel" class="flex-1 border-0 focus-visible:ring-0 px-0 h-10" maxlength="13" placeholder="'-' 없이 숫자만 입력" />
                </div>
              </Field>

              <div class="flex gap-3 mt-10">
                <Button variant="outline" class="flex-1 h-12" @click="prevStep">이전</Button>
                <Button class="flex-[2] h-12" variant="brightBlue" @click="handleSignup">가입하기</Button>
              </div>
            </FieldGroup>
          </FieldSet>
        </section>

      </div>
    </Transition>

    <Teleport to="body">
      <div v-if="isPostcodeOpen" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" @click="isPostcodeOpen = false">
        <div class="relative w-[400px] h-[500px] overflow-y-auto bg-white p-4 rounded-lg shadow-xl" @click.stop>
          <VueDaumPostcode @complete="handleAddressComplete" />
        </div>
      </div>
    </Teleport>

    <LoginModal :is-open="modalConfig.isOpen" title="알림" @close="closeModal" @after-leave="handleModalClosed">
      {{ modalConfig.message }}
    </LoginModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue';
import { VueDaumPostcode } from "vue-daum-postcode";
import Field from '../components/ui/Field.vue';
import FieldLabel from '../components/ui/FieldLabel.vue';
import FieldGroup from '../components/ui/FieldGroup.vue';
import FieldSet from '../components/ui/FieldSet.vue';
import Input from '../components/ui/Input.vue';
import LoginModal from '../components/LoginModal.vue';
import Button from '../components/ui/Button.vue';
import { useAuthStore } from '../stores/auth';

interface Props { setView?: (view: string) => void; }
const props = defineProps<Props>();
const emit = defineEmits(['change-view']);
const auth = useAuthStore();

// 각 입력 필드에 ref 선언
const idInputRef = ref<any>(null);    // Step 1: 아이디
const nameInputRef = ref<any>(null);
const passwordInputRef = ref<any>(null);
const confirmPasswordInputRef = ref<any>(null);
const birth6InputRef = ref<any>(null);
const emailInputRef = ref<any>(null); // Step 2: 이메일
const genderInputRef = ref<any>(null); // 주민번호 뒷자리

const focusTarget = ref<any>(null); // 다음 포커스를 줄 요소를 저장할 변수

const step = ref(1);
const direction = ref(0);
const isPostcodeOpen = ref(false);
const isIdChecked = ref(false);
const isEmailChecked = ref(false);



const modalConfig = reactive({ isOpen: false, message: "", isSuccess: false });

const formData = reactive({
  loginID: "", userName: "", password: "", confirmPassword: "",
  birth6: "", birthGender: "", email: "", zipCode: "",
  address: "", detailAddress: "", tel: "", action: "I",
});


// 애니메이션 종료 후 호출되는 함수
const handleAfterEnter = () => {
  if (step.value === 1) {
      idInputRef.value?.focus();
    } else if (step.value === 2) {
      emailInputRef.value?.focus();
  }
};

// 화면 진입 시 실행
onMounted(()=> {
  nextTick(() => {
    idInputRef.value?.focus();
  });
});

// 주민번호 앞자리 입력 후 focus 이동
const handleBirthInput = (e:Event) => {
  const value = (e.target as HTMLInputElement).value;

  formData.birth6 = value.replace(/[^0-9]/g, "");

  if(formData.birth6.length === 6){
    genderInputRef.value?.focus();
  }
}

const closeModal = () => {
  modalConfig.isOpen = false;
  if (modalConfig.isSuccess) {
      emit('change-view', 'login');
  } else {
      // 에러 확인 후 해당 입력창으로 자동 포커스
      // focusTarget.value가 Ref 객체이므로 그 안의 실제 인스턴스(.value)에 접근하여 focus() 실행
      setTimeout(() => {
              if (focusTarget.value && focusTarget.value.value) {
                focusTarget.value.value.focus();
                focusTarget.value = null; 
              }
            }, 100); //모달 닫히는 시간 고려
  }
};

// 모달이 화면에서 완전히 사라진 후 실행되는 훅
const handleModalClosed = () => {
  if (!modalConfig.isSuccess && focusTarget.value) {
    // 이제 모달이 사라졌으므로 방해 요소가 없습니다.
    focusTarget.value.focus();
    focusTarget.value = null; 
  }
};

const handleError = (msg: string, targetRef?:any) => {
  modalConfig.isOpen = true;
  modalConfig.message = msg;
  modalConfig.isSuccess = false;

  if (targetRef) {
    focusTarget.value = targetRef;
  }
  return false;
};

const handleViewChange = (view: string) => {
  if (props.setView) props.setView(view);
  emit('change-view', view);
};

// --- 유효성 검사 (Step 1에서는 1단계 필드만!) ---
const validateStep1 = () => {
  // 조건식
  const idRegex = /^[a-zA-Z0-9]{4,12}$/; // 영문/숫자 4~12자
  const nameRegex = /^[가-힣]{2,10}$/; // 완성형 한글 2~10자
  const numRegex = /^[0-9]+$/; // 숫자만 허용
  const genderRegex = /^[1-8]$/; // 1~8 만 허용

  if (!idRegex.test(formData.loginID)) return handleError("아이디는 영문 및 숫자 조합 4~12자로 입력해주세요.", idInputRef);
  if (!formData.loginID) return handleError("아이디를 입력해주세요.", idInputRef);
  if (!isIdChecked.value) return handleError("아이디 중복 확인이 필요합니다.", idInputRef);
  if (!formData.userName) return handleError("이름을 입력해주세요.", nameInputRef);
  if (!nameRegex.test(formData.userName)) return handleError("이름을 올바르게 입력해주세요.", nameInputRef);
  if (!formData.password) return handleError("비밀번호를 입력해주세요.",passwordInputRef);
  if (formData.password !== formData.confirmPassword) return handleError("비밀번호가 일치하지 않습니다.",confirmPasswordInputRef);
  if (!numRegex.test(formData.birth6) || formData.birth6.length < 6) return handleError("생년월일은 숫자 6자리로 입력해주세요.",birth6InputRef);
  if (!genderRegex.test(formData.birthGender)) return handleError("주민번호 뒷자리를 정확히 입력해주세요.",genderInputRef);
  return true;
};

// --- 아이디/이메일 중복 체크  ---
const handleDuplicateCheck = async (type: 'ID' | 'EMAIL') => {
  const value = type === 'ID' ? formData.loginID : formData.email;
  const target = type === 'ID' ? idInputRef : emailInputRef;

  if (!value) return handleError(`${type === 'ID' ? '아이디' : '이메일'}를 입력해주세요.`, target);

  // 아이디 형식 체크
  if (type === 'ID' && !/^[a-zA-Z0-9]{4,12}$/.test(value)) {
        return handleError("아이디는 영문 및 숫자 조합 4~12자로 입력해주세요.",idInputRef);
    }

  // 이메일 형식 체크
  if (type === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return handleError("올바른 이메일 형식이 아닙니다.", emailInputRef);
  }

  try {
    const count = await auth.checkDuplicate(type, value);
    if (count === 0) {
      handleError("사용 가능합니다.",nameInputRef);
      if (type === 'ID') isIdChecked.value = true;
      else isEmailChecked.value = true;
    } else {
      handleError(`이미 사용 중인 ${type === 'ID' ? '아이디' : '이메일'}입니다.`, target);
    }
  } catch (e) {
    handleError("중복 체크 중 오류가 발생했습니다.",target);
  }
};

const handleAddressComplete = (data: any) => {
  let fullAddress = data.address;
  let extraAddress = "";
  if (data.addressType === "R") {
    if (data.bname !== "") extraAddress += data.bname;
    if (data.buildingName !== "") extraAddress += extraAddress !== "" ? `, ${data.buildingName}` : data.buildingName;
    fullAddress += extraAddress !== "" ? ` (${extraAddress})` : "";
  }
  formData.zipCode = data.zonecode;
  formData.address = fullAddress;
  isPostcodeOpen.value = false;
};

const handleSignup = async () => {
  // 최종 이메일 체크
  if (!isEmailChecked.value) return handleError("이메일 중복 확인이 필요합니다.", emailInputRef);
  
  try {
    let yearPrefix = (["1", "2", "5", "6"].includes(formData.birthGender)) ? "19" : "20";
    const formattedTel = formData.tel.replace(/[^0-9]/g, "").replace(/^(\d{2,3})(\d{3,4})(\d{4})$/, "$1-$2-$3");
    const finalBirthday = yearPrefix + formData.birth6 + formData.birthGender;

    const params = new URLSearchParams({ ...formData, birthday: finalBirthday, tel: formattedTel });

    const data = await auth.register(params);

    if (data.result === 'SUCCESS') {
      modalConfig.message = "회원가입을 축하합니다!";
      modalConfig.isSuccess = true; // 이 값이 true여야 나중에 로그인창으로 넘어감
      modalConfig.isOpen = true;
    }

  } catch (e:any) { handleError(e.message || "서버 통신 에러가 발생했습니다."); }
};

const nextStep = () => { if (validateStep1()) { direction.value = 1; step.value = 2; } };
const prevStep = () => { direction.value = -1; step.value = 1; };
</script>

<style scoped>
.slide-left-enter-active, .slide-left-leave-active,
.slide-right-enter-active, .slide-right-leave-active { transition: all 0.3s ease-out; }
.slide-left-enter-from { transform: translateX(30px); opacity: 0; }
.slide-left-leave-to { transform: translateX(-30px); opacity: 0; }
.slide-right-enter-from { transform: translateX(-30px); opacity: 0; }
.slide-right-leave-to { transform: translateX(30px); opacity: 0; }
</style>