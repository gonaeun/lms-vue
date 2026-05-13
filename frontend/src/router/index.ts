import { createRouter, createWebHistory } from 'vue-router';

import LoginPage from '../pages/LoginPage.vue';
import InstRegisterLogin from '../pages/inst/InstRegisterLogin.vue';
import InstRegisterInstructor from '../pages/inst/InstRegisterInstructor.vue';
import AdminDashboard from '../pages/admin/AdminDashboard.vue';
import AdminNotices from '../pages/admin/AdminNotices.vue';
import AdminClassrooms from '../pages/admin/AdminClassrooms.vue';
import AdminCourseManagement from '../pages/admin/AdminCourseManagement.vue';
import AdminStulist from '../pages/admin/AdminStulist.vue';
import AdminInstlist from '../pages/admin/AdminInstlist.vue';
import AdminSurveyPage from '../pages/admin/AdminSurveyPage.vue';
import AdminSurveyResultPage from '../pages/admin/AdminSurveyResultPage.vue';
import InstAttendance from '../pages/inst/InstAttendance.vue'; // InstAttendance는 한 번만 임포트합니다.
//수강목록
import InstCourseListView from '../pages/inst/InstCourseListView.vue';
import StuCourses from '../pages/stu/StuCourses.vue';
import PlaceholderPage from '../pages/PlaceholderPage.vue';
import pinia from '../pinia';
import { useAuthStore } from '../stores/auth';
import { collectMenuUrls } from '../lib/menu';
import StuMypage from '../pages/stu/StuMypage.vue';
import StuMyCourses from '../pages/stu/StuMyCourses.vue'; // StuMyCourses 임포트 추가
import InstMypage from '../pages/inst/InstMypage.vue';
// 승태
// 과제
import InstAssignments from '../pages/inst/InstAssignments.vue';
import InstSubmissions from '../pages/inst/InstSubmissions.vue';
import StuAssignments from '../pages/stu/StuAssignments.vue';
//시험
import InstExams from '../pages/inst/InstExams.vue';
import InstMaterials from '../pages/inst/InstMaterials.vue';
import StuAssignmentsResult from '../pages/stu/StuAssignments-Result.vue';
import StuExams from '../pages/stu/StuExams.vue';
//학습자료

