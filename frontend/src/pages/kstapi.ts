import axios from 'axios';

// 이미지에 정의된 API_BASE 설정 (Vite 환경 변수 활용)
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

// 1. 공통 설정
const myApi = axios.create({
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

// 요청 인터셉터 (디버깅용)
myApi.interceptors.request.use(config => {
    console.log(`[API 요청 주소]: ${config.url}`);
    return config;
});

// =====================================================================================
//                                   [강사(Instructor) 기능]
// =====================================================================================

// 강의 목록 조회
export const fetchTeacherCourseList = async () => {
    const response = await myApi.get(`${API_BASE}/inst/loadInstCourse`); 
    return response.data || [];
}

// 등록한 과제 목록 조회 
export const fetchHomeworkList = async () => {
    const res = await myApi.get(`${API_BASE}/inst/homeworklist`);
    return res.data || [];
}

// 새 과제 등록
export const insertAssignment = async (formDataRaw: any) => {
    const formData = new FormData();
    if (formDataRaw.file instanceof File) { 
        formData.append('files', formDataRaw.file); 
    }
    const voData = {
        course_id: Number(formDataRaw.course_id),
        title: formDataRaw.title,
        content: formDataRaw.content,
        start_date: formDataRaw.start_date,
        end_date: formDataRaw.end_date
    };
    formData.append('data', new Blob([JSON.stringify(voData)], { type: 'application/json' }));

    try {
        const res = await myApi.post(`${API_BASE}/inst/assignmentinsertreact`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data;
    } catch (error: any) {
        console.error("서버 응답 에러:", error.response?.data);
        throw error;
    }
};

// 과제 수정 
export const updateAssignment = async (formDataRaw: any) => {
    const formData = new FormData();
    if (formDataRaw.file) { 
        formData.append('files', formDataRaw.file); 
    }
    const voData = {
        homework_code: formDataRaw.homework_code,
        course_id: formDataRaw.course_id,
        title: formDataRaw.title,
        content: formDataRaw.content,
        start_date: formDataRaw.start_date,
        end_date: formDataRaw.end_date
    };
    formData.append('data', new Blob([JSON.stringify(voData)], { type: 'application/json' }));

    const res = await myApi.post(`${API_BASE}/inst/assignmentupdate`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};

// 과제 삭제
export const deleteAssignment = async (homeworkCode: number) => {
    const res = await myApi.delete(`${API_BASE}/inst/assignmentDelete?homework_code=${homeworkCode}`);
    return res.data;
}

// 모든 학생의 제출물 목록 조회 (채점용)
export const fetchAllSubmissions = async () => {
    const res = await myApi.get(`${API_BASE}/inst/submissions/listAll`);
    return res.data || [];
};

// ⭐ [수정됨] 과제 파일 다운로드 (변경된 서버 주소 반영)
export const downloadAssignmentFile = (fileId: any) => {
    if (!fileId) return alert("파일 ID가 없습니다.");
    // HomeworkFileController의 매핑 경로(/homeworkfile/download) 사용
    const downloadUrl = `${API_BASE}/homeworkfile/download?fileId=${fileId}`;
    console.log("과제 다운로드 요청 URL:", downloadUrl);
    window.location.href = downloadUrl;
};

// =====================================================================================
//                                   [학생(Student) 기능]
// =====================================================================================

// 학생용 과제 목록 조회 (제출 전 목록)
export const fetchStudentHomeworkList = async () => {
    const res = await myApi.get(`${API_BASE}/stu/homeworklist`);
    return res.data || [];
}

// 학생 수강 목록 조회
export const fetchStudentCourseList = async () => {
    try {
        const response = await myApi.get(`${API_BASE}/stu/my-courses/loadMyCourse`, {
            params: { currentPage: 1, pageSize: 100, searchKey: '', searchWord: '' }
        });
        return response.data || [];
    } catch (error) {
        console.error("수강 목록 로드 실패:", error);
        return [];
    }
};

// 과제 제출하기 (파일 포함)
export const submitStudentAssignment = async (formData: FormData) => {
    const res = await myApi.post(`${API_BASE}/stu/submitSubmission`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};

// 학생의 제출 결과 목록 조회 (채점 완료 & 이의제기 확인용)
export const fetchSubmittedList = async () => {
    const res = await myApi.get(`${API_BASE}/stu/submittedList`);
    return res.data || [];
}

// 이의제기 신청 및 재신청
export const updateStudentAppeal = async (data: any) => {
  // 반드시 API_BASE를 붙여서 8080 포트로 요청이 가도록 수정합니다.
  return await myApi.post(`${API_BASE}/stu/submitAppeal`, data); 
};
// 로그인 등 기타 범용 요청 예시
export const loginProcess = async (loginData: any) => {
    const res = await myApi.post(`${API_BASE}/loginProc.do`, loginData);
    return res.data;
};

export default myApi;