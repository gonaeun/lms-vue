<template>
    <div class="mt-8 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
            <h4 class="text-lg font-bold">상세정보</h4>
            <button
                type="button"
                class="text-sm px-3 py-1 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                @click="$emit('close')"
            >
                닫기
            </button>
        </div>

        <table class="min-w-full overflow-hidden rounded-xl bg-white border border-slate-200">
            <colgroup>
                <col class="w-1/6" />
                <col class="w-2/6" />
                <col class="w-1/6" />
                <col class="w-2/6" />
            </colgroup>

            <tbody>
                <tr>
                <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                    과정명
                </th>
                <td class="py-2 px-4 border-b">
                    <input
                        type="text"
                        class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                        name="cour_title"
                        id="cour_title"
                        :value="course.title"
                        readonly
                    />
                </td>

                <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                    강사
                </th>
                <td class="py-2 px-4 border-b">
                    <input
                        type="text"
                        class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                        name="cour_inst"
                        id="cour_inst"
                        :value="course.inst_name"
                        readonly
                    />
                </td>
                </tr>

                <tr>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                        강의시간
                    </th>
                    <td class="py-2 px-4 border-b" colspan="3">
                        <input
                            type="text"
                            class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                            name="cour_date"
                            id="cour_date"
                            :value="course.period_cnt"
                            readonly
                        />
                    </td>
                </tr>

                <tr>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                        강의내용
                    </th>
                    <td colspan="3" class="py-2 px-4 border-b">
                        <textarea
                            rows="4"
                            class="w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                            name="cour_content"
                            id="cour_content"
                            :value="course.content"
                            readonly
                        />
                    </td>
                </tr>

                <tr>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                        진도
                    </th>
                    <td colspan="3" class="py-2 px-4 border-b">
                        <div class="flex items-center space-x-2">
                            <progress
                                :max="progressMax"
                                :value="course.cour_cnt"
                                id="cour_progress"
                                class="w-full h-3 rounded-full overflow-hidden bg-slate-200 accent-indigo-500"
                            />
                            <span class="text-sm font-medium">{{ course.cour_cnt }} / {{ progressMax }}</span>
                        </div>
                    </td>
                </tr>
                
                <tr>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                        출석
                    </th>
                    <td class="py-2 px-4 border-b">
                        <input
                            type="text"
                            class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                            name="cour_att"
                            id="cour_att"
                            :value="ratioText(course.att_ratio)"
                            readonly
                        />
                    </td>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                       지각 
                    </th>
                    <td class="py-2 px-4 border-b">
                        <input
                            type="text"
                            class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                            name="cour_per"
                            id="cour_per"
                            :value="ratioText(course.per_ratio)"
                            readonly
                        />
                    </td>
                </tr>

                <tr>
                    <th class="py-2 px-4 bg-slate-50/80 border-b text-left text-sm font-semibold text-slate-600 uppercase">
                        결석
                    </th>
                    <td class="py-2 px-4 border-b" colspan="3">
                        <input
                        type="text"
                        class="inputTxt w-full p-2 border border-slate-200 rounded-lg bg-white/90"
                        name="cour_abs"
                        id="cour_abs"
                        :value="ratioText(course.abs_ratio)"
                        readonly
                        />
                    </td>
                </tr>


            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
type CourseDetail = {
    title: string;
    inst_name: string;
    period_cnt: string;
    content: string;
    cour_cnt: number;
    att_ratio: number;
    per_ratio: number;
    abs_ratio: number;
};

const props = withDefaults(
    defineProps<{
        course: CourseDetail;
        progressMax?: number;
    }>(),
    {
        progressMax: 66,
    }
);

defineEmits<{
    (e: 'close'): void
}>();

const ratioText = (v: number) => `${v ?? 0}%`;
</script>
