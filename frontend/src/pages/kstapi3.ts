import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

const myApi = axios.create({
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
});

// ==========================================
// 1. 강사(Instructor) 전용 API
// ==========================================

// 강사: 시험 목록 조회
export const fetchExamsList = async (params: any) => {
    const res = await myApi.get(`${API_BASE}/inst/exams/list`, { params });
    return res.data;
};

// 강사: 강의 목록 조회
export const fetchExamCourseList = async () => {
    const res = await myApi.get(`${API_BASE}/inst/exams/courses`);
    return res.data;
};

// 강사: 시험 등록 (RegTestDTO 전송)
export const registerExam = async (examData: any) => {
    const res = await myApi.post(`${API_BASE}/inst/exam-register`, examData);
    return res.data;
};

// 강사: 시험 상세 문항 조회 (수정/상세용)
export const fetchExamDetail = async (courseId: number, period: number) => {
    const res = await myApi.get(`${API_BASE}/inst/exams/detail-info/${courseId}/${period}`);
    return res.data;
};


// [추가] 강사: 특정 시험의 학생별 제출 현황 조회 (제출 여부, 점수 등)
export const fetchStudentSubmissions = async (courseId: number, period: number) => {
    const res = await myApi.get(`${API_BASE}/inst/exams/submissions/${courseId}/${period}`);
    return res.data;
};

// [추가] 강사: 특정 학생의 시험 상세 결과 조회 (채점 내역)
export const fetchStudentTestResult = async (courseId: number, period: number, studentId: string) => {
    const res = await myApi.get(`${API_BASE}/inst/exams/result/${courseId}/${period}/${studentId}`);
    return res.data;
};

// ==========================================
// 2. 학생(Student) 전용 API
// ==========================================

// 학생: 본인 수강 과정의 시험 목록 조회 (/stu/exams/list)
export const fetchStudentExams = async (params: any) => {
    const res = await myApi.get(`${API_BASE}/stu/exams/list`, { params });
    return res.data;
};

// 학생: 수강 중인 강의 목록 조회 (/stu/exams/courses)
export const fetchStudentCourses = async () => {
    const res = await myApi.get(`${API_BASE}/stu/exams/courses`);
    return res.data;
};

// 학생: 시험 응시 가능 여부 체크 (/stu/exams/check)
export const checkExamAvailable = async (courseId: number, period: number) => {
    const res = await myApi.get(`${API_BASE}/stu/exams/check`, { 
        params: { courseId, period } 
    });
    return res.data;
};

// 학생: 실제 시험 문제 불러오기 (/stu/exams/test/{courseId}/{period})
export const fetchExamQuestions = async (courseId: number, period: number) => {
    const res = await myApi.get(`${API_BASE}/stu/exams/test/${courseId}/${period}`);
    return res.data;
};

// 학생: 답안 제출 (/stu/exams/submit)
export const submitExamAnswer = async (answerData: any) => {
    const res = await myApi.post(`${API_BASE}/stu/exams/submit`, answerData);
    return res.data;
};

// 학생: 시험 결과 데이터 로드 (/stu/exams/result/{courseId}/{period}/data)
export const fetchExamResultData = async (courseId: number, period: number) => {
    const res = await myApi.get(`${API_BASE}/stu/exams/result/${courseId}/${period}/data`);
    return res.data;
};

export default myApi;