// useQna.js
import { ref } from 'vue';
import { fetchQnaList } from '../api/qnaApi.js'; 

export function useQna(rolePath) {
    const data = ref({ list: [], total: 0, categories: [] });
    const loading = ref(false);

    const getList = async (page = 1, searchParams = {}) => {
        loading.value = true;
        try {
            const pageSize = 10;
            // 백엔드가 요구하는 페이징 파라미터 구성
            const params = {
                startNum: (page - 1) * pageSize,
                pageSize: pageSize,
                page: page,
                category: searchParams.category || '',
                keyword: searchParams.keyword || '',
                answerStatus: searchParams.answerStatus || '',
                loginID: searchParams.loginID || '',
                userType: searchParams.userType || ''
            };

            // fetchQnaList가 객체 하나를 받도록 api 구성을 확인해야 함
            // 현재 api 구성상 두 번째 인자로 통째로 넘김
            const result = await fetchQnaList(rolePath, params);
            
            data.value = {
                list: result.qnaList || [], // 백엔드 key 확인 (qnaList)
                total: result.totalCnt || 0,
                categories: result.categories || []
            };
        } catch (error) {
            console.error("데이터 로드 실패:", error);
            data.value = { list: [], total: 0, categories: [] };
        } finally {
            loading.value = false;
        }
    };

    return { data, loading, getList };
}