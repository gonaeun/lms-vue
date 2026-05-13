<template>
  <teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100]">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" @click="onBackdrop" />

      <!-- wrapper -->
      <div class="relative z-10 flex h-full items-center justify-center p-4">
        <!-- modal box -->
        <div
          class="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden
                 rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <!-- header -->
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <div>
              <h2 class="ty-title">주관식 응답 목록</h2>
              <p class="ty-desc mt-1" v-if="subtitle">{{ subtitle }}</p>
            </div>

            <button
              type="button"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              @click="emitClose"
            >
              X
            </button>
          </div>

          <!-- body (only body scroll) -->
          <div class="flex-1 overflow-y-auto px-6 py-5">
            <div v-if="loading" class="ty-body py-10 text-center text-gray-500">불러오는 중...</div>

            <div v-else-if="items.length === 0" class="ty-desc py-10 text-center text-gray-500">
              응답이 없습니다.
            </div>

            <div v-else class="space-y-3">
              <div
                v-for="(t, idx) in items"
                :key="idx"
                class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div class="flex items-start justify-between gap-3">
                  <p class="ty-body font-semibold">
                    {{ t.userName }}
                    <span class="ty-desc font-normal">({{ t.loginId }})</span>
                  </p>
                  <p class="ty-desc whitespace-nowrap">{{ t.createdAt }}</p>
                </div>

                <div class="mt-2 rounded-lg bg-slate-50 p-3">
                  <p class="ty-body whitespace-pre-wrap break-words">{{ t.textValue }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- footer -->
          <div class="flex justify-end gap-2 border-t px-6 py-4">
            <button
              type="button"
              @click="emitClose"
              class="ty-body px-4 py-2 rounded-lg border
                     transition-colors duration-200 hover:bg-slate-50
                     disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="loading"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import type { TextResponseRow } from '../../../stores/admin/survey';

const props = defineProps<{
  open: boolean;
  loading: boolean;
  items: TextResponseRow[];
  subtitle?: string; // 예: "문항 2: 강의는 만족스러웠나요?"
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

/** backdrop 클릭 닫기 */
const onBackdrop = () => emitClose();

/** ESC 닫기 */
const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emitClose();
  }
};

/** open/close 시 keydown + body scroll lock */
watch(
  () => props.open,
  (v) => {
    if (v) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeydown);
    } else {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeydown);
    }
  }
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKeydown);
});

function emitClose() {
  emit('close');
}
</script>