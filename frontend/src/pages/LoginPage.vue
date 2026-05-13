<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Modal from '../components/common/Modal.vue';
import { Motion} from '@oku-ui/motion';
import LoginForm from './LoginForm.vue';
import SignupForm from './SignupForm.vue';
import FindAccountForm from './FindAccountForm.vue';

const router = useRouter();
const auth = useAuthStore();

const form = reactive({
  id: '',
  pw: '',
  loading: false,
  error: '',
});

const modalOpen = ref(false);
const modalTitle = ref('로그인 완료');
const modalMessage = ref('로그인에 성공했습니다.');

type ViewType = 'login' | 'signup' | 'find';
const view = ref<ViewType>('login');

const setView = (newView: ViewType) => {
  view.value = newView;
};

const pageTransition = {
  initial: { x: 48, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -48, opacity: 0 },
  transition: { duration: 0.18, easing: 'ease-in-out' }
};

// const closeModal = () => {
//   modalOpen.value = false;
//   router.push(auth.homePath);
// };

// const onSubmit = async () => {
//   form.error = '';
//   form.loading = true;
//   try {
//     await auth.login(form.id, form.pw);
//     modalOpen.value = true;
//   } catch (err) {
//     form.error = err instanceof Error ? err.message : '로그인 실패';
//   } finally {
//     form.loading = false;
//   }
// };

</script>

<template>
  <div class="flex flex-col p-20 w-screen h-screen items-center justify-center">
    <div class="flex flex-row w-[1300px] h-[650px] rounded-[10px] shadow-[15px_15px_30px_rgba(0,0,0,0.3)] -translate-x-1 overflow-hidden">
      
      <div
        class="w-1/2 flex flex-col items-center justify-center p-[75px] text-white transform-gpu [backface-visibility:hidden] [will-change:transform]"
        :style="{
          backgroundImage: 'radial-gradient(ellipse farthest-corner at 0 140%, #5d9dff 0%, #2178ff 70%, #3585ff 70%)'
        }"
        >
        <img class="w-100 h-auto mt-20" src="../assets/images/login/logo_img.png" alt="logo" />
        <h1 class="w-full text-center opacity-90 mt-5 ty-title">
          안되는 것이 실패가 아니라 포기하는 것이 실패다
        </h1>
        <p class="ty-body pt-[50px] opacity-90 leading-[1.5]">
          성공은 실패의 꼬리를 물고 온다. 지금 포기한 것이 있는가? <br />
          그렇다면 다시 시작해 보자. <br />
          안되는 것이 실패가 아니라 포기하는 것이 실패다. <br />
          포기한 순간이 성공하기 5분 전이기 쉽다.
        </p>
        <p class="ty-body pt-4 mt-12 opacity-80">
          - 이대희, ‘1%의 가능성을 희망으로 바꾼 사람들’ 에서
        </p>
      </div>

      <div class="w-1/2 bg-white relative overflow-hidden transform-gpu [backface-visibility:hidden] [will-change:transform]">

          <Motion
            v-if="view === 'login'"
            key="login"
            as="div"
            class="absolute inset-0"
            v-bind="pageTransition"
          >
            <div class="h-full w-full flex items-center justify-center p-[75px]">
              <LoginForm @change-view="setView" />
            </div>
          </Motion>

          <Motion
            v-else-if="view === 'signup'"
            key="signup"
            as="div"
            class="absolute inset-0"
            v-bind="pageTransition"
          >
            <div class="h-full w-full flex items-center justify-center p-[75px]">
              <SignupForm @change-view="setView" />
            </div>
          </Motion>

          <Motion
            v-else-if="view === 'find'"
            key="find"
            as="div"
            class="absolute inset-0"
            v-bind="pageTransition"
          >
            <div class="h-full w-full flex items-center justify-center p-[75px]">
              <FindAccountForm @change-view="setView" />
            </div>
          </Motion>
      </div>
    </div>
        <!-- <Modal :open="modalOpen" :title="modalTitle" @close="closeModal">
      {{ modalMessage }}
      <template #footer>
        <button
          type="button"
          class="ty-body rounded bg-blue-600 px-4 py-2 text-white"
          @click="closeModal"
        >
          확인
        </button>
      </template>
    </Modal> -->
  </div>
</template>
