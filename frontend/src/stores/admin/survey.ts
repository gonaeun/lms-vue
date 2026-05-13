import { defineStore } from 'pinia';
import axios from 'axios';
import { API_BASE } from '../../lib/api';

export type SurveyUseYn = 'Y' | 'N';
export type QuestionType = 'score' | 'text';

export interface SurveyRow {
  surveyId: number | string;
  title: string;
  createdAt: string;
  viewCount: number;
  useYn: 'Y' | 'N';
  loginId: string;
  loginName?: string;
  courseId?: number | string;

  /** ✅ 학생용: 내 응답 여부(완료/미완료) */
  responseYn?: 'Y' | 'N';
}

export interface CourseOption {
  courseId: string | number;
  title: string;
  className?: string;
}

export interface SurveyDetail {
  surveyId: string | number;
  loginId: string;
  title: string;
  courseId: string | number;
  useYn: SurveyUseYn;
  createdAt?: string;
  viewCount?: number;
}

export interface SurveyQuestion {
  questionId: string | number;
  content: string;
  type: QuestionType;
}

export interface SurveyQuestionStat {
  questionId: number;
  questionOrder: number;
  questionContent: string;
  questionType: QuestionType;
  responseCount: number;
  avgScore?: number;
  score5Count?: number;
  score4Count?: number;
  score3Count?: number;
  score2Count?: number;
  score1Count?: number;
}

export interface SurveyResponseRow {
  userName: string;
  loginId: string;
  questionOrder: number;
  questionContent: string;
  questionType: QuestionType;
  scoreValue?: number;
  textValue?: string;
  createdAt: string;
}

export interface TextResponseRow {
  userName: string;
  loginId: string;
  textValue: string;
  createdAt: string;
}

export interface SurveyStatistics {
  survey: {
    title: string;
    createdAt: string;
    viewCount: number;
  };
  questionStats: SurveyQuestionStat[];
  allResponses: SurveyResponseRow[];
}

// 학생 응답 저장
export interface SurveyResponseSavePayload {
  action: 'I';
  surveyId: string | number;
  questionId: string | number;
  courseId: string | number; // JSP도 넣고 있음(임시로 1)
  scoreValue?: string | number;
  textValue?: string;
}

function toParams(obj: Record<string, any>) {
  const p = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    p.append(k, String(v));
  });
  return p;
}

