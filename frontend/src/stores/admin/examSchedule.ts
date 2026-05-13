import { defineStore } from 'pinia';
import { API_BASE } from '../../lib/api';

export type ExamScheduleRow = {
  course_courseId: number;
  course_title: string;
  testSchedule_period: number;
  course_startDate?: string;
  course_endDate?: string;
  courseClass_className?: string;
  tbUserinfo_name?: string;
  testSchedule_title?: string;
  testSchedule_date?: string;
  testSchedule_status?: number;
  testSchedule_classId?: number | null;
};

export type AvailableClassroomRow = {
  class_id: number;
  class_name: string;
  people_limit: number;
};

type ExamSearchType = 'all' | 'course' | 'title' | 'instructor' | 'classroom';

export const useAdminExamScheduleStore = defineStore('adminExamSchedule', {
  state: () => ({
    list: [] as ExamScheduleRow[],
    loading: false,
    error: null as string | null,
    filters: {
      searchType: 'all' as ExamSearchType,
      searchKeyword: '',
    },
  }),
  getters: {
    filteredList: (state) => {
      const keyword = state.filters.searchKeyword.trim().toLowerCase();
      if (!keyword) return state.list;

      const includesKeyword = (value?: string | number | null) =>
        String(value ?? '')
          .toLowerCase()
          .includes(keyword);

      return state.list.filter((row) => {
        if (state.filters.searchType === 'course') return includesKeyword(row.course_title);
        if (state.filters.searchType === 'title') return includesKeyword(row.testSchedule_title);
        if (state.filters.searchType === 'instructor') return includesKeyword(row.tbUserinfo_name);
        if (state.filters.searchType === 'classroom') return includesKeyword(row.courseClass_className);
        return (
          includesKeyword(row.course_title) ||
          includesKeyword(row.testSchedule_title) ||
          includesKeyword(row.tbUserinfo_name) ||
          includesKeyword(row.courseClass_className)
        );
      });
    },
  },

  actions: {
    async fetchList() {
      this.loading = true;
      this.error = null;
      try {
        const res = await fetch(`${API_BASE}/admin/exam/schedule/list`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const text = await res.text();
        if (!res.ok) {
          const msg = text?.slice(0, 200) || res.statusText;
          throw new Error(`시험 일정 목록 조회 실패 (${res.status})${msg ? ': ' + msg : ''}`);
        }
        let data: unknown;
        try {
          data = text ? JSON.parse(text) : [];
        } catch {
          throw new Error(`응답 파싱 실패 (서버 오류일 수 있음): ${text?.slice(0, 150)}`);
        }
        this.list = Array.isArray(data) ? data : [];
      } catch (e) {
        this.error = e instanceof Error ? e.message : '시험 일정 조회 중 오류가 발생했습니다.';
        this.list = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchAvailableClassrooms(date: string): Promise<AvailableClassroomRow[]> {
      try {
        const d = date.replace(/T.*$/, '').slice(0, 10);
        const res = await fetch(
          `${API_BASE}/admin/exam/schedule/availableClassrooms?date=${encodeURIComponent(d)}`,
          { method: 'GET', credentials: 'include', headers: { Accept: 'application/json' } }
        );
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },

    async updateExam(payload: {
      courseId: number;
      period: number;
      testSchedule_date: string | null;
      testSchedule_title: string;
      testSchedule_status: number;
      testSchedule_classId: number | null;
    }): Promise<{ success: boolean }> {
      try {
        const res = await fetch(`${API_BASE}/admin/exam/schedule/update`, {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        return { success: !!data?.success };
      } catch {
        return { success: false };
      }
    },

    async deleteExam(courseId: number, period: number): Promise<{ success: boolean }> {
      try {
        const res = await fetch(
          `${API_BASE}/admin/exam/schedule/delete?courseId=${courseId}&period=${period}`,
          { method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' } }
        );
        const data = await res.json();
        return { success: !!data?.success };
      } catch {
        return { success: false };
      }
    },

    async updateStatus(courseId: number, period: number, status: number): Promise<{ success: boolean }> {
      try {
        const res = await fetch(`${API_BASE}/admin/exam/updateStatus/${courseId}/${period}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ status }),
        });
        const data = await res.json();
        return { success: !!data?.success };
      } catch {
        return { success: false };
      }
    },
  },
});
