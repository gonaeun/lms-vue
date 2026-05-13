import axios from 'axios';
import { API_BASE } from '../../../lib/api';

const API_load = 'inst';

axios.defaults.withCredentials = true;

// 파라미터를 URLSearchParams로 변환하는 헬퍼 함수
const makeForm = (params: Record<string, any>) => {
  const formData = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) formData.append(key, String(value));
  });
  return formData;
};

export const coursePlanApi = {
  // 1. 목록 조회
  fetchCoursePlanList: (params: any) => 
    axios.post(`${API_BASE}/${API_load}/classPlanList`, makeForm(params)),

  // 2. 검색 조회
  searchCoursePlanList: (params: any) => 
    axios.post(`${API_BASE}/${API_load}/searchCoursePlanList`, makeForm(params)),

  // 3. 기초 정보 
  fetchCommonInfo: () => Promise.all([
    axios.post(`${API_BASE}/${API_load}/instlist`, makeForm({})),
    axios.post(`${API_BASE}/${API_load}/classList`, makeForm({})),
    axios.post(`${API_BASE}/${API_load}/classTimelist`, makeForm({}))
  ]),

  // 4. 상세 조회
  fetchDetail: (params: any) => 
    axios.post(`${API_BASE}/${API_load}/coursePlanDetailList`, makeForm(params)),

  // 5. 등록 및 수정
  register: (params: any) => axios.post(`${API_BASE}/${API_load}/regCoursePlan`, makeForm(params)),
  modify: (params: any) => axios.post(`${API_BASE}/${API_load}/modifyCoursePlan`, makeForm(params)),
  remove: (params: any) => axios.post(`${API_BASE}/${API_load}/deleteCoursePlan`, makeForm(params))
};