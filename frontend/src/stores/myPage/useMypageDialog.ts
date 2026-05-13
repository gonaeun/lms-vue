import { reactive } from "vue";

export type DialogMode = "alert" | "confirm";

export type AlertPayload = {
  title: string;
  content: string;
  afterClose?: () => void;
  confirmText?: string; // 필요하면 버튼 텍스트도 커스텀
};

export type ConfirmPayload = {
  title: string;
  content: string;
  onConfirm: () => void | Promise<void>;
  afterClose?: () => void;
  confirmText?: string;
};

export type DialogState = {
  open: boolean;
  mode: DialogMode;
  title: string;
  content: string;
  confirmText: string;
  afterClose: (() => void) | null;
  onConfirm: (() => void | Promise<void>) | null;
};

export function useMypageDialog() {
  const dialog = reactive<DialogState>({
    open: false,
    mode: "alert",
    title: "",
    content: "",
    confirmText: "확인",
    afterClose: null,
    onConfirm: null,
  });

  const openAlert = (payload: AlertPayload) => {
    dialog.mode = "alert";
    dialog.title = payload.title;
    dialog.content = payload.content;
    dialog.confirmText = payload.confirmText ?? "확인";
    dialog.afterClose = payload.afterClose ?? null;
    dialog.onConfirm = null;
    dialog.open = true;
  };

  const openConfirm = (payload: ConfirmPayload) => {
    dialog.mode = "confirm";
    dialog.title = payload.title;
    dialog.content = payload.content;
    dialog.confirmText = payload.confirmText ?? "확인";
    dialog.onConfirm = payload.onConfirm;
    dialog.afterClose = payload.afterClose ?? null;
    dialog.open = true;
  };

  const closeDialog = () => {
    dialog.open = false;

    const after = dialog.afterClose;
    dialog.afterClose = null;
    dialog.onConfirm = null;

    // alert/confirm 공통: 닫힌 뒤 후속 처리
    if (after) after();
  };

  const confirmDialog = async () => {
    // 핵심: confirm은 "onConfirm을 실행"하고,
    // 그 onConfirm 안에서 notify를 다시 열 수도 있으므로
    // 여기서 closeDialog()를 섣불리 호출하면 안 됨.
    const fn = dialog.onConfirm;

    // confirm 창은 일단 닫는다(=확인 누르면 confirm 자체는 사라짐)
    dialog.open = false;

    // afterClose는 confirm용에서만 의미가 있을 수 있지만
    // onConfirm 내부에서 notify를 열 수 있으니 지금은 보존하지 않고 비움
    const after = dialog.afterClose;
    dialog.afterClose = null;
    dialog.onConfirm = null;

    if (fn) {
      await fn();
    }

    // onConfirm이 notify를 열었다면 dialog.open이 다시 true가 됐을 것.
    // notify가 열린 경우에는 afterClose를 지금 실행하면 UX가 꼬임.
    if (after && !dialog.open) {
      after();
    }
  };

  // 상위가 하위 컴포넌트 이벤트를 받을 때 쓰는 핸들러
  const onNotify = (payload: AlertPayload) => openAlert(payload);
  const onConfirm = (payload: ConfirmPayload) => openConfirm(payload);

  return {
    dialog,
    openAlert,
    openConfirm,
    closeDialog,
    confirmDialog,
    onNotify,
    onConfirm,
  };
}
