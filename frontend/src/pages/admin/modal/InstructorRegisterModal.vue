<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps<{
  open: boolean;
  newId: string;
  sending?: boolean;
  result?: { loginId: string; tempPassword: string } | null;
}>();

const emit = defineEmits<{
  (e: 'close', payload?: { copied: boolean }): void;
  (e: 'send', payload: { email: string }): void;
}>();

const email = ref('');
const emailError = ref('');
const step = ref<'form' | 'confirm' | 'result'>('form');

const hasResult = computed(() => !!props.result);
const resultValue = computed(() => props.result ?? { loginId: '', tempPassword: '' });

const onBackdrop = () => {
  if (props.sending) return;
  emit('close');
};

const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (props.sending) return;
    if (step.value === 'form') onClickNext();
    else if (step.value === 'confirm') onClickSend();
    else if (step.value === 'result') onClickConfirm();
  }
};

watch(
  () => props.open,
  (v) => {
    if (v) {
      email.value = '';
      emailError.value = '';
      step.value = hasResult.value ? 'result' : 'form';
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeydown);
    } else {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeydown);
    }
  },
);

watch(
  () => props.result,
  (v) => {
    if (v) step.value = 'result';
  },
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKeydown);
});

function isValidEmail(v: string) {
  const emailReg = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return emailReg.test(v);
}

function onClickNext() {
  const value = email.value.trim();
  if (!value) {
    emailError.value = '이메일을 입력해주세요.';
    return;
  }
  if (!isValidEmail(value)) {
    emailError.value = '알맞은 이메일 형식이 아닙니다.';
    return;
  }
  emailError.value = '';
  step.value = 'confirm';
}

function onClickSend() {
  const value = email.value.trim();
  emit('send', { email: value });
}

async function copyResult() {
  if (!props.result) return;
  const text = `ID: ${props.result.loginId}/PW: ${props.result.tempPassword}`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

async function onClickConfirm() {
  await copyResult();
  emit('close', { copied: true });
}
</script>

<template>
  <teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100]">
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" @click="onBackdrop" />

      <div class="relative z-10 flex h-full items-center justify-center p-4">
        <div
          class="w-full max-w-xl flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <h2 class="ty-title">{{ hasResult ? '강사 등록 완료' : '강사 등록' }}</h2>
            <button
              type="button"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              @click="onBackdrop"
            >
              X
            </button>
          </div>

          <div class="px-6 py-5">
            <div v-if="step === 'form'" class="grid grid-cols-4 border border-slate-200">
              <div
                class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold"
              >
                아이디
              </div>
              <div class="ty-body px-4 py-3 border-b border-slate-200 col-span-3">
                <input
                  type="text"
                  class="ty-input w-full border rounded-md px-3 py-2"
                  :value="newId"
                  readonly
                />
              </div>

              <div class="ty-body bg-slate-100 px-4 py-3 border-r border-slate-200 font-semibold">
                이메일
              </div>
              <div class="ty-body px-4 py-3 col-span-3">
                <input
                  v-model="email"
                  type="text"
                  class="ty-input w-full border rounded-md px-3 py-2"
                  placeholder="이메일을 입력해주세요."
                  @input="emailError = ''"
                />
                <p v-if="emailError" class="ty-body text-xs text-red-500 mt-2">
                  {{ emailError }}
                </p>
              </div>
            </div>

            <div v-else-if="step === 'confirm'" class="space-y-4">
              <p class="ty-body text-slate-600">아래 정보로 메일을 발송할까요?</p>
              <div class="grid grid-cols-4 border border-slate-200">
                <div
                  class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold"
                >
                  아이디
                </div>
                <div class="ty-body px-4 py-3 border-b border-slate-200 col-span-3">
                  {{ newId }}
                </div>

                <div class="ty-body bg-slate-100 px-4 py-3 border-r border-slate-200 font-semibold">
                  이메일
                </div>
                <div class="ty-body px-4 py-3 col-span-3">
                  {{ email }}
                </div>
              </div>
              <p class="ty-desc text-xs text-slate-400">주소가 맞는지 확인해 주세요.</p>
            </div>

            <div v-else class="space-y-4">
              <p class="ty-body text-slate-600">강사에게 아래 정보를 전달해주세요.</p>
              <div class="grid grid-cols-4 border border-slate-200">
                <div
                  class="ty-body bg-slate-100 px-4 py-3 border-b border-r border-slate-200 font-semibold"
                >
                  아이디
                </div>
                <div class="ty-body px-4 py-3 border-b border-slate-200 col-span-3">
                  {{ resultValue.loginId }}
                </div>

                <div class="ty-body bg-slate-100 px-4 py-3 border-r border-slate-200 font-semibold">
                  임시 비밀번호
                </div>
                <div class="ty-body px-4 py-3 col-span-3 font-mono">
                  {{ resultValue.tempPassword }}
                </div>
              </div>
              <p class="ty-desc text-xs text-slate-400">
                확인 버튼을 누르면 자동으로 클립보드에 복사됩니다.
              </p>
            </div>
          </div>

          <div class="px-6 pb-6">
            <button
              v-if="step === 'form'"
              class="ty-body w-full rounded-lg bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
              type="button"
              :disabled="sending"
              @click="onClickNext"
            >
              다음
            </button>
            <div v-else-if="step === 'confirm'" class="flex gap-2">
              <button
                class="ty-body w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 transition hover:bg-slate-50"
                type="button"
                :disabled="sending"
                @click="step = 'form'"
              >
                수정
              </button>
              <button
                class="ty-body w-full rounded-lg bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                type="button"
                :disabled="sending"
                @click="onClickSend"
              >
                {{ sending ? '발송 중...' : '메일 발송' }}
              </button>
            </div>
            <button
              v-else
              class="ty-body w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 transition hover:bg-slate-50"
              type="button"
              @click="onClickConfirm"
            >
              확인 (ID/PW 자동 복사)
            </button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>
