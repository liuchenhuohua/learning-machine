import { useAppStore } from "../../stores/appStore";

export function confirmLeaveUnsavedAdjustment(): boolean {
  const { projectAdjustment, clearProjectAdjustment } = useAppStore.getState();
  if (!projectAdjustment || projectAdjustment.draftProjectContent === projectAdjustment.originalProjectContent) {
    return true;
  }
  const confirmed = window.confirm(
    "当前项目书修改尚未保存，建议先点击“查看修改差异”并保存。确定要放弃修改并离开吗？"
  );
  if (confirmed) {
    clearProjectAdjustment();
  }
  return confirmed;
}
