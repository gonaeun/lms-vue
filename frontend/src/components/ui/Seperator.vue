<template>
  <Separator
    data-slot="separator"
    :orientation="orientation"
    :decorative="decorative"
    :class="cn(
      'bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
      props.class
    )"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import { Separator, type SeparatorProps } from "radix-vue";
import { cn } from "../../lib/utils";

// 인터페이스 정의를 통해 타입 안정성 확보
interface Props extends SeparatorProps {
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  orientation: "horizontal",
  decorative: true,
});
</script>