<script setup>
import { ref } from 'vue'
import Button from "../ui/Button.vue"
import Input from "../ui/Input.vue"
import Label from "../ui/Label.vue"
import FieldGroup from "../ui/FieldGroup.vue"

const subjectText = ref('')
const startDate = ref('')
const endDate = ref('')

const emit = defineEmits(['search'])

const onSearch = () => {
  if (startDate.value && endDate.value && startDate.value > endDate.value) {
    alert("시작일이 종료일보다 늦을 수 없습니다.");
    return;
  }
  emit('search', {
    subjectText: subjectText.value,
    startDate: startDate.value,
    endDate: endDate.value
  })
}

const onReset = () => {
  subjectText.value = ''
  startDate.value = ''
  endDate.value = ''
  onSearch()
}
</script>

<template>
  <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
      
      <div class="md:col-span-4">
        <FieldGroup>
          <Label class="text-slate-600 font-semibold mb-1">과목명 검색</Label>
          <Input 
            v-model="subjectText" 
            placeholder="검색어를 입력하세요..." 
            class="focus:border-blue-500"
            @keyup.enter="onSearch"
          />
        </FieldGroup>
      </div>

      <div class="md:col-span-5">
        <FieldGroup>
          <Label class="text-slate-600 font-semibold mb-1">조회 기간</Label>
          <div class="flex items-center gap-2">
            <Input type="date" v-model="startDate" class="flex-1" />
            <span class="text-slate-400">~</span>
            <Input type="date" v-model="endDate" class="flex-1" />
          </div>
        </FieldGroup>
      </div>

      <div class="md:col-span-3 flex gap-2">
        <Button 
          variant="outline" 
          class="flex-1"
          @click="onReset"
        >
          초기화
        </Button>
        <Button 
          variant="brightBlue" 
          class="flex-[2]"
          @click="onSearch"
        >
          <span class="mr-2">🔍</span> 검색
        </Button>
      </div>

    </div>
  </div>
</template>