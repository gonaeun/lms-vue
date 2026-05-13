<template>
  <Label
    data-slot="label"
    :class="cn(
      'ty-body flex items-center gap-2 leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
      props.class
    )"
    v-bind="forwardedProps"
  >
    <slot></slot>
  </Label>
</template>

<script setup lang="ts">
import { Label, type LabelProps, useForwardProps } from "radix-vue";
import { cn } from "../../lib/utils";

const props = defineProps<LabelProps & { class?: string }>();

// Radix Vue의 속성들을 안전하게 전달하기 위한 훅입니다.
const forwardedProps = useForwardProps(props);
</script>