import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

const myApi = axios.create({
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

// [강사 기능] 학습자료 목록 조회
export const fetchMaterialsList = async (searchParams :any) => {
    const res = await myApi.get(`${API_BASE}/inst/loadMaterials`, { 
        params: searchParams 
    });
    return res.data;
};

// [강사 기능] 강의 목록 조회
export const fetchTeacherCourseList = async () => {
    const response = await myApi.get(`${API_BASE}/inst/loadInstCourse`);
    return response.data;
};

// [강사 기능] 새 학습자료 등록
export const insertMaterial = async(formDataRaw: any) => {
    const formData = new FormData();
    formData.append('course_id', formDataRaw.course_id);
    formData.append('title', formDataRaw.title);
    formData.append('register_date', formDataRaw.register_date);
    formData.append('update_date', formDataRaw.update_date);
    if (formDataRaw.file) {
        formData.append('file', formDataRaw.file); 
    }
    const res = await myApi.post(`${API_BASE}/inst/insertMaterial`, formData, {
        headers: { 'Content-Type' : 'multipart/form-data'}
    });
    return res.data;
}

// [강사 기능] 학습자료 삭제
export const deleteMaterial = async (materialsId: number, fileId: number) => {
    try {
        const res = await myApi.post(`${API_BASE}/inst/deleteMaterial`, null, {
            params: {
                materials_id: materialsId,
                file_id: fileId
            }
        });
        return res.data;
    } catch (error) {
        console.error("❌ 삭제 요청 중 에러 발생:", error);
        throw error;
    }
};

// [강사 기능] 학습자료 수정
export const updateMaterials = async (formDataRaw: any) => {
    const formData = new FormData();
    formData.append('materials_id', formDataRaw.materials_id); 
    formData.append('course_id', formDataRaw.course_id);
    formData.append('title', formDataRaw.title);
    formData.append('register_date', formDataRaw.register_date);
    formData.append('update_date', formDataRaw.update_date);
    if (formDataRaw.file) {
        formData.append('file', formDataRaw.file); 
    }
    const res = await myApi.post(`${API_BASE}/inst/updateMaterial`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
}

/**
 * ⭐ [공통] 파일 다운로드 함수
 * userType에 따라 /inst/ 또는 /stu/ 경로를 동적으로 생성
 */
export const downloadFile = (fileId: number, userType: 'inst' | 'stu' = 'inst') => {
    const downloadUrl = `${API_BASE}/${userType}/downloadMaterial?file_id=${fileId}`;
    console.log(`[${userType}] 다운로드 요청 URL:`, downloadUrl);
    window.location.href = downloadUrl;
};

// ---------------------------------- 학생 기능

/** [학생] 학습자료 목록 조회 (POST 방식) */
export const fetchStudentMaterialsList = async (searchParams: any) => {
    const res = await myApi.post(`${API_BASE}/stu/loadMaterials`, searchParams);
    return res.data; 
};

/** [학생] 수강 강의 목록 조회 */
export const fetchStudentCourseList = async () => {
    const res = await myApi.post(`${API_BASE}/stu/loadStuCourse`);
    return res.data;
};

export default myApi;