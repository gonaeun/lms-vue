import axios from 'axios';
import { API_BASE } from '../../../lib/api';

const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
});

// rolePath가 객체로 들어오는 실수를 방지하기 위한 헬퍼 함수
const getSafeRolePath = (rolePath) => {
    if (typeof rolePath !== 'string' || !rolePath) return 'admin';
    return rolePath;
};

// --- [공통 로직: 댓글 처리를 위한 Helper] ---
const postCommentAction = async (rolePath, action, data) => {
    const safePath = getSafeRolePath(rolePath);
    const params = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => params.append(key, value));
    const res = await api.post(`/${safePath}/qna/comment/${action}`, params,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    return res.data;
};

// 서버 이미지 접속용 기본 URL (properties의 virtualRootPath와 매칭)
// 만약 서버가 http://localhost:8080 이라면 http://localhost:8080/serverfile 이 됨
export const IMAGE_BASE_URL = API_BASE.replace('/api', '') + '/serverfile';

// --- [1. 개별 export 함수들 (호환성 유지용)] ---

export const fetchQnaList = (rolePath, params) => 
    api.get(`/${getSafeRolePath(rolePath)}/qna`, { params }).then(res => res.data || {});

export const fetchQnaDetail = (rolePath, postId) => 
    api.get(`/${getSafeRolePath(rolePath)}/qna/detail`, { params: { postId } }).then(res => res.data.detail);

export const fetchCategories = (rolePath) => 
    api.get(`/${getSafeRolePath(rolePath)}/qna`).then(res => res.data.categories || []);

export const fetchTeachers = (rolePath = 'admin') => 
    api.get(`/${getSafeRolePath(rolePath)}/qna/teachers`).then(res => res.data.list || []);

// export const deleteComment = (rolePath, commentId) => {
//     const realPath = commentId ? rolePath : 'admin';
//     const realId = commentId || rolePath;
//     return postCommentAction(realPath, 'delete', { commentId: realId });
// };
export const deleteComment = (rolePath, commentId) => {
  return postCommentAction(rolePath, 'delete', { commentId });
};

export const saveComment = (rolePath, postId, content) => postCommentAction(rolePath, 'save', { postId, content });
export const updateComment = (rolePath, commentId, content) => postCommentAction(rolePath, 'update', { commentId, content });

// --- [2. qnaApi 객체 통합 (컴포넌트에서 주로 사용)] ---

export const qnaApi = {

    // 게시글 저장 및 수정
    fetchList: (rolePath, params) => fetchQnaList(rolePath, params),
    fetchCategories: (rolePath) => fetchCategories(rolePath),
    fetchTeachers: (rolePath) => fetchTeachers(rolePath),
    fetchDetail: (rolePath, postId) => fetchQnaDetail(rolePath, postId),

    // 게시글 저장 및 수정 통합
    savePost: (rolePath, formData, isEdit) => {
        const safePath = getSafeRolePath(rolePath);
        // 수정이면 /update, 신규면 /save
        const action = isEdit ? 'update' : 'save';
        
        return api.post(`/${safePath}/qna/${action}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' } // 파일 업로드용
        }).then(res => {
            if (res.data.result === 'SUCCESS' || res.data.result > 0) {
                return res.data;
            } else {
                throw new Error(res.data.message || '저장 실패');
            }
        });
    },

    // 게시글 삭제
    deletePost: (rolePath, postId) => 
        api.post(`/${getSafeRolePath(rolePath)}/qna/delete`, null, { params: { postId } }),

    // 파일 다운로드
    downloadFile: (rolePath, postId) => 
        api.get(`/${getSafeRolePath(rolePath)}/qna/download`, { params: { postId }, responseType: 'blob' }).then(res => res.data),

    // 댓글 관리 객체
    comments: {
        list: (rolePath, postId) => 
            api.get(`/${getSafeRolePath(rolePath)}/qna/comment/list`, { params: { postId } }).then(res => res.data),
        save: (rolePath, postId, content) => postCommentAction(rolePath, 'save', { postId, content }),
        delete: (rolePath, commentId) => postCommentAction(rolePath, 'delete', { commentId }),
        update: (rolePath, commentId, content) => postCommentAction(rolePath, 'update', { commentId, content })
    }
};