export const useAdminSurveyStore = defineStore('adminSurvey', {
  state: () => ({
    loading: false,
    error: '' as string,

    list: [] as SurveyRow[],
    totalCnt: 0,
    currentPage: 1,
    pageSize: 5,

    courseLoading: false,
    courses: [] as CourseOption[],

    detailLoading: false,
    detail: null as SurveyDetail | null,
    questions: [] as SurveyQuestion[],

    statsLoading: false,
    statistics: null as SurveyStatistics | null,

    textRespLoading: false,
    textResponses: [] as TextResponseRow[],
  }),

  getters: {
    /** ✅ 학생 완료/미완료 판단용 */
    isResponded: (_state) => (row: SurveyRow) => row.responseYn === 'Y',
  },

  actions: {
    async fetchSurveyList(params: {
      title?: string;
      from_date?: string;
      to_date?: string;
      currentPage?: number;
      pageSize?: number;
    }) {
      this.loading = true;
      this.error = '';

      try {
        const currentPage = params.currentPage ?? 1;
        const pageSize = params.pageSize ?? this.pageSize;

        const res = await axios.post(
          `${API_BASE}/survey/surveyListAjax.do`,
          toParams({
            title: params.title ?? '',
            from_date: params.from_date ?? '',
            to_date: params.to_date ?? '',
            currentPage,
            pageSize,
          }),
          { withCredentials: true }
        );

        if (res.data?.resultMsg !== 'SUCCESS') {
          throw new Error(res.data?.errorMsg ?? '목록 조회 실패');
        }

        const rawList = Array.isArray(res.data.list) ? res.data.list : [];

        // ✅ 안전 매핑(필드명이 조금 달라도 최대한 흡수)
        this.list = rawList.map((r: any) => ({
          surveyId: r.surveyId ?? r.survey_id ?? r.id,
          title: r.title ?? '',
          createdAt: r.createdAt ?? r.created_at ?? r.reg_date ?? '',
          viewCount: Number(r.viewCount ?? r.view_count ?? 0),
          useYn: (r.useYn ?? r.use_yn ?? 'Y') as 'Y' | 'N',
          loginId: r.loginId ?? r.login_id ?? r.loginID ?? '',
          loginName: r.loginName ?? r.login_name ?? undefined,
          courseId: r.courseId ?? r.course_id ?? undefined,
          responseYn: (r.responseYn ?? r.response_yn ?? r.doneYn ?? 'N') as 'Y' | 'N',
        }));

        this.totalCnt = Number(res.data.totalCnt ?? 0);
        this.currentPage = currentPage;
        this.pageSize = pageSize;
      } catch (e: any) {
        this.error = e?.message ?? '목록 조회 실패';
        this.list = [];
        this.totalCnt = 0;
      } finally {
        this.loading = false;
      }
    },

    async fetchActiveCourses() {
      this.courseLoading = true;
      this.error = '';
      try {
        const res = await axios.post(`${API_BASE}/survey/getActiveCourseList.do`, toParams({}), {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        if (res.data?.resultMsg === 'SUCCESS') {
          this.courses = Array.isArray(res.data.courseList) ? res.data.courseList : [];
        } else {
          this.courses = [];
          this.error = '강의 목록 조회 실패';
        }
      } catch (e: any) {
        this.error = e?.message ?? '강의 목록 조회 실패';
      } finally {
        this.courseLoading = false;
      }
    },

    async fetchSurveyDetail(surveyId: string | number) {
      this.detailLoading = true;
      this.error = '';
      try {
        const res = await axios.post(`${API_BASE}/survey/detailSurvey.do`, toParams({ surveyId }), {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        if (res.data?.resultMsg === 'SUCCESS') {
          this.detail = res.data.result;
          this.questions = Array.isArray(res.data.questions)
          ? res.data.questions.map((q: any) => ({
            questionId: q.questionId,
            content: q.content ?? '',
            type: (q.type ?? 'score') as QuestionType,
            }))
          : [];
        } else {
          this.detail = null;
          this.questions = [];
          this.error = res.data?.resultMsg ?? '상세 조회 실패';
        }
      } catch (e: any) {
        this.error = e?.message ?? '상세 조회 실패';
      } finally {
        this.detailLoading = false;
      }
    },

    /** 등록/수정 */
    async saveSurvey(payload: {
      action: 'I' | 'U';
      surveyId?: string | number;
      loginId: string;
      title: string;
      courseId: string | number;
      useYn?: SurveyUseYn;
      questionContents: string[];
      questionTypes: QuestionType[];
    }) {
      this.error = '';

      const res = await axios.post(
        `${API_BASE}/survey/surveySave.do`,
        toParams({
          action: payload.action,
          surveyId: payload.surveyId ?? '',
          loginId: payload.loginId,
          title: payload.title,
          courseId: payload.courseId,
          useYn: payload.useYn ?? 'Y',
        }),
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          transformRequest: [
            (data) => {
              const p = new URLSearchParams(data as any);
              payload.questionContents.forEach((v) => p.append('questionContents', v));
              payload.questionTypes.forEach((v) => p.append('questionTypes', v));
              return p;
            },
          ],
        }
      );

      return res.data;
    },

    async deleteSurvey(payload: { surveyId: string | number; action: 'D' }) {
      this.error = '';
      const res = await axios.post(
        `${API_BASE}/survey/surveyDelete.do`,
        toParams({
          action: payload.action,
          surveyId: payload.surveyId,
        }),
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }
      );
      return res.data;
    },

    async fetchSurveyStatistics(surveyId: string | number) {
      this.statsLoading = true;
      this.error = '';
      try {
        const res = await axios.post(`${API_BASE}/survey/getSurveyStatistics.do`, toParams({ surveyId }), {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        if (res.data?.resultMsg === 'SUCCESS') {
          this.statistics = {
            survey: res.data.survey,
            questionStats: Array.isArray(res.data.questionStats) ? res.data.questionStats : [],
            allResponses: Array.isArray(res.data.allResponses) ? res.data.allResponses : [],
          };
        } else {
          this.statistics = null;
          this.error = '통계 조회 실패';
        }
      } catch (e: any) {
        this.error = e?.message ?? '통계 조회 실패';
      } finally {
        this.statsLoading = false;
      }
    },

    async fetchTextResponses(questionId: number) {
      this.textRespLoading = true;
      this.error = '';
      try {
        const res = await axios.post(`${API_BASE}/survey/getTextResponses.do`, toParams({ questionId }), {
          withCredentials: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        if (res.data?.resultMsg === 'SUCCESS') {
          this.textResponses = Array.isArray(res.data.textResponses) ? res.data.textResponses : [];
        } else {
          this.textResponses = [];
          this.error = '주관식 응답 조회 실패';
        }
      } catch (e: any) {
        this.error = e?.message ?? '주관식 응답 조회 실패';
      } finally {
        this.textRespLoading = false;
      }
    },

    async saveSurveyResponse(payload: SurveyResponseSavePayload) {
      this.error = '';
      const res = await axios.post(
        `${API_BASE}/survey/surveyResponseSave.do`,
        toParams({
        action: payload.action,
        surveyId: payload.surveyId,
        questionId: payload.questionId,
        courseId: payload.courseId,
        scoreValue: payload.scoreValue ?? '',
        textValue: payload.textValue ?? '',
        }),
        {
        withCredentials: true,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }
    );
      return res.data;
    },
  },
});