<script setup>
import { onBeforeUnmount, watch } from 'vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: '확인',
  },
});

const emit = defineEmits(['close', 'confirm']);

const onBackdrop = () => {
  emit('close');
};

const onConfirm = () => {
  emit('confirm');
  emit('close');
};

const onKeydown = (event) => {
  if (!props.open) return;

  if (event.key === 'Enter') {
    event.preventDefault();
    onConfirm();
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    onBackdrop();
  }
};

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', onKeydown);
      return;
    }
    window.removeEventListener('keydown', onKeydown);
  },
);

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <teleport to="body">
    <div v-if="props.open" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" @click="onBackdrop" />
      <div
        class="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
      >
        <div class="h-1.5 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500" />

        <div class="p-6">
          <div class="flex items-center justify-between gap-4">
            <h2 class="ty-title text-slate-800">{{ props.title }}</h2>
            <button
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              type="button"
              @click="onBackdrop"
            >
              X
            </button>
          </div>

          <div class="mt-4 ty-body text-slate-600">
            <slot />
          </div>

          <div class="mt-6 flex justify-end gap-2">
            <slot name="footer">
              <button
                type="button"
                class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                @click="onConfirm"
              >
                {{ props.confirmText }}
              </button>
            </slot>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>
