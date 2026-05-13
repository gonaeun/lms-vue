<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="emitClose">
    <div class="modal-box" @click.stop>
      <div class="header-wrapper">
        <div>
          <h3 class="title">
            🚩 {{ mappedUserType === 'A' ? '전체 미답변 질문' : '나에게 요청된 미답변 질문' }}
          </h3>
          <p class="sub-title">
            빠른 답변은 학생들에게 큰 도움이 됩니다. (최근 {{ rawList.length }}건)
          </p>
        </div>
        <button @click="emitClose" class="x-btn">&times;</button>
      </div>

      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th style="width: 55%">제목</th>
              <th style="width: 20%; text-align: center">작성자</th>
              <th style="width: 25%; text-align: center">날짜</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="rawList.length > 0">
              <tr
                v-for="item in rawList"
                :key="item.postId"
                @click="goDetail(item.postId)"
                class="tr-hover"
              >
                <td class="td-title">
                  <span v-if="isImportant(item)" class="important-tag">[지정]</span>
                  {{ item.title }}
                </td>
                <td class="td-center">{{ item.writerName }}</td>
                <td class="td-date">{{ formatDate(item.createdAt) }}</td>
              </tr>
            </template>
            <tr v-else>
              <td colspan="3" class="empty-td">
                보여줄 미답변 질문이 없습니다. 🎉
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <button @click="emitClose" class="confirm-btn">확인하였습니다</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { qnaApi } from '../../components/qna/api/qnaApi.js'

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  rolePath: { type: String, default: '' } // 부모로부터 받은 역할 경로 ('admin' 또는 'inst')
})

const emit = defineEmits(['close'])
const router = useRouter()
const rawList = ref([]) // 1. 에러 해결: 목록 데이터를 담을 반응형 변수 선언
const emitClose = () => emit('close')

// 1. 세션에서 유저 정보 가져오기 (팀원 방식 참고)
const userInfo = computed(() => {
  const authData = sessionStorage.getItem('authUser');
  if (!authData) return { loginId: '', userType: '' };
  
  try {
    const user = JSON.parse(authData);
    return {
      loginId: user.loginId || '', 
      userType: user.userType || ''
    };
  } catch (e) {
    console.error("QnA 모달 세션 파싱 에러:", e);
    return { loginId: '', userType: '' };
  }
});

// 2. API 전송용 ID (백엔드 대문자 loginID 대응)
const loginIdForApi = computed(() => (userInfo.value.loginId || '').trim());

// 3. [추가] 관리자/강사 판별 로직 (이게 빠져서 에러가 났던 것입니다)
const mappedUserType = computed(() => {
  const t = (userInfo.value.userType || '').toUpperCase();
  if (t === 'A') return 'A'; // 관리자
  if (t === 'I') return 'I'; // 강사
  return 'S'; // 학생 등 기타
});

// 4. API 경로 결정
const activeRolePath = computed(() => {
  if (props.rolePath) return props.rolePath;
  const path = window.location.pathname;
  return path.includes('admin') ? 'admin' : 'inst';
})

// 5. 데이터 로드
const loadData = async () => {
  if (!loginIdForApi.value) {
    console.warn("로그인 정보가 없습니다.");
    return;
  }

  try {
      // const isAdmin = mappedUserType.value === 'A';

      const params = {
        page: 1,
        answerStatus: 'N',
        category: '',
        keyword: '',
        // startNum/pageSize는 컨트롤러에서 계산하므로 사실 필요없음(보내도 무방)
        // startNum: 0,
        // pageSize: 10,
      };

      // ✅ 강사(I)만 "나에게 요청된 + 전체" 필터가 필요하니 그때만 보냄
      // if (!isAdmin) {
      //   params.loginID = loginIdForApi.value;
      //   params.userType = mappedUserType.value; // 'I'
      // }

      //   if (!isAdmin) {
      //   const loginID = (userInfo.value.loginId || '').trim();   // ✅ 세션의 키는 loginId
      //   const userType = (userInfo.value.userType || '').trim().toUpperCase();

      //   if (loginID) params.loginID = loginID;
      //   if (userType) params.userType = userType;
      // }

      console.log("QnA 모달 요청 파라미터:", params);

      const result = await qnaApi.fetchList(activeRolePath.value, params);
      rawList.value = result?.qnaList || [];
    } catch (e) {
      console.error('QnA 목록 로드 중 오류 발생:', e);
      rawList.value = [];
    }
};

// 6. 중요 표시 로직 (변수명 오타 수정: loginID -> loginIdForApi)
const isImportant = (item) => {
  const target = (item?.requestTarget || '').trim()
  return target === loginIdForApi.value || (mappedUserType.value === 'A' && target === 'admin')
}

const formatDate = (date) => date ? new Date(date).toLocaleDateString() : '-'

const goDetail = (postId) => {
  router.push(`/${activeRolePath.value}/qna/${postId}`)
  emitClose()
}

watch(() => props.isOpen, (open) => {
  if (open) loadData()
}, { immediate: true })
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1100;
  backdrop-filter: blur(2px);
}

.modal-box {
  background: #fff;
  width: 650px;
  border-radius: 16px;
  padding: 35px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  position: relative;
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 25px;
  align-items: center;
}

.title {
  margin: 0;
  font-size: 1.4rem;
  color: #1a202c;
  letter-spacing: -0.5px;
  font-weight: 700;
}

.sub-title {
  margin: 5px 0 0 0;
  font-size: 13px;
  color: #a0aec0;
}

.x-btn {
  background: #f7fafc;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
  color: #4a5568;
}

.table-container {
  max-height: 380px;
  overflow-y: auto;
  border: 1px solid #edf2f7;
  border-radius: 8px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.table th {
  padding: 12px 10px;
  background-color: #f8f9fa;
  color: #666;
  font-size: 13px;
  font-weight: 600;
  border-bottom: 2px solid #edf2f7;
}

.tr-hover {
  cursor: pointer;
  transition: background 0.2s;
}

.tr-hover:hover {
  background-color: #f7fafc;
}

.td-title {
  padding: 14px 10px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #f1f3f5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}

.important-tag {
  color: #e74c3c;
  margin-right: 5px;
  font-weight: bold;
}

.td-center {
  padding: 14px 10px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #f1f3f5;
  text-align: center;
}

.td-date {
  padding: 14px 10px;
  font-size: 12px;
  color: #a0aec0;
  border-bottom: 1px solid #f1f3f5;
  text-align: center;
}

.empty-td {
  padding: 40px;
  text-align: center;
  color: #a0aec0;
  font-size: 14px;
}

.confirm-btn {
  width: 100%;
  margin-top: 25px;
  padding: 14px;
  background-color: #4a5568;
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 15px;
}
</style>
