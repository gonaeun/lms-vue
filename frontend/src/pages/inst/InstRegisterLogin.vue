<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import Button from '../../components/ui/Button.vue';
import Input from '../../components/ui/Input.vue';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const router = useRouter();
const form = reactive({
  id: '',
  password: '',
});
const loading = ref(false);
const error = ref('');

async function onSubmit() {
  error.value = '';
  const id = form.id.trim();
  const password = form.password;

  if (!id || !password) {
    error.value = '아이디와 임시 비밀번호를 입력해주세요.';
    return;
  }

  loading.value = true;
  try {
    const res = await axios.post(
      `${API_BASE}/api/inst/chkRegisterInstructorLogin`,
      { id, password },
      { headers: { 'Content-Type': 'application/json' } },
    );
    const data = res.data ?? {};
    if (data.result === 'SUCCESS') {
      await router.push({ path: '/inst/registerInstructor', query: { id: data.id || id } });
      return;
    }
    error.value = data.msg || '아이디 또는 비밀번호가 일치하지 않습니다.';
  } catch (e) {
    console.error('register login failed', e);
    error.value = '로그인 중 오류가 발생했습니다.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col p-20 w-screen h-screen items-center justify-center">
    <div
      class="flex flex-row w-[1300px] h-[650px] rounded-[10px] shadow-[15px_15px_30px_rgba(0,0,0,0.3)] -translate-x-1 overflow-hidden"
    >
      <div
        class="w-1/2 flex flex-col items-center justify-center p-[75px] text-white transform-gpu [backface-visibility:hidden] [will-change:transform]"
        :style="{
          backgroundImage:
            'radial-gradient(ellipse farthest-corner at 0 140%, #5d9dff 0%, #2178ff 70%, #3585ff 70%)',
        }"
      >
        <img class="w-100 h-auto mt-20" src="../../assets/images/login/logo_img.png" alt="logo" />
        <h1 class="w-full text-center opacity-90 mt-5 ty-title">
          강사 정보 등록
        </h1>
        <p class="ty-body pt-[50px] opacity-90 leading-[1.6] text-center">
          관리자에게 제공받은<br />
          임시 비밀번호로 로그인해주세요.
        </p>
      </div>

      <div class="w-1/2 bg-white relative overflow-hidden transform-gpu [backface-visibility:hidden]">
        <div class="h-full w-full flex items-center justify-center p-[75px]">
          <form class="w-full max-w-md" @submit.prevent="onSubmit">
            <h2 class="ty-title text-center mb-2">강사 등록 로그인</h2>
            <p class="ty-body text-center text-slate-500 mb-8">
              이메일로 받은 아이디와 임시 비밀번호를 입력하세요.
            </p>

            <div class="space-y-4">
              <div>
                <label class="ty-body block mb-2 text-slate-600">아이디</label>
                <Input v-model="form.id" class="h-12" placeholder="아이디를 입력하세요." />
              </div>
              <div>
                <label class="ty-body block mb-2 text-slate-600">임시 비밀번호</label>
                <Input
                  v-model="form.password"
                  type="password"
                  class="h-12"
                  placeholder="임시 비밀번호를 입력하세요."
                />
              </div>
            </div>

            <p v-if="error" class="ty-body mt-4 text-sm text-red-500">
              {{ error }}
            </p>

            <Button
              variant="brightBlue"
              class="w-full h-12 mt-6"
              type="submit"
              :disabled="loading"
            >
              {{ loading ? '확인 중...' : '로그인 및 정보 등록' }}
            </Button>

            <button
              type="button"
              class="ty-body w-full mt-4 text-slate-500 hover:text-slate-700 transition"
              @click="router.push('/login')"
            >
              일반 로그인으로 이동
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
