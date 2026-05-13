import { defineStore } from 'pinia';
import axios from 'axios';
import { API_BASE } from '../../lib/api';

export type InstStatus = '' | 'W' | 'R' | 'Q' | 'D';

export interface InstructorRow {
  loginId: string;
  name: string;
  phone?: string;
  regDate?: string;
  retDate?: string;
  status?: InstStatus;
}

export interface InstructorDetail {
  loginId: string;
  name: string;
  phone?: string;
  email?: string;
  zipcode?: string;
  addr1?: string;
  addr2?: string;
  birthday?: string;
  gender?: string;
  regDate?: string;
  retDate?: string;
  status?: InstStatus;
  eduLevel?: string;
  career?: string;
  img_logi_path?: string;
  img_name?: string;
  profileUrl?: string;
}

export interface InstructorCourseRow {
  course_id?: string;
  courseId?: string | number;
  course_no?: string | number;
  id?: string | number;
  title?: string;
  start_date?: string;
  end_date?: string;
  scs_name?: string; // 강의실/상태 등 백엔드 구조에 맞춰 조정
  name?: string; // (강사명) 혹시 포함될 경우
}

interface FetchListParams {
  currentPage: number;
  pageSize: number;
  sname: string;
  searchType: 'all' | 'name' | 'id';
  statusFilter: InstStatus;
}

function toForm(data: Record<string, any>) {
  const form = new URLSearchParams();
  Object.entries(data).forEach(([k, v]) => form.append(k, String(v ?? '')));
  return form;
}

export const useInstructorStore = defineStore('adminInstructor', {
  state: () => ({
    loading: false,

    list: [] as InstructorRow[],
    totalCount: 0,
    currentPage: 1,
    pageSize: 10,

    // detail
    detail: null as InstructorDetail | null,
    courses: [] as InstructorCourseRow[],
    evalText: '' as string,
  }),

  getters: {
    totalPages(state) {
      return Math.max(1, Math.ceil(state.totalCount / state.pageSize));
    },
    pageNumbers(state): number[] {
      // 학생 목록 기준: pageBlockSize = 5
      const blockSize = 5;
      const totalPages = Math.max(1, Math.ceil(state.totalCount / state.pageSize));
      const current = state.currentPage;

      const blockStart = Math.floor((current - 1) / blockSize) * blockSize + 1;
      const blockEnd = Math.min(blockStart + blockSize - 1, totalPages);

      const pages: number[] = [];
      for (let p = blockStart; p <= blockEnd; p++) pages.push(p);
      return pages;
    },
  },

  actions: {
    async fetchRegisterId(): Promise<string> {
      const res = await axios.get(`${API_BASE}/api/inst/registerid`);
      return String(res.data ?? '').trim();
    },

    async sendRegisterEmail(id: string, email: string): Promise<string> {
      const res = await axios.post(
        `${API_BASE}/api/inst/registerInstructor`,
        toForm({ id, email }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );
      return String(res.data ?? '');
    },

    async fetchList(params: FetchListParams) {
      this.loading = true;
      try {
        const res = await axios.get(`${API_BASE}/api/admin/inst`, {
          params: {
            currentPage: params.currentPage,
            pageSize: params.pageSize,
            sname: params.sname,
            searchType: params.searchType,
            statusFilter: params.statusFilter,
          },
        });

        // 백엔드 응답 키는 프로젝트별로 달라질 수 있어 안전하게 매핑
        const data = res.data ?? {};
        const list = data.instructorList ?? data.list ?? [];
        const cnt = Number(data.instructorCnt ?? data.totalCount ?? 0);

        this.list = list.map((x: any) => ({
          loginId: x.loginID ?? x.loginId ?? x.login_id ?? '',
          name: x.name ?? x.user_nm ?? '',
          phone: x.phone ?? x.tel ?? x.hp ?? '',
          regDate: x.reg_date ?? x.regDate ?? '',
          retDate: x.ret_date ?? x.retDate ?? '',
          status: x.status ?? '',
        }));

        this.totalCount = cnt;
        this.currentPage = Number(data.currentPage ?? params.currentPage);
        this.pageSize = Number(data.pageSize ?? params.pageSize);
      } finally {
        this.loading = false;
      }
    },

    async fetchDetail(loginId: string) {
      const res = await axios.post(
        `${API_BASE}/api/admin/inst/instDetail`,
        toForm({ loginID: loginId }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );

      const data = res.data ?? {};

      // ✅ 래퍼 방어 ( {result, detail:{...}} or {...} )
      const raw = (data.detail ?? data) as any;

      const detail: InstructorDetail = {
        loginId: raw.loginID ?? raw.loginId ?? loginId,
        name: raw.name ?? '',
        phone: raw.phone ?? '',
        email: raw.email ?? '',
        zipcode: raw.zipcode ?? '',
        addr1: raw.addr1 ?? '',
        addr2: raw.addr2 ?? '',
        birthday: raw.birthday ?? '',
        gender: raw.gender ?? '',
        regDate: raw.reg_date ?? raw.regDate ?? '',
        retDate: raw.ret_date ?? raw.retDate ?? '',
        status: raw.status ?? '',
        eduLevel: raw.edu_level ?? raw.eduLevel ?? '',
        career: raw.career ?? '',

        // ✅ 이미지 원본 필드도 넣기 (있을 때만)
        img_logi_path: raw.img_logi_path ?? raw.imgLogiPath ?? raw.img_logical_path ?? '',
        img_name: raw.img_name ?? raw.imgName ?? raw.img_file_name ?? '',
      };

      // ✅ profileUrl 조합
      const p = String(detail.img_logi_path ?? '').trim();
      const n = String(detail.img_name ?? '').trim();

      if (p && n) {
        const base = API_BASE.replace(/\/+$/, '');
        const path = (p.startsWith('/') ? p : `/${p}`);
        const path2 = path.endsWith('/') ? path : `${path}/`;
        const file = n.startsWith('/') ? n.slice(1) : n;
        detail.profileUrl = `${base}${path2}${file}`;
      } else {
        detail.profileUrl = '';
      }

      this.detail = detail;
    },

    async fetchCourses(loginId: string) {
      const res = await axios.post(
        `${API_BASE}/api/admin/inst/courses`,
        toForm({ loginID: loginId }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );

      const data = res.data ?? {};
      this.courses = Array.isArray(data.list) ? data.list : [];
    },

    async fetchEval(loginId: string) {
      const res = await axios.post(
        `${API_BASE}/api/admin/inst/eval`,
        toForm({ loginID: loginId }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

      const data = res.data ?? {};
      this.evalText = data.eval ?? data.evalText ?? data.content ?? '';
    },

    async saveEval(loginId: string, evalText: string) {
      await axios.post(
        `${API_BASE}/api/admin/inst/eval/save`,
        toForm({
        loginID: loginId,
        content: evalText, // ✅ 여기 핵심 (eval -> content)
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

      this.evalText = evalText;
    },

    async updateStatus(loginId: string, status: 'W' | 'R' | 'Q' | 'D') {
      await axios.post(
        `${API_BASE}/api/admin/inst/updateInstructorStatus`,
        toForm({
        loginID: loginId,
        status: status,
        // 혹시 백엔드가 loginId로 받으면 같이 받게:
        loginId: loginId,
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

      if (this.detail && this.detail.loginId === loginId) this.detail.status = status;
    },
  },
});
