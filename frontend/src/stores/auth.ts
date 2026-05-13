import { defineStore } from 'pinia';
import { API_BASE } from '../lib/api';
import { getFirstMenuUrl } from '../lib/menu';

export type AuthUser = {
  loginId: string;
  userNm: string;
  userType: string;
};

export type MenuChild = {
  mnu_nm?: string;
  mnu_url?: string;
};

export type MenuGroup = {
  mnu_nm?: string;
  mnu_url?: string;
  nodeList?: MenuChild[];
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    menuList: [] as MenuGroup[],
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.user),
    homePath: (state) => {
      const menuPath = getFirstMenuUrl(state.menuList);
      if (menuPath) return menuPath;
      if (!state.user) return '/login';
      if (state.user.userType === 'A') return '/admin/dashboard';
      if (state.user.userType === 'I') return '/inst/course-list';
      return '/stu/courses';
    },
  },
  actions: {
    restore() {
      if (!this.user) {
        const rawUser = sessionStorage.getItem('authUser');
        if (rawUser) {
          try {
            this.user = JSON.parse(rawUser);
          } catch {
            this.user = null;
          }
        }
      }

      if (!this.menuList.length) {
        const rawMenu = sessionStorage.getItem('usrMnuAtrt');
        if (rawMenu) {
          try {
            this.menuList = JSON.parse(rawMenu);
          } catch {
            this.menuList = [];
          }
        }
      }
    },
    async login(id: string, pw: string) {
      const body = new URLSearchParams({
        lgn_Id: id,
        pwd: pw,
      });

      const res = await fetch(`${API_BASE}/loginProc.do`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      });

      const data = await res.json();

      if (!res.ok || data.result !== 'SUCCESS') {
        throw new Error(data.resultMsg || '로그인 실패');
      }

      this.user = {
        loginId: data.loginId,
        userNm: data.userNm,
        userType: data.userType,
      };

      this.menuList = Array.isArray(data.usrMnuAtrt) ? data.usrMnuAtrt : [];

      sessionStorage.setItem('authUser', JSON.stringify(this.user));
      sessionStorage.setItem('usrMnuAtrt', JSON.stringify(this.menuList));

      return data;
    },
    async logout() {
      try {
        await fetch(`${API_BASE}/loginOut.do`, {
          credentials: 'include',
        });
      } catch {
        // ignore network errors on logout
      }

      this.user = null;
      this.menuList = [];
      sessionStorage.removeItem('authUser');
      sessionStorage.removeItem('usrMnuAtrt');
    },
    async checkDuplicate(type:'ID' | 'EMAIL', value:string){
      const url = type === 'ID' ? `${API_BASE}/check_loginID` : `${API_BASE}/join/checkDuplicateEmail`;
      const body = new URLSearchParams({ [type === 'ID' ? 'loginID' : 'email']: value });

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      return await res.json();
    },
    async register(params: URLSearchParams) {
      const res = await fetch(`${API_BASE}/register.do`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      });

      if (!res.ok) throw new Error("서버 응답 에러");
      const data = await res.json();
      if (data.result !== "SUCCESS") throw new Error(data.resultMsg || "가입 실패");
      return data;
    },
    async findId(email:string){
      const params = new URLSearchParams({ email });
      const res = await fetch(`${API_BASE}/findID`,{
        method:"POST",
        headers:{"Content-Type": "application/x-www-form-urlencoded"},
        body:params,
      });
      if(!res.ok) throw new Error("서버 응답 에러");
      return await res.text();
    },
    async findPassword(id:string, email:string) {
      const params = new URLSearchParams({ id, email });
      const res = await fetch(`${API_BASE}/searchPassword`,{
        method:"POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });
      if(!res.ok) throw new Error("서버 응답 에러");
      return await res.text();
    },
  },
});
