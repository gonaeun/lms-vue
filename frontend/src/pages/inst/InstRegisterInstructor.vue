<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { VueDaumPostcode } from 'vue-daum-postcode';
import Input from '../../components/ui/Input.vue';
import Button from '../../components/ui/Button.vue';
import Modal from '../../components/common/Modal.vue';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const route = useRoute();
const router = useRouter();

const registerId = computed(() => String(route.query.id ?? '').trim());

const form = reactive({
  loginID: '',
  name: '',
  password: '',
  chkpassword: '',
  zipcode: '',
  addr1: '',
  addr2: '',
  birth1: '',
  birth2: '',
  phone1: '',
  phone2: '',
  phone3: '',
  email: '',
  edu_level: '',
  career: '',
});

const loading = ref(false);
const submitting = ref(false);
const error = ref('');

const isPostcodeOpen = ref(false);

const profileImg = ref<File | null>(null);
const profileFileName = ref('');
const previewUrl = ref('');
const initialPreviewUrl = ref('');

const successOpen = ref(false);

const passwordMismatch = computed(
  () => form.password && form.chkpassword && form.password !== form.chkpassword,
);

const birthInvalid = computed(() => form.birth1.length > 0 && form.birth1.length !== 8);

function isValidBirth(yyyymmdd: string) {
  if (!/^\d{8}$/.test(yyyymmdd)) return false;
  const year = Number(yyyymmdd.slice(0, 4));
  const month = Number(yyyymmdd.slice(4, 6));
  const day = Number(yyyymmdd.slice(6, 8));
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  const isValid =
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day;
  if (!isValid) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return d.getTime() <= today.getTime();
}

const birthError = computed(() => {
  if (!form.birth1) return '';
  if (birthInvalid.value) return '8자리로 입력해주세요.';
  if (form.birth1.length === 8 && !isValidBirth(form.birth1)) {
    const year = Number(form.birth1.slice(0, 4));
    const month = Number(form.birth1.slice(4, 6));
    const day = Number(form.birth1.slice(6, 8));
    const d = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    if (d.getTime() > today.getTime()) return '미래 날짜는 입력할 수 없습니다.';
    return '유효한 날짜가 아닙니다.';
  }
  return '';
});

const phoneInvalid = computed(() => {
  const any = form.phone1.length > 0 || form.phone2.length > 0 || form.phone3.length > 0;
  if (!any) return false;
  if (form.phone1.length < 2 || form.phone1.length > 3) return true;
  if (form.phone2.length !== 4) return true;
  if (form.phone3.length !== 4) return true;
  return false;
});

const phoneError = computed(() => {
  if (!phoneInvalid.value) return '';
  return '연락처는 2~3-4-4 자리로 입력해주세요.';
});

function onlyDigits(v: string, maxLen?: number) {
  const cleaned = v.replace(/[^0-9]/g, '');
  if (maxLen) return cleaned.slice(0, maxLen);
  return cleaned;
}

async function fetchInit() {
  if (!registerId.value) {
    error.value = '올바른 접근 방식이 아닙니다.';
    return;
  }

  loading.value = true;
  try {
    const res = await axios.post(
      `${API_BASE}/api/inst/registerInstructorInfo`,
      { id: registerId.value },
      { headers: { 'Content-Type': 'application/json' } },
    );
    const data = res.data ?? {};
    if (data.result === 'SUCCESS') {
      form.loginID = registerId.value;
      form.email = data.email ?? '';
      if (data.photoUrl) {
        const url = `${API_BASE}${data.photoUrl}`;
        previewUrl.value = url;
        initialPreviewUrl.value = url;
      }
    } else {
      error.value = data.msg || '초기 정보를 불러오지 못했습니다.';
    }
  } catch (e) {
    console.error('register info init failed', e);
    error.value = '초기 정보를 불러오지 못했습니다.';
  } finally {
    loading.value = false;
  }
}

function handleAddressComplete(data: any) {
  form.zipcode = data.zonecode ?? '';
  form.addr1 = data.address ?? '';
  isPostcodeOpen.value = false;
  setTimeout(() => {
    const el = document.getElementById('addr2');
    el?.focus();
  }, 0);
}

function handleImageChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    alert('이미지 파일만 등록할 수 있습니다.');
    return;
  }
  const maxBytes = 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    alert('최대 2MB 이하의 파일만 업로드 가능합니다.');
    target.value = '';
    return;
  }
  profileImg.value = file;
  profileFileName.value = file.name;
  previewUrl.value = URL.createObjectURL(file);
}

function handleImageCancel() {
  profileImg.value = null;
  profileFileName.value = '';
  previewUrl.value = initialPreviewUrl.value;
  const input = document.getElementById('profileImgInput') as HTMLInputElement | null;
  if (input) input.value = '';
}

