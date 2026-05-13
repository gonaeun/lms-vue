import { defineStore } from 'pinia';
import { API_BASE } from '../../lib/api';

export type ClassroomRow = {
  class_id: number;
  class_name: string;
  people_limit: number;
  status: number;
};

export type ClassroomDetailRow = {
  course_id?: number;
  class_id?: number;
  class_name?: string;
  people_limit?: number;
  start_time?: string;
  end_time?: string;
  title?: string;
  start_date?: string;
  end_date?: string;
  professor_name?: string;
  sub_prof_name?: string;
};

type ListResponse = {
  list?: ClassroomRow[];
  totalCount?: number;
  page?: number;
  pageSize?: number;
};

export const useAdminClassroomStore = defineStore('adminClassroom', {
  state: () => ({
    filters: { currentPage: 1, pageSize: 10, search: '' },
    totalCount: 0,
    list: [] as ClassroomRow[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    totalPages: (state) =>
      state.filters.pageSize > 0 ? Math.ceil(state.totalCount / state.filters.pageSize) : 0,
  },

  actions: {
    setPage(page: number) {
      this.filters.currentPage = Math.max(1, page);
    },

    async fetchList() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams({
          page: String(this.filters.currentPage),
          pageSize: String(this.filters.pageSize),
        });
        if (this.filters.search.trim()) params.set('search', this.filters.search.trim());
        const res = await fetch(`${API_BASE}/admin/classrooms/list/paging?${params}`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const data = (await res.json()) as ListResponse;
        this.list = Array.isArray(data?.list) ? data.list : [];
        this.totalCount = Number(data?.totalCount ?? 0);
      } catch (e) {
        this.error = e instanceof Error ? e.message : '목록 조회 실패';
        this.list = [];
        this.totalCount = 0;
      } finally {
        this.loading = false;
      }
    },

    async fetchDetail(class_name: string): Promise<ClassroomDetailRow[]> {
      try {
        const res = await fetch(
          `${API_BASE}/admin/classrooms/detail?name=${encodeURIComponent(class_name)}`,
          { method: 'GET', credentials: 'include', headers: { Accept: 'application/json' } }
        );
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },

    async insert(class_name: string, people_limit: number) {
      const res = await fetch(`${API_BASE}/admin/classrooms/insert`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ class_name, people_limit, status: 1 }),
      });
      const n = await res.json().catch(() => 0);
      return { ok: res.ok, count: Number(n) };
    },

    async updateInfo(class_id: number, class_name: string, people_limit: number, status: number) {
      const res = await fetch(`${API_BASE}/admin/classrooms/updateInfo`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ class_id, class_name, people_limit, status }),
      });
      const n = await res.json().catch(() => 0);
      return { ok: res.ok, count: Number(n) };
    },

    async deleteClassroom(class_name: string) {
      const res = await fetch(
        `${API_BASE}/admin/classrooms/delete?class_name=${encodeURIComponent(class_name)}`,
        { method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' } }
      );
      const n = await res.json().catch(() => 0);
      return { ok: res.ok, count: Number(n) };
    },
  },
});
