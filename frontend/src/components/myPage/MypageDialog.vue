<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        @click="onBackdrop"
      >
        <div
          class="relative w-full max-w-[420px] overflow-hidden bg-white rounded-[15px] shadow-2xl ring-1 ring-slate-200"
          @click.stop
        >
          <div class="h-1.5 w-full bg-gradient-to-r from-[#5d9dff] to-[#2178ff]" />

          <div class="p-8">
            <div class="flex items-start justify-between gap-4">
              <h2 class="ty-title text-slate-800">{{ title }}</h2>
              <button
                type="button"
                class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                @click="emit('close')"
              >
                X
              </button>
            </div>

            <div class="mt-4 ty-body text-slate-600 leading-relaxed whitespace-pre-line">
              <slot>{{ content }}</slot>
            </div>

            <div class="mt-7 flex justify-end gap-2">
              <button
                v-if="mode === 'confirm'"
                type="button"
                class="rounded-md bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-300"
                @click="emit('close')"
              >
                취소
              </button>

              <button
                ref="confirmRef"
                type="button"
                class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98]"
                @click="onConfirm"
              >
                {{ confirmText }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from "vue";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    content?: string;
    mode?: "alert" | "confirm";
    confirmText?: string;
  }>(),
  {
    content: "",
    mode: "alert",
    confirmText: "확인",
  }
);

const emit = defineEmits<{
  (e: "close"): void;
  (e: "confirm"): void;
}>();

const confirmRef = ref<HTMLButtonElement | null>(null);

const onBackdrop = () => emit("close");
const onConfirm = () => emit("confirm");

const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return;

  if (e.key === "Escape") {
    e.preventDefault();
    emit("close");
  }
  if (e.key === "Enter") {
    e.preventDefault();
    emit("confirm");
  }
};

watch(
  () => props.open,
  async (v) => {
    if (v) {
      window.addEventListener("keydown", onKeydown);
      await nextTick();
      confirmRef.value?.focus();
    } else {
      window.removeEventListener("keydown", onKeydown);
    }
  }
);

onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from .relative,
.modal-fade-leave-to .relative {
  transform: scale(0.96) translateY(14px);
  opacity: 0;
}
.relative {
  transition: all 0.25s ease;
}
</style>
