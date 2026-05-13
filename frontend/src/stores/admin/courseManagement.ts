import { defineStore } from 'pinia';
import { API_BASE } from '../../lib/api';

export type CourseRow = {
  course_id: number;
  title: string;
  name?: string;
  class_id: number;
  class_name?: string;
  people_limit?: number;
  start_date?: string;
  end_date?: string;
  cos_sta_code?: string | null;
  time_code?: number;
  start_time?: string;
  end_time?: string;
  professor?: string;
  sub_prof?: string;
  subName?: string;
  content?: string;
  notice?: string;
  plan?: string;
};

export type CourseTimeRow = { time_code: number; start_time: string; end_time: string };

type ListResponse = { list?: CourseRow[]; totalCount?: number; page?: number; pageSize?: number };

export const useAdminCourseManagementStore = defineStore('adminCourseManagement', {
  state: () => ({
    filters: { currentPage: 1, pageSize: 10, searchKeyword: '', searchType: 'all' as string, cos_sta_code: 'all' as string },
    totalCount: 0,
    list: [] as CourseRow[],
    timeList: [] as CourseTimeRow[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    totalPages: (state) => (state.filters.pageSize > 0 ? Math.ceil(state.totalCount / state.filters.pageSize) : 0),
  },

  actions: {
    setPage(p: number) {
      this.filters.currentPage = Math.max(1, p);
    },

    async fetchTimeList() {
      try {
        const res = await fetch(`${API_BASE}/admin/courseManagement/times`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json();
        this.timeList = Array.isArray(data) ? data : [];
      } catch {
        this.timeList = [];
      }
    },

    async fetchList() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams({
          page: String(this.filters.currentPage),
          pageSize: String(this.filters.pageSize),
          cos_sta_code: this.filters.cos_sta_code || 'all',
        });
        if (this.filters.searchKeyword.trim()) {
          params.set('searchKeyword', this.filters.searchKeyword.trim());
          params.set('searchType', this.filters.searchType || 'all');
        }
        const res = await fetch(`${API_BASE}/admin/courseManagement/list/paging?${params}`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const data = (await res.json()) as ListResponse;
        const rawList = Array.isArray(data?.list) ? data.list : [];
        this.list = rawList.map((item: Record<string, unknown>) => ({
          ...item,
          time_code: item.time_code ?? item.timeCode ?? 0,
          start_time: item.start_time ?? item.startTime ?? null,
          end_time: item.end_time ?? item.endTime ?? null,
        })) as CourseRow[];
        this.totalCount = Number(data?.totalCount ?? 0);
      } catch (e) {
        this.error = e instanceof Error ? e.message : '목록 조회 실패';
        this.list = [];
        this.totalCount = 0;
      } finally {
        this.loading = false;
      }
    },

    async fetchDetail(courseId: number): Promise<CourseRow | null> {
      try {
        const res = await fetch(`${API_BASE}/admin/courseManagement/detail/${courseId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json();
        return data ?? null;
      } catch {
        return null;
      }
    },

    async insert(course: Partial<CourseRow>) {
      const res = await fetch(`${API_BASE}/admin/courseManagement/insert`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(course),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, success: (data as { success?: boolean })?.success, message: (data as { message?: string })?.message };
    },

    async update(course: Partial<CourseRow>) {
      const res = await fetch(`${API_BASE}/admin/courseManagement/update`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(course),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, success: (data as { success?: boolean })?.success, message: (data as { message?: string })?.message };
    },

    async deleteCourse(courseId: number) {
      const res = await fetch(`${API_BASE}/admin/courseManagement/delete?course_id=${courseId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, success: (data as { success?: boolean })?.success };
    },

    async approveCourse(courseId: number) {
      const res = await fetch(`${API_BASE}/admin/courseManagement/approve?course_id=${courseId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, success: (data as { success?: boolean })?.success };
    },

    async rejectCourse(courseId: number) {
      const res = await fetch(`${API_BASE}/admin/courseManagement/reject?course_id=${courseId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, success: (data as { success?: boolean })?.success };
    },
  },
});