import AdminQnaDetail from '../pages/admin/AdminQnaDetail.vue';
import AdminQnaForm from '../pages/admin/AdminQnaForm.vue';
import AdminQnaList from '../pages/admin/AdminQnaList.vue';
import AdminExamSchedule from '../pages/admin/AdminExamSchedule.vue';
import AdminExamQuestionTable from '../pages/admin/AdminExamQuestionTable.vue';
import InstCoursePlan from '../pages/inst/InstCoursePlan.vue';
import InstQnaList from '../pages/inst/InstQnaList.vue';
import InstQnaDetail from '../pages/inst/InstQnaDetail.vue';
import InstQnaForm from '../pages/inst/InstQnaForm.vue';
import StuQnaList from '../pages/stu/StuQnaList.vue';
import StuQnaDetail from '../pages/stu/StuQnaDetail.vue';
import StuQnaForm from '../pages/stu/StuQnaForm.vue';
import { components } from '@oku-ui/motion';
import StuMaterials from '../pages/stu/StuMaterials.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: LoginPage, meta: { layout: 'auth' } },
  { path: '/inst/registerInstructorLogin', component: InstRegisterLogin, meta: { layout: 'auth' } },
  { path: '/inst/registerInstructor', component: InstRegisterInstructor, meta: { layout: 'auth' } },
  { path: '/admin/dashboard', component: AdminDashboard, meta: { requiresAuth: true } },
  { path: '/admin/notices', component: AdminNotices, meta: { requiresAuth: true } },
  { path: '/admin/stu', component: AdminStulist, meta: { requiresAuth: true } },
  { path: '/admin/inst', component: AdminInstlist, meta: { requiresAuth: true } },
  { path: '/admin/exam/schedule', component: AdminExamSchedule, meta: { requiresAuth: true } },
  { path: '/admin/test-exam', component: AdminExamQuestionTable, meta: { requiresAuth: true } },
  { path: '/admin/courseManagement', component: AdminCourseManagement, meta: { requiresAuth: true } },
  { path: '/admin/classrooms', component: AdminClassrooms, meta: { requiresAuth: true } },
  // { path: '/admin/qna', component: PlaceholderPage, meta: { requiresAuth: true } },
  { path: '/admin/qna', component: AdminQnaList, meta: { requiresAuth: true } },
  { path: '/admin/qna/:postId', component: AdminQnaDetail, meta: { requiresAuth: true } },
  { path: '/admin/qna/write', component: AdminQnaForm, meta: { requiresAuth: true } },
  { path: '/admin/qna/edit/:postId', component: AdminQnaForm, meta: { requiresAuth: true } },
  { path: '/inst/course-list', component: InstCourseListView, meta: { requiresAuth: true } },
  { path: '/inst/my-page', component: InstMypage, meta: { requiresAuth: true } },
  { path: '/inst/attendance', component: InstAttendance, meta: { requiresAuth: true } },
  { path: '/inst/course-plan', component: InstCoursePlan, meta: { requiresAuth: true } },
  // { path: '/inst/qna', component: PlaceholderPage, meta: { requiresAuth: true } },
  { path: '/inst/qna', component: InstQnaList, meta: { requiresAuth: true } },
  { path: '/inst/qna/:postId', component: InstQnaDetail, meta: { requiresAuth: true } },
  { path: '/inst/qna/write', component: InstQnaForm, meta: { requiresAuth: true } },
  { path: '/inst/qna/edit/:postId', component: InstQnaForm, meta: { requiresAuth: true } },
  { path: '/inst/notices', component: AdminNotices, meta: { requiresAuth: true } },
  { path: '/survey/survey', component: AdminSurveyPage, meta: { requiresAuth: true } },
  { path: '/survey/survey/result/:surveyId', component: AdminSurveyResultPage, meta: { requiresAuth: true } },
  { path: '/stu/courses', component: StuCourses, meta: { requiresAuth: true } },
  { path: '/stu/my-courses', component: StuMyCourses, meta: { requiresAuth: true } },
  // { path: '/stu/qna', component: PlaceholderPage, meta: { requiresAuth: true } },
  { path: '/stu/qna', component: StuQnaList, meta: { requiresAuth: true } },
  { path: '/stu/qna/:postId', component: StuQnaDetail, meta: { requiresAuth: true } },
  { path: '/stu/qna/write', component: StuQnaForm, meta: { requiresAuth: true } },
  { path: '/stu/qna/edit/:postId', component: StuQnaForm, meta: { requiresAuth: true } },
  { path: '/stu/notices', component: AdminNotices, meta: { requiresAuth: true } },
  { path: '/stu/my-page', component: StuMypage, meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', component: PlaceholderPage, meta: { requiresAuth: true } },

  // 승태
  // 과제
  { path: '/inst/assignments', component: InstAssignments, meta: { requiresAuth: true } },
  { path: '/inst/submissions', component: InstSubmissions, meta: { requiresAuth: true } },
  { path: '/stu/assignments', component: StuAssignments, meta: { requiresAuth: true } },
  {
    path: '/stu/assignments-result',
    component: StuAssignmentsResult,
    meta: { requiresAuth: true },
  },
  // 시험
  { path: '/inst/exams', component: InstExams, meta: { requiresAuth: true } },
  { path: '/stu/exams', component: StuExams, meta: { requiresAuth: true } },
  // 학습자료 
    { path: '/inst/materials', component: InstMaterials , meta: { requiresAuth: true } },
    { path: '/stu/materials', component: StuMaterials, meta: { requiresAuth: true}},
  ];
  
const router = createRouter({
  history: createWebHistory(),
  routes,
});

const auth = useAuthStore(pinia);
const getAllowedPaths = () => collectMenuUrls(auth.menuList).filter(Boolean);

auth.restore();

router.beforeEach((to) => {
  auth.restore();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return '/login';
  }

  if (to.meta.requiresAuth && auth.isLoggedIn) {
    const allowedPaths = getAllowedPaths();
    if (allowedPaths.length) {
      const isAllowed = allowedPaths.some(
        (path) => to.path === path || to.path.startsWith(`${path}/`),
      );
      if (!isAllowed) {
        return { path: auth.homePath, query: { denied: '1' } };
      }
    } else {
      const rolePrefix: Record<'A' | 'I' | 'S', string> = {
        A: '/admin',
        I: '/inst',
        S: '/stu',
      };
      const userType = auth.user?.userType as 'A' | 'I' | 'S' | undefined;
      const expectedPrefix = userType ? rolePrefix[userType] : undefined;
      if (expectedPrefix && !to.path.startsWith(expectedPrefix)) {
        return { path: auth.homePath, query: { denied: '1' } };
      }
    }
  }

  if (to.path === '/login' && auth.isLoggedIn) {
    return auth.homePath;
  }

  return true;
});

export default router;
