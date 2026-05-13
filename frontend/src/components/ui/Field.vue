<template>
  <div
    role="group"
    data-slot="field"
    :data-orientation="orientation"
    :class="cn(fieldVariants({ orientation }), props.class)"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const fieldVariants = cva(
  "group/field flex w-full gap-3 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
        horizontal: "flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start",
        responsive: "flex-col [&>*]:w-full @md/field-group:flex-row @md/field-group:items-center",
      },
    },
    defaultVariants: { orientation: "vertical" },
  }
);

interface Props {
  class?: string;
  orientation?: VariantProps<typeof fieldVariants>["orientation"];
}

const props = withDefaults(defineProps<Props>(), {
  orientation: "vertical",
});
</script>