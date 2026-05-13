import { defineStore } from 'pinia';

import { API_BASE } from '../../lib/api';

export type StudentStatus = '' | 'R' | 'D' | 'Q';
export type StudentSearchType = 'all' | 'name' | 'regdate';

// 학생 목록 
export type StudentListRow = {
  loginID: string;
  name: string;
  phone: string;
  reg_date: string | number;
  status: StudentStatus;
};

type StudentListResponseApi = {
  studentCnt?: number;
  studentList?: StudentListRow[];
  currentPage?: number;
  pageSize?: number;

  // (호환/방어)
  totalCount?: number;
  totalCnt?: number;
  count?: number;
  list?: StudentListRow[];
  resultList?: StudentListRow[];
};

// 학생 상세 타입
export type StudentDetail = {
  loginID: string;
  name: string;
  email: string;
  phone: string;
  zipcode: string;
  addr1: string;
  addr2: string;
  birthday: string;
  gender: string;
  reg_date: string;
  ret_date: string;
  status: StudentStatus;
  img_logi_path: string;
  img_name: string;
  profileUrl?: string;
  hasResume: boolean;
  resumeName: string;
};

// 수강 목록
export type StudentCourseRow = {
  course_id: number | string;
  title: string;
  start_date: string;
  end_date: string;
  name: string;      // 강사명
  scs_name: string;  // 수강상태명
};
export const useAdminStudentStore = defineStore('adminStudent', {
  state: () => ({
    filters: {
      currentPage: 1,
      pageSize: 10,
      sname: '',
      searchType: 'all' as StudentSearchType,
      statusFilter: '' as StudentStatus,
    },

    totalCount: 0,
    list: [] as StudentListRow[],

    loading: false,
    error: '' as string | null,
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
      this.filters.statusFilter = '';
    },

    async fetchList() {
      this.loading = true;
      this.error = null;

      try {
        /**
         * ✅ JSON 엔드포인트 (컨트롤러에 이미 존재)
         * GET /api/admin/stu?currentPage=&pageSize=&sname=&searchType=&statusFilter=
         *
         * 서버에서 startNum은 내부 계산하지만, 보내도 무시되므로 유지 가능.
         */
        const params = new URLSearchParams({
          currentPage: String(this.filters.currentPage),
          pageSize: String(this.filters.pageSize),
          sname: this.filters.sname ?? '',
          searchType: this.filters.searchType ?? 'all',
          statusFilter: this.filters.statusFilter ?? '',
          startNum: String(this.startNum),
        });

        const res = await fetch(`${API_BASE}/api/admin/stu?${params.toString()}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: 'application/json',
          },
        });

        // 응답이 JSON이 아닐 때(세션 만료로 로그인 페이지 HTML 등) 방어
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(
            `학생 목록 응답이 JSON이 아닙니다. (세션 만료/리다이렉트 가능)\ncontent-type=${contentType}\n${text.slice(
              0,
              200
            )}`
          );
        }

        const data = (await res.json()) as StudentListResponseApi;

        if (!res.ok) {
          throw new Error((data as any)?.message || '학생 목록 조회 실패');
        }

        /**
         * ✅ 컨트롤러 기준 키 우선 매핑
         * - studentCnt, studentList
         * ✅ 그래도 다른 키가 올 가능성 대비해 방어적으로 fallback 유지
         */
        const total = Number(
          data?.studentCnt ??
            data?.totalCount ??
            data?.totalCnt ??
            data?.count ??
            0
        );

        const listCandidate = (data?.studentList ??
          data?.list ??
          (data as any)?.resultList) as unknown;

        const list = Array.isArray(listCandidate) ? (listCandidate as StudentListRow[]) : [];

        this.totalCount = total;
        this.list = list;

        // (옵션) 서버가 currentPage/pageSize 내려주면 동기화
        if (typeof data?.currentPage === 'number') this.filters.currentPage = data.currentPage;
        if (typeof data?.pageSize === 'number') this.filters.pageSize = data.pageSize;
      } catch (e: any) {
        this.error = e?.message || '학생 목록 조회 중 오류가 발생했습니다.';
        this.totalCount = 0;
        this.list = [];
      } finally {
        this.loading = false;
      }
    },
    async fetchDetail(loginID: string): Promise<StudentDetail> {
      const form = new URLSearchParams();
      form.set('loginID', loginID);

      const res = await fetch(`${API_BASE}/api/admin/stu/stuDetail`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'include',
        body: form,
      });

      const data = await res.json();

      if (!res.ok || data.result !== 'SUCCESS') {
        throw new Error(data?.message || '학생 상세 조회 실패');
      }

      // ✅ 핵심: detail 꺼내기
      const detail = (data.detail ?? data) as StudentDetail;

      // ✅ 이미지 URL 완성 (슬래시 중복/누락 방어)
      const p = String(detail.img_logi_path ?? '').trim();
      const n = String(detail.img_name ?? '').trim();

      if (p && n) {
        const base = API_BASE.replace(/\/+$/, '');
        const path = p.startsWith('/') ? p : `/${p}`;
        const path2 = path.endsWith('/') ? path : `${path}/`;
        const file = n.startsWith('/') ? n.slice(1) : n;

        detail.profileUrl = `${base}${path2}${file}`;
      } else {
        detail.profileUrl = '';
      }

      return detail;
    },
    async updateStatus(loginID: string, status: StudentStatus) {
      const form = new URLSearchParams();
      form.set('loginID', loginID);
      form.set('status', status);

      const res = await fetch(`${API_BASE}/api/admin/stu/updateStudentStatus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'include',
        body: form,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || '상태 저장 실패');
      }

      return data as { result: 'SUCCESS' | 'FAIL'; message?: string };
    },
    // 수강 내역
    async fetchCourses(loginID: string): Promise<StudentCourseRow[]> {
      const form = new URLSearchParams();
      form.set('loginID', loginID);

      const res = await fetch(`${API_BASE}/admin/stu/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'include',
        body: form,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || '수강내역 조회 실패');
      }

      if (data?.result !== 'SUCCESS') {
        return [];
      }

      return (Array.isArray(data?.list) ? data.list : []) as StudentCourseRow[];
    }
  },
});
