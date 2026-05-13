<template>
  <div class="qna-editor-container space-y-5">
    <div class="flex gap-4">
      <div class="flex-1">
        <label class="block mb-2 font-semibold text-sm text-gray-700">
          카테고리 <span class="text-red-500">*</span>
        </label>
        <select 
          :value="category" 
          @change="$emit('update:category', $event.target.value)"
          class="w-full p-3 border rounded-md focus:border-blue-500 outline-none transition-all"
        >
          <option value="">카테고리 선택</option>
          <option v-for="cat in categories" :key="cat.categoryCode" :value="cat.categoryCode">
            {{ cat.categoryName }}
          </option>
        </select>
      </div>
      
      <div class="flex-1">
        <label class="block mb-2 font-semibold text-sm text-gray-700">질문 대상자</label>
        <select 
          :value="requestTarget" 
          @change="$emit('update:requestTarget', $event.target.value)"
          class="w-full p-3 border rounded-md focus:border-blue-500 outline-none transition-all"
        >
          <option value="">지정 안 함 (전체)</option>
          <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
      </div>
    </div>

    <div>
      <label class="block mb-2 font-semibold text-sm text-gray-700">
        제목 <span class="text-red-500">*</span>
      </label>
      <input 
        type="text" 
        :value="title"
        @input="$emit('update:title', $event.target.value)"
        placeholder="제목을 입력하세요"
        class="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      />
    </div>

    <div>
      <label class="block mb-2 font-semibold text-sm text-gray-700">
        내용 <span class="text-red-500">*</span>
      </label>
      <textarea 
        :value="content"
        @input="$emit('update:content', $event.target.value)"
        placeholder="문의하실 내용을 상세히 작성해주세요."
        class="w-full p-3 border rounded-md h-80 resize-none focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      ></textarea>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  content: String,
  category: String,
  requestTarget: String,
  categories: Array,
  teachers: Array
});
defineEmits(['update:title', 'update:content', 'update:category', 'update:requestTarget']);
</script>