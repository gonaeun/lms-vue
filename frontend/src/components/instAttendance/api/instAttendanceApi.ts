import axios from "axios";
import { API_BASE } from "../../../lib/api";

const getAuthUser = () => {
  const authData = sessionStorage.getItem('authUser');
  if (!authData) return null;
  try {
    return JSON.parse(authData);
  } catch (e) {
    console.error("Parsing error in authUser", e);
    return null;
  }
};

const isLogin = () => {
  const user = getAuthUser();
  return !!(user && user.loginId);
};

// 인터페이스에 날짜 검색 필드 추가
export interface AttendanceSearchParams {
  currentPage: string;
  pageSize: string;
  title?: string;
  search_sdate?: string;
  search_edate?: string;
  oname?: string;
  order?: string;
}

export interface AttendanceCourseListParams {
  course_id: string;
  currentPage: string;
  pageSize: string;
}

// 1. 전체 강의 목록 조회 (날짜 검색 포함)
export const fetchAllCourses = (params: AttendanceSearchParams) => {
  if (!isLogin()) return Promise.resolve(null);

  // URLSearchParams 대신 일반 객체(Payload) 생성
  const payload = {
    currentPage: params.currentPage || '1',
    pageSize: params.pageSize || '5',
    title: params.title || '',
    // oname: params.title ? 'title' : '',
    search_sdate: params.search_sdate || '',
    search_edate: params.search_edate || '',
    oname: params.oname || 'start_date',
    order: params.order || 'DESC'
  };

  return axios.post(`${API_BASE}/inst/allCourseList.json`, payload, {
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
  });
};

// 2. 강의별 학생 목록 조회
export const fetchCourseStudentList = (params: AttendanceCourseListParams) => {
  if (!isLogin()) return Promise.resolve(null);
  
  return axios.post(`${API_BASE}/inst/courseStudentList.json`, params, {
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
  });
};

// 3. 학생 출석 상세 조회
export const fetchStudentAttendanceDetail = (params: Record<string, any>) => {
  if (!isLogin()) return Promise.resolve(null);
  
  return axios.post(`${API_BASE}/inst/stuAttDtlList.json`, params, {
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
  });
};

// 4. 출석 정보 수정
export const modifyStudentAttendance = (params: Record<string, any>) => {
  if (!isLogin()) return Promise.resolve(null);
  
  return axios.post(`${API_BASE}/inst/modifyStuAtt`, params, {
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
  });
};

// 5. 출석 정보 등록
export const registerStudentAttendance = (list: any[]) => {
  if (!isLogin()) return Promise.resolve(null);
  
  return axios.post(`${API_BASE}/inst/stuAttDtlReg`, list, {
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
  });
};