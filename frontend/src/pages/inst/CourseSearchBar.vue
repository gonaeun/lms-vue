<template>
    <p class="conTile flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
        <span class="text-xl font-bold text-slate-800 mr-2">강의목록</span>

        <span class ="flex flex-wrap items-center gap-2">
            <select
                id="searchKey"
                name="searchKey"
                class="w-36 h-9 border border-slate-200 rounded-lg bg-white/90 p-1 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200"
                v-model="localSearchKey"
            >
                <option value="">선택</option>
                <option value="title">과목</option>
                <option value="instructor">강사</option>
            </select>

            <input
                type="text"
                class="w-40 h-9 border border-slate-200 rounded-lg bg-white/90 p-1 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200"
                id="sname"
                name="sname"
                v-model="localSname"
                @keyup.enter="onSearch"
                ref="snameInput"
            />
            
            <input
                type="date"
                class="w-36 h-9 border border-slate-200 rounded-lg bg-white/90 p-1 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200"
                id="search_sdate"
                name="search_sdate"
                v-model="localSearchsdate"
                @change="onChangeStartDate"                
            />

            <span class="mx-1 text-slate-400">~</span>

            <input
                type="date"
                class="w-36 h-9 border border-slate-200 rounded-lg bg-white/90 p-1 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200"
                id="search_edate"
                name="search_eadate"
                v-model="localSearchEdate"
            />

            <a
                    href="javascript:void(0)"
                    class="btnType blue rounded-lg bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 px-4 py-2 text-white shadow-sm hover:from-indigo-700 hover:via-blue-700 hover:to-sky-600"
                    id="btnSearchCourseList"
                    name="btn"
                    @click="onSearch"
                >
                    <span> 검   색 </span>
                </a>  
        </span>
    </p>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, nextTick } from 'vue';

const props = defineProps<{
    sname: string;
    searchKey: string;
    search_sdate: string;
    search_edate: string;
}>();

const emit = defineEmits<{
 (e: 'update:sname', v: string): void;
 (e: 'update:searchKey', v: string): void;
 (e: 'update:search_sdate', v: string): void;
 (e: 'update:search_edate', v: string): void;
 (e: 'search'): void;
}>();

// v-model 바인딩용 computed setter/getter
const localSname = computed({
    get: () => props.sname,
    set: (v: string) => emit('update:sname', v),
});

const localSearchKey = computed({
    get: () => props.searchKey,
    set: (v: string) => emit('update:searchKey', v),
    });


const localSearchsdate = computed({
    get: () => props.search_sdate,
    set: (v: string) => emit('update:search_sdate', v),
});

const localSearchEdate = computed({
    get: () => props.search_edate,
    set: (v: string) => emit('update:search_edate', v),
});

const onSearch = () => {
  emit('search');
};

// 시작일 변경 시 종료일 +1년 자동 세팅
const onChangeStartDate = () => {
    const sdateVal = props.search_sdate;
    if (!sdateVal) return;

    const [y, m, d] = sdateVal.split('-').map((v) => parseInt(v, 10));
    const newDate = new Date(y, m -1, d);
    newDate.setFullYear(newDate.getFullYear() + 1);

    const year = newDate.getFullYear();
    const month = String(newDate.getMonth() + 1).padStart(2, '0');
};

const snameInput = ref<HTMLInputElement | null>(null);

onMounted(async () => {
    if (!props.search_sdate) {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        localSearchsdate.value = `${year}-${month}-${day}`;
    }

    await nextTick();
    snameInput.value?.focus();
});

</script>
