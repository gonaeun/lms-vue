import axios from "axios";
import { API_BASE } from "../../lib/api";

const instance = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

export const instructorApi = {
  fetchUserInfo: async () => {
    const res = await instance.post("/inst/userInfoAjax");
    return res.data;
  },

  updateUserInfo: async (payload: any) => {
    const res = await instance.post("/inst/updateUserInfo", payload, {
      headers: { "Content-Type": "application/json;charset=UTF-8" },
    });
    return res.data;
  },

  uploadProfileImage: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await instance.post("/inst/uploadProfileImage", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  fetchEduCareer: async () => {
    const res = await instance.post("/inst/getEduCareer");
    return res.data;
  },

  updateEduCareer: async (payload: { eduLevel: string; career: string }) => {
    const params = new URLSearchParams();
    params.append("eduLevel", payload.eduLevel);
    params.append("career", payload.career);

    const res = await instance.post("/inst/updateEduCareer", params);
    return res.data;
  },

  fetchMyCourseList: async (payload: { currentPage?: number; pageSize?: number }) => {
    const params = new URLSearchParams();
    params.append("currentPage", String(payload.currentPage ?? 1));
    params.append("pageSize", String(payload.pageSize ?? 5));

    const res = await instance.post("/inst/getMyCourseList", params);
    return res.data;
  },
};