async function onSubmit() {
  error.value = '';

  if (!form.name.trim()) return alert('이름을 입력해주세요.');
  if (!form.password) return alert('비밀번호를 입력해주세요.');
  if (passwordMismatch.value) return alert('비밀번호가 일치하지 않습니다.');
  if (!form.birth1 || !form.birth2) return alert('생년월일을 입력해주세요.');
  if (!isValidBirth(form.birth1)) return alert('유효한 생년월일(YYYYMMDD)을 입력해주세요.');
  if (phoneInvalid.value) return alert('연락처 형식을 확인해주세요.');

  submitting.value = true;
  try {
    const sendData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      sendData.append(k, String(v ?? ''));
    });
    if (profileImg.value) sendData.append('profileImg', profileImg.value);

    const res = await axios.post(
      `${API_BASE}/api/inst/join/registerInstructor`,
      sendData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );

    const data = res.data ?? {};
    if (data.result === 'SUCCESS') {
      successOpen.value = true;
    } else {
      alert(data.msg || '등록에 실패했습니다.');
    }
  } catch (e) {
    console.error('register submit failed', e);
    alert('서버 통신 중 오류 발생');
  } finally {
    submitting.value = false;
  }
}

function goLogin() {
  router.push('/login');
}

onMounted(fetchInit);

onBeforeUnmount(() => {
  if (previewUrl.value && previewUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(previewUrl.value);
  }
});
</script>

<template>
  <div class="flex flex-col p-16 w-screen h-screen items-center justify-center">
    <div
      class="flex flex-row w-[1300px] h-[720px] rounded-[10px] shadow-[15px_15px_30px_rgba(0,0,0,0.3)] -translate-x-1 overflow-hidden"
    >
      <div
        class="w-1/2 flex flex-col items-center justify-center p-[75px] text-white transform-gpu [backface-visibility:hidden]"
        :style="{
          backgroundImage:
            'radial-gradient(ellipse farthest-corner at 0 140%, #5d9dff 0%, #2178ff 70%, #3585ff 70%)',
        }"
      >
        <img class="w-100 h-auto mt-20" src="../../assets/images/login/logo_img.png" alt="logo" />
        <h1 class="w-full text-center opacity-90 mt-5 ty-title">
          강사 정보 등록
        </h1>
        <p class="ty-body pt-[40px] opacity-90 leading-[1.6] text-center">
          등록 정보를 입력하면<br />
          강사 계정이 활성화됩니다.
        </p>
      </div>

      <div class="w-1/2 bg-white relative overflow-hidden">
        <div class="h-full w-full overflow-y-auto p-[60px]">
          <h2 class="ty-title text-center mb-6">강사 전용 회원가입</h2>

          <p v-if="loading" class="ty-body text-center text-slate-500">불러오는 중...</p>
          <p v-else-if="error" class="ty-body text-center text-red-500">{{ error }}</p>

          <form v-else class="space-y-8" @submit.prevent="onSubmit">
            <!-- 프로필 -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
              <div class="flex items-center justify-between mb-4">
                <p class="ty-body font-semibold text-slate-700">프로필 사진</p>
                <span class="ty-desc text-xs text-slate-400">JPG, PNG · 최대 2MB</span>
              </div>
              <div class="flex items-center gap-6">
                <div class="relative">
                  <div class="h-28 w-28 rounded-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 ring-2 ring-white shadow-sm">
                    <img
                      v-if="previewUrl"
                      :src="previewUrl"
                      alt="프로필 미리보기"
                      class="h-full w-full object-cover"
                    />
                    <div v-else class="h-full w-full flex items-center justify-center text-xs text-slate-400">
                      NO IMAGE
                    </div>
                  </div>
                  <label
                    for="profileImgInput"
                    class="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow ring-1 ring-slate-200 cursor-pointer hover:text-slate-800"
                  >
                    변경
                  </label>
                </div>
                <div class="flex-1 flex flex-col gap-2">
                  <div class="flex items-center gap-3">
                    <label for="profileImgInput" class="ty-body">
                      <span class="inline-flex items-center rounded-md border px-3 py-2 text-sm bg-white hover:bg-slate-50">
                        파일 선택
                      </span>
                    </label>
                    <button
                      type="button"
                      class="ty-body text-sm text-slate-500 hover:text-slate-700"
                      @click="handleImageCancel"
                    >
                      선택 취소
                    </button>
                  </div>
                  <p class="ty-desc text-xs text-slate-500">
                    {{ profileFileName || '선택된 파일이 없습니다.' }}
                  </p>
                </div>
                <input
                  id="profileImgInput"
                  type="file"
                  accept="image/png, image/jpeg"
                  class="hidden"
                  @change="handleImageChange"
                />
              </div>
            </section>

            <!-- 기본 정보 -->
            <section class="space-y-4">
              <h3 class="ty-title text-base">기본 정보</h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="ty-body block mb-2 text-slate-600">아이디</label>
                  <Input v-model="form.loginID" class="h-11 bg-slate-50" readonly />
                </div>
                <div>
                  <label class="ty-body block mb-2 text-slate-600">이름<span class="text-red-500"> *</span></label>
                  <Input v-model="form.name" class="h-11" />
                </div>
                <div>
                  <label class="ty-body block mb-2 text-slate-600">비밀번호<span class="text-red-500"> *</span></label>
                  <Input v-model="form.password" type="password" class="h-11" />
                </div>
                <div>
                  <label class="ty-body block mb-2 text-slate-600">비밀번호 확인<span class="text-red-500"> *</span></label>
                  <Input v-model="form.chkpassword" type="password" class="h-11" />
                  <p v-if="passwordMismatch" class="ty-body text-xs text-red-500 mt-1">
                    비밀번호가 일치하지 않습니다.
                  </p>
                </div>
              </div>
            </section>

            <!-- 주소 -->
            <section class="space-y-4">
              <h3 class="ty-title text-base">주소</h3>
              <div class="grid grid-cols-4 gap-3 items-end">
                <div class="col-span-3">
                  <label class="ty-body block mb-2 text-slate-600">우편번호</label>
                  <Input v-model="form.zipcode" class="h-11 bg-slate-50" readonly />
                </div>
                <Button variant="outline" class="h-11" type="button" @click="isPostcodeOpen = true">
                  주소 검색
                </Button>
              </div>
              <div class="space-y-2">
                <Input v-model="form.addr1" class="h-11 bg-slate-50" readonly placeholder="기본 주소" />
                <Input id="addr2" v-model="form.addr2" class="h-11" placeholder="상세주소를 입력하세요" />
              </div>
            </section>

            <!-- 생년월일/연락처 -->
            <section class="space-y-4">
              <h3 class="ty-title text-base">생년월일 / 연락처</h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="ty-body block mb-2 text-slate-600">생년월일<span class="text-red-500"> *</span></label>
                  <div class="flex items-center gap-2">
                    <Input
                      :model-value="form.birth1"
                      class="h-11"
                      placeholder="YYYYMMDD"
                      maxlength="8"
                      @update:modelValue="(v) => (form.birth1 = onlyDigits(v, 8))"
                    />
                    <span class="text-slate-300">-</span>
                    <Input
                      :model-value="form.birth2"
                      class="h-11 w-20 text-center"
                      maxlength="1"
                      @update:modelValue="(v) => (form.birth2 = onlyDigits(v, 1))"
                    />
                  </div>
                  <p v-if="birthError" class="ty-body text-xs text-red-500 mt-1">
                    {{ birthError }}
                  </p>
                </div>
                <div>
                  <label class="ty-body block mb-2 text-slate-600">연락처</label>
                  <div class="flex items-center gap-2">
                    <Input
                      :model-value="form.phone1"
                      class="h-11 w-20 text-center"
                      maxlength="3"
                      @update:modelValue="(v) => (form.phone1 = onlyDigits(v, 3))"
                    />
                    <span class="text-slate-300">-</span>
                    <Input
                      :model-value="form.phone2"
                      class="h-11 w-24 text-center"
                      maxlength="4"
                      @update:modelValue="(v) => (form.phone2 = onlyDigits(v, 4))"
                    />
                    <span class="text-slate-300">-</span>
                    <Input
                      :model-value="form.phone3"
                      class="h-11 w-24 text-center"
                      maxlength="4"
                      @update:modelValue="(v) => (form.phone3 = onlyDigits(v, 4))"
                    />
                  </div>
                  <p v-if="phoneError" class="ty-body text-xs text-red-500 mt-1">
                    {{ phoneError }}
                  </p>
                </div>
                <div class="col-span-2">
                  <label class="ty-body block mb-2 text-slate-600">이메일</label>
                  <Input v-model="form.email" class="h-11 bg-slate-50" readonly />
                </div>
              </div>
            </section>

            <!-- 학력/경력 -->
            <section class="space-y-4">
              <h3 class="ty-title text-base">학력 / 경력</h3>
              <div class="space-y-3">
                <div>
                  <label class="ty-body block mb-2 text-slate-600">학력</label>
                  <textarea
                    v-model="form.edu_level"
                    class="ty-input w-full border rounded-md px-3 py-2 h-24"
                    placeholder="학력 사항을 입력하세요."
                  />
                </div>
                <div>
                  <label class="ty-body block mb-2 text-slate-600">경력사항</label>
                  <textarea
                    v-model="form.career"
                    class="ty-input w-full border rounded-md px-3 py-2 h-24"
                    placeholder="경력 사항을 입력하세요."
                  />
                </div>
              </div>
            </section>

            <div class="flex items-center gap-3 pt-2">
              <Button variant="outline" class="flex-1 h-12" type="button" @click="router.push('/login')">
                취소
              </Button>
              <Button variant="brightBlue" class="flex-[2] h-12" type="submit" :disabled="submitting">
                {{ submitting ? '등록 중...' : '등록 완료' }}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="isPostcodeOpen"
        class="fixed inset-0 z-[120] flex items-center justify-center bg-black/50"
        @click="isPostcodeOpen = false"
      >
        <div class="relative w-[420px] max-h-[70vh] overflow-y-auto bg-white p-4 rounded-lg shadow-xl" @click.stop>
          <VueDaumPostcode @complete="handleAddressComplete" />
        </div>
      </div>
    </Teleport>

    <Modal
      :open="successOpen"
      title="축하합니다!"
      confirm-text="로그인하러 가기"
      @close="goLogin"
    >
      강사 정보 등록이 완료되었습니다. 로그인 화면으로 이동합니다.
    </Modal>
  </div>
</template>
