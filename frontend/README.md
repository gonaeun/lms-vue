# LMS Frontend (Vue 3 + Vite)

Vue 3(Composition API) + Vite + Pinia + Tailwind CSS 기반의 LMS 프론트 프로젝트입니다.
백엔드는 세션/쿠키 기반 로그인(`/loginProc.do`, `/loginOut.do`)을 사용합니다.

## 빠른 시작

```bash
npm install
npm run dev
```

기본 접속: `http://localhost:3000`

## 환경 변수

`VITE_API_BASE`로 백엔드 주소를 지정합니다.

예시: `.env.local`

```
VITE_API_BASE=http://localhost
```

## 폴더 구조 (핵심만)

- `src/components/common`
  - `Modal.vue`: 공용 모달
  - `Sidebar.vue`: 사이드바/로그아웃
- `src/pages`
  - `LoginPage.vue`: 로그인 화면
  - `admin/*`, `inst/*`, `stu/*`: 역할별 페이지
- `src/stores/auth.ts`: 로그인 상태/메뉴/로그아웃 관리
- `src/router/index.ts`: 라우팅 및 보호 라우트
- `src/styles/typography.css`: 타이포 토큰

## 로그인 상태 관리 (Pinia)

파일: `src/stores/auth.ts`

### 핵심 상태/메서드

- `state.user`: 로그인된 사용자 정보(`loginId`, `userNm`, `userType`)
- `state.menuList`: 백엔드에서 내려온 사이드바 메뉴(메뉴 그룹 + 하위 메뉴)
- `getters.isLoggedIn`: **로그인 여부 판별**
- `getters.homePath`: **역할에 따른 기본 이동 경로**
- `actions.restore()`: **새로고침 후 세션 복원**
- `actions.login(id, pw)`: **로그인 요청**(`/loginProc.do`)
- `actions.logout()`: **로그아웃 요청**(`/loginOut.do`) + 스토어/세션 초기화

### 로그인 상태 판별은 뭘로 하나?

`auth.isLoggedIn` 으로 판별합니다. 내부적으로 `state.user` 존재 여부를 확인합니다.

```ts
const auth = useAuthStore();
if (auth.isLoggedIn) {
  // 로그인 상태
} else {
  // 미로그인 상태
}
```

### 모든 페이지에서 로그인 상태 확인 (미로그인 → 로그인 페이지)

라우터 가드에서 처리합니다.
`src/router/index.ts`에 `auth.restore()`를 먼저 호출하고 `auth.isLoggedIn`을 검사합니다.

```ts
router.beforeEach((to) => {
  const auth = useAuthStore();
  auth.restore();

  const isPublic = to.path === '/login';
  if (!auth.isLoggedIn && !isPublic) {
    return '/login';
  }
});
```

### 로그인 예시 (페이지에서)

`src/pages/LoginPage.vue`에서 사용 중입니다.

```ts
await auth.login(form.id, form.pw);
router.push(auth.homePath);
```

### 로그인된 사용자 정보는 어디서 가져오나?

로그인 성공 시 `auth.login()`에서 아래 데이터를 `state.user`에 저장합니다.

- `auth.user.loginId` : 로그인 ID
- `auth.user.userNm` : 사용자 이름
- `auth.user.userType` : 역할(A/I/S)

그리고 세션 유지용으로 `sessionStorage`에도 저장합니다.

```ts
this.user = {
  loginId: data.loginId,
  userNm: data.userNm,
  userType: data.userType,
};
sessionStorage.setItem('authUser', JSON.stringify(this.user));
```

### 페이지에서 사용자 정보 사용 방법

```ts
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
auth.restore();

const name = auth.user?.userNm;
const loginId = auth.user?.loginId;
const role = auth.user?.userType;
```

### 사이드바 메뉴는 어디서 가져오나?

`auth.login()`에서 `usrMnuAtrt`를 `menuList`로 저장합니다.

```ts
this.menuList = Array.isArray(data.usrMnuAtrt) ? data.usrMnuAtrt : [];
sessionStorage.setItem('usrMnuAtrt', JSON.stringify(this.menuList));
```

`Sidebar.vue`에서 `auth.menuList`를 읽어 렌더링합니다.

### 새로고침해도 로그인 상태 유지되나?

네. `auth.restore()`가 `sessionStorage`에서 사용자/메뉴를 복원합니다.
라우터 가드나 사이드바에서 반드시 `restore()`를 호출하세요.

## 공용 모달 사용법

파일: `src/components/common/Modal.vue`

### 사용 예시

```vue
<template>
  <Modal :open="isOpen" title="알림" @close="isOpen = false">
    내용입니다.
    <template #footer>
      <button type="button" @click="isOpen = false">확인</button>
    </template>
  </Modal>
</template>

<script setup>
import { ref } from 'vue';
import Modal from '@/components/common/Modal.vue';

const isOpen = ref(false);
</script>
```

### 주요 포인트

- `:open="Boolean"` → 모달 열기/닫기
- `@close` → 배경/닫기 버튼 클릭 시 처리
- 기본 슬롯 → 본문
- `#footer` 슬롯 → 하단 버튼 영역

## 로그인/로그아웃 시 모달 테스트 연결

현재 테스트용으로 아래 위치에 모달이 연결되어 있습니다.

- 로그인 성공: `src/pages/LoginPage.vue`
- 로그아웃 완료: `src/components/common/Sidebar.vue`

디자인/텍스트는 추후 `Modal.vue`만 수정하면 전체에 반영됩니다.

## 코드 스타일

- Prettier 설정: `.prettierrc`
