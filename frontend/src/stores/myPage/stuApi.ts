
import { API_BASE } from '../../lib/api'; 
import axios from "axios";

// API 기본 설정
const instance = axios.create({
  baseURL: API_BASE, // 백엔드 포트번호 8080 반영
  withCredentials: true, // 세션 쿠키 공유를 위한 핵심 설정
});

export const studentApi = {
  // 1. 사용자 정보 조회 (세션 기반)
  fetchUserInfo: async () => {
    const res = await instance.post("/stu/userInfoAjax");
    return res.data;
  },

  // 2. 정보 수정 (JSON 방식)
  updateUserInfo: async (payload: any) => {
    const res = await instance.post("/stu/updateUserInfo", payload, {
      headers: { "Content-Type": "application/json;charset=UTF-8" },
    });
    return res.data;
  },

  // 3. 프로필 이미지 업로드 (Multipart 방식)
  uploadProfileImage: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await instance.post("/stu/uploadProfileImage", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  // 4. 비밀번호 변경 (URLSearchParams 방식)
  changePassword: async ({ oldPassword, newPassword, userType }: any) => {
    const prefix = userType === 'I' ? '/inst' : '/stu';
    const res = await instance.post(
      `${prefix}/changePassword`,
      new URLSearchParams({ oldPassword, newPassword })
    );
    return res.data;
  },

  // 5. 수강 현황 조회
  fetchCourseStatus: async () => {
    const res = await instance.post("/stu/getCourseStatus");
    return res.data;
  },

  // 6. 주차별 성적 조회 (Query Parameter 방식)
  fetchPeriodScores: async (courseId: number) => {
    const res = await instance.post("/stu/getPeriodScores", null, {
      params: { courseId }
    });
    return res.data;
  },

  // 7. 이력서 업로드
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append("uploadFile", file);
    const res = await instance.post("/stu/resume", formData);
    return res.data;
  },

  // 8. 이력서 다운로드 (Blob 방식)
  downloadResume: async (resumeId: number | string, fileName: string) => {
    const res = await instance.get("/stu/resume/download", {
      params: { resumeId },
      responseType: "blob",
    });
    
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },
};