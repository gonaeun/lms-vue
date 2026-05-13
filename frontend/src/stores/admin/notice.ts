import { defineStore } from 'pinia';
import { API_BASE } from '../../lib/api';

export type NoticeSearchType = 'all' | 'title' | 'content';
export type NoticeOrderBy = '' | 'reg_date' | 'view_count';
export type NoticeOrderDir = 'asc' | 'desc';

export type NoticeRow = {
  notice_id: number;
  loginID: string;
  title: string;
  user: string;
  content: string;
  reg_date: string | number;
  view_count: number;
};

type NoticeListResponse = {
  notice?: NoticeRow[];
  noticeCnt?: number;
  currentPage?: number;
  pageSize?: number;
  searchType?: string;
  sname?: string;
};

export const useAdminNoticeStore = defineStore('adminNotice', {
  state: () => ({
    filters: {
      currentPage: 1,
      pageSize: 10,
      sname: '',
      searchType: 'all' as NoticeSearchType,
      orderBy: '' as NoticeOrderBy,
      orderDir: 'desc' as NoticeOrderDir,
    },

    totalCount: 0,
    list: [] as NoticeRow[],

    loading: false,
    error: null as string | null,
  }),

  getters: {
    startNum: (state) => (state.filters.currentPage - 1) * state.filters.pageSize,
    totalPages: (state) =>
      state.filters.pageSize > 0 ? Math.ceil(state.totalCount / state.filters.pageSize) : 0,
  },

  actions: {
    setPage(page: number) {
      this.filters.currentPage = Math.max(1, page);
    },

    resetFilters() {
      this.filters.currentPage = 1;
      this.filters.pageSize = 10;
      this.filters.sname = '';
      this.filters.searchType = 'all';
      this.filters.orderBy = '';
      this.filters.orderDir = 'desc';
    },

    setSort(column: NoticeOrderBy) {
      if (column === '') {
        this.filters.orderBy = '';
        this.filters.orderDir = 'desc';
        return;
      }
      if (this.filters.orderBy === column) {
        this.filters.orderDir = this.filters.orderDir === 'asc' ? 'desc' : 'asc';
      } else {
        this.filters.orderBy = column;
        this.filters.orderDir = 'desc';
      }
    },

    async fetchList() {
      this.loading = true;
      this.error = null;

      try {
        const params = new URLSearchParams({
          currentPage: String(this.filters.currentPage),
          pageSize: String(this.filters.pageSize),
          sname: this.filters.sname ?? '',
          searchType: this.filters.searchType ?? 'all',
          orderBy: this.filters.orderBy || '',
          orderDir: this.filters.orderDir ?? 'desc',
        });

        const res = await fetch(`${API_BASE}/admin/notices/list?${params.toString()}`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(`공지 목록 응답이 JSON이 아닙니다. (세션 만료 등)\n${text.slice(0, 200)}`);
        }

        const data = (await res.json()) as NoticeListResponse;
        const total = Number(data?.noticeCnt ?? 0);
        const list = Array.isArray(data?.notice) ? (data.notice as NoticeRow[]) : [];

        this.totalCount = total;
        this.list = list;
        if (typeof data?.currentPage === 'number') this.filters.currentPage = data.currentPage;
        if (typeof data?.pageSize === 'number') this.filters.pageSize = data.pageSize;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : '공지 목록 조회 중 오류가 발생했습니다.';
        this.error = msg;
        this.totalCount = 0;
        this.list = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchDetail(noticeId: number): Promise<NoticeRow | null> {
      try {
        const res = await fetch(
          `${API_BASE}/admin/notices/detail?noticeId=${encodeURIComponent(noticeId)}`,
          { method: 'GET', credentials: 'include', headers: { Accept: 'application/json' } }
        );
        const data = (await res.json()) as { notice?: NoticeRow; result?: string };
        return data?.notice ?? null;
      } catch {
        return null;
      }
    },

    async insertNotice(title: string, content: string) {
      const form = new URLSearchParams();
      form.set('title', title);
      form.set('content', content);

      const res = await fetch(`${API_BASE}/admin/notices/insertNotice/list`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });

      const data = await res.json().catch(() => ({}));
      const result = (data?.result ?? '') as string;
      return { ok: res.ok, result };
    },

    async updateNotice(noticeId: number, title: string, content: string) {
      const form = new URLSearchParams();
      form.set('notice_id', String(noticeId));
      form.set('title', title);
      form.set('content', content);

      const res = await fetch(`${API_BASE}/admin/notices/updateContent/list`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });

      const data = await res.json().catch(() => ({}));
      const result = (data?.result ?? '') as string;
      return { ok: res.ok, result };
    },

    async deleteNotice(noticeId: number) {
      const form = new URLSearchParams();
      form.set('noticeId', String(noticeId));

      const res = await fetch(`${API_BASE}/admin/notices/deleteNotice/list`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });

      const data = await res.json().catch(() => ({}));
      const result = (data?.result ?? '') as string;
      return { ok: res.ok, result };
    },

    async updateViewCount(noticeId: number) {
      const form = new URLSearchParams();
      form.set('noticeId', String(noticeId));

      await fetch(`${API_BASE}/admin/notices/viewCount/list`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });
    },
  },
})
