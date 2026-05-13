<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div 
        v-if="isOpen" 
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
        @click="$emit('close')"
      >
        <div 
          class="relative w-full max-w-[400px] overflow-hidden bg-white rounded-[15px] shadow-2xl focus:outline-none"
          @click.stop 
          @keydown.enter="$emit('close')"
          tabindex="-1"
        >
          <div class="h-1.5 w-full bg-gradient-to-r from-[#5d9dff] to-[#2178ff]" />
          
          <div class="p-8">
            <h2 class="ty-title text-gray-800 mb-4">{{ title }}</h2>
            <div class="ty-body text-gray-600 leading-relaxed mb-8">
              <slot />
            </div>
            <button
              ref="confirmRef"
              type="button"
              @click="$emit('close')"
              class="w-full py-4 ty-body text-white rounded-[10px] transition-all hover:brightness-110 active:scale-[0.98]"
              style="background-color: #2178ff"
            >
              확인
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

const props = defineProps<{
  isOpen: boolean;
  title: string;
}>();

const emit = defineEmits(['close']);

const confirmRef = ref<HTMLButtonElement | null>(null);

// React의 useEffect([isOpen])와 동일한 역할 (포커스 처리)
watch(() => props.isOpen, async (newValue) => {
  if (newValue) {
    // DOM이 렌더링된 후 실행되도록 nextTick 사용 (setTimeout 0과 유사)
    await nextTick();
    confirmRef.value?.focus();
  }
});
</script>

<style scoped>
/* Framer Motion의 initial, animate, exit 효과를 CSS로 구현 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

/* 배경 페이드인/아웃 */
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* 모달창 스케일 및 위치 애니메이션 (motion.div 효과) */
.modal-fade-enter-from .relative,
.modal-fade-leave-to .relative {
  transform: scale(0.95) translateY(20px);
  opacity: 0;
}

.modal-fade-enter-to .relative,
.modal-fade-leave-from .relative {
  transform: scale(1) translateY(0);
  opacity: 1;
}

/* 부모의 Transition이 자식(.relative)에게 영향을 주도록 설정 */
.relative {
  transition: all 0.3s ease;
}
</style>