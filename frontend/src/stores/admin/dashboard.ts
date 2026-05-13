import { defineStore } from 'pinia';
import axios from 'axios';
import { API_BASE } from '../../lib/api';

// 사용자 인원 통계
type UserStats = {
  totalUsers: number;
  students: number;
  teachers: number;
  newUsers: number;
};

// 공지 사항 카드
type NoticeItem = {
  notice_id: number;
  title: string;
  user?: string;
  loginID?: string;
  reg_date?: string | number;
};

type  recentSur = {
  surveyId: number;
  title: string;
  createdAt: string;
  loginId: string;
};

// 실제 필드명은 ADashboard 모델/응답 보고 맞추면 됨 (일단 유연하게)
type ClassroomItem = Record<string, any>;
type ExamItem = Record<string, any>;

export const useAdminDashboardStore = defineStore('adminDashboard', {
  state: () => ({
    loading: false as boolean,
    error: '' as string,

    userStats: null as UserStats | null,
    classrooms: [] as ClassroomItem[],
    exams: [] as ExamItem[],
    unansweredQna: [] as any[],
    recentNotices: [] as NoticeItem[],
    recentSurveys: [] as recentSur[],
  }),

  actions: {
    async fetchUserStats() {
      const { data } = await axios.get<UserStats>(`${API_BASE}/admin/dashboard/viewUsers`, {
        withCredentials: true,
      });
      this.userStats = data;
    },

    async fetchClassrooms() {
      const { data } = await axios.get<ClassroomItem[]>(`${API_BASE}/admin/dashboard/viewClassrooms`, {
        withCredentials: true,
      });
      this.classrooms = Array.isArray(data) ? data : [];
    },

    async fetchExams() {
      const { data } = await axios.get<ExamItem[]>(`${API_BASE}/admin/dashboard/viewExam`, {
        withCredentials: true,
      });
      this.exams = Array.isArray(data) ? data : [];
    },

    // Q&A
    async fetchUnansweredQna(limit = 5) {
      try {
        const { data } = await axios.get(`${API_BASE}/admin/qna`, {
          withCredentials: true,
          params: {
            page: 1,
            answerStatus: 'N',
          },
        });

        const list = Array.isArray(data?.qnaList) ? data.qnaList : [];
        this.unansweredQna = list.slice(0, limit);
      } catch (e) {
        this.unansweredQna = [];
        console.warn('QnA 미답변 조회 실패:', e);
      }
    },

    // 공지 사항
    async fetchRecentNotices(limit = 5) {
      try {
        const { data } = await axios.get(`${API_BASE}/admin/notices/list`, {
          withCredentials: true,
          params: {
            currentPage: 1,
            pageSize: limit,
            searchType: 'all',
            sname: '',
            orderBy: 'reg_date',
            orderDir: 'desc',
          },
        });

        const list = Array.isArray(data?.notice) ? data.notice : [];
        this.recentNotices = list.slice(0, limit);
      } catch (e) {
        this.recentNotices = [];
        console.warn('공지 최근 목록 조회 실패:', e);
      }
    },
    
    // 설문 조사
    async fetchRecentSurveys(limit = 5) {
      try {
        // surveyList.do는 보통 POST로 호출되는 경우가 많아서 POST로 처리
        const form = new URLSearchParams();
        form.set('currentPage', '1');
        form.set('pageSize', String(limit));

        const res = await axios.post(`${API_BASE}/survey/surveyList.do`, form, {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          responseType: 'text',
          // axios가 HTML을 JSON으로 파싱하려고 하는 걸 방지
          transformResponse: (r) => r,
        });

        const html = String(res.data ?? '');

        // ✅ 세션 만료 등으로 통째 페이지가 올 수도 있으니 간단 방어
        if (html.includes('<html') || html.toLowerCase().includes('login')) {
          this.recentSurveys = [];
          console.warn('설문 목록이 HTML 페이지로 내려왔습니다(세션 만료 가능).');
          return;
        }

        // surveyList_admin.jsp 조각은 <tr>만 내려올 수 있어 table로 감싸서 파싱 안정화
        const wrapped = `<table><tbody>${html}</tbody></table>`;
        const doc = new DOMParser().parseFromString(wrapped, 'text/html');

        const rows = Array.from(doc.querySelectorAll('tbody tr'));
        const list = rows
          .map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').trim()))
          // "데이터가 존재하지 않습니다." 같은 빈 상태 row 방어
          .filter((cols) => cols.length >= 6 && cols[0] && cols[0] !== '데이터가 존재하지 않습니다.')
          .slice(0, limit)
          .map((cols) => ({
            surveyId: Number(cols[0]) || 0,
            title: cols[1] || '-',
            createdAt: (cols[2] || '').split(' ')[0], // createdAt이 'YYYY-MM-DD HH:mm:ss'면 날짜만
            loginId: cols[5] || '-', // JSP 기준 6번째가 loginId
          }))
          .filter((x) => x.surveyId > 0);

        this.recentSurveys = list;
      } catch (e) {
        this.recentSurveys = [];
        console.warn('설문 최근 목록 조회/파싱 실패:', e);
      }
    },

    async fetchAll() {
      this.loading = true;
      this.error = '';
      try {
        await Promise.all([
          this.fetchUserStats(), 
          this.fetchClassrooms(), 
          this.fetchExams(),
          this.fetchRecentNotices(5),
          this.fetchRecentSurveys(5),
        ]);
        await this.fetchUnansweredQna(5); // QnA는 따로 (내부에서 try/catch)
      } catch (e: any) {
        this.error = e?.message ?? '대시보드 데이터를 불러오지 못했습니다.';
      } finally {
        this.loading = false;
      }
    },
  },
});