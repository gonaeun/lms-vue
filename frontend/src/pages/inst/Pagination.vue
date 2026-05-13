<template>
    <nav class="paging_area flex justify-center items-center mt-6 text-slate-600" aria-label="Pagination">
        <div class="flex space-x-1">
            <template v-if="totalPages === 1">
                <button type="button" class="px-3 py-1.5 border border-slate-200 rounded-lg opacity-50 cursor-not-allowed" disabled>
                    &lt;
                </button>

                <button type="button" class="px-3 py-1.5 border border-indigo-200 rounded-lg font-bold bg-indigo-100 text-indigo-700" disabled>
                    1
                </button>

                <button type="button" class="px-3 py-1.5 border border-slate-200 rounded-lg opacity-50 cursor-not-allowed" diabled>
                    &gt;
                </button>
            </template>

            <template v-else>
                <button
                    type="button"
                    class="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    :disabled="currentPage <= 1"
                    :class="currentPage <= 1 ? 'opacity-50 cursor-not-allowed' : ''"
                    @click="goTo(1)"
                >
                    처음
                </button>
                <button
                    type="button"
                    class="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    :diabled="currentPage <= 1"
                    :class="currentPage <= 1 ? 'opacity-50 cursor-not-allowed' : ''"
                    @click="goTo(currentPage - 1)"
                    >
                        &lt;
                </button>

                <button
                    v-for="p in pageList"
                    :key="p"
                    type="button"
                    class="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    :class="p === currentPage ? 'font-bold bg-indigo-100 text-indigo-700 border-indigo-200' : ''"
                    @click="goTo(p)"
                >
                    {{ p }}
                </button>

                <button
                    type="button"
                    class="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    :disabled="currentPage >= totalPages"
                    :class="currentPage >= totalPages ? 'opacity-50 cursor-not-allowed' :''"
                    @click="goTo(currentPage + 1 )"
                >
                    &gt;
                </button>
                <button
                    type="button"
                    class="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    :disabled="currentPage >= totalPages"
                    :class="currentPage >= totalPages ? 'opacity-50 cursor-not-allowed' : ''"
                    @click="goTo(totalPages)"
                    >
                        마지막
                </button>
            </template>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
     currentPage: number;
    totalCount: number;
    pageSize: number;
    pageBlockSize: number;
}>();

const emit = defineEmits<{
    (e: 'change', v: number): void;
}>();

const totalPages = computed(() => {
    return Math.max(1, Math.ceil((props.totalCount ?? 0) / props.pageSize));
});

const pageList = computed(() => {
    const blockIndex = Math.floor((props.currentPage - 1) / props.pageBlockSize);
    const start = blockIndex * props.pageBlockSize + 1;
    const end = Math.min(start + props.pageBlockSize - 1, totalPages.value);

    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
});

const goTo = (page: number) => {
    const safe = Math.min(Math.max(page, 1), totalPages.value);
    if (safe === props.currentPage) return;
    emit('change', safe);
};
</script>
