import { AppWindow, Archive, BookOpenText, Check, ChevronDown, Clock3, FileStack, FolderOpen, Home, MessageSquareText, Moon, Plus, Sun, X } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "../../stores/appStore";
import type { AppView, LearningProject } from "../../types/domain";
import { Overview } from "../../features/projects/Overview";
import { ProjectDocument } from "../../features/project-document/ProjectDocument";
import { FeedbackWorkspace } from "../../features/feedback/FeedbackWorkspace";
import { FilesWorkspace } from "../../features/files/FilesWorkspace";
import { HistoryWorkspace } from "../../features/history/HistoryWorkspace";
import { ProjectAdjustmentWorkspace } from "../../features/project-adjustment/ProjectAdjustmentWorkspace";
import { ProjectVersionConfirmation } from "../../features/project-adjustment/ProjectVersionConfirmation";
import { desktopApi, humanizeError } from "../../lib/desktop";

const nav: { view: AppView; label: string; icon: typeof Home }[] = [
  { view: "overview", label: "项目概览", icon: Home }, { view: "project-document", label: "学习计划", icon: BookOpenText }, { view: "feedback", label: "反馈", icon: MessageSquareText }, { view: "files", label: "资料与笔记", icon: FileStack }, { view: "history", label: "历史", icon: Clock3 }
];

export function WorkspaceShell() {
  const { project, view, navigate, openProject, closeProject, recentProjects, theme, setTheme, projectAdjustment, requestLeaveAdjustment } = useAppStore(); const [switcherOpen, setSwitcherOpen] = useState(false); const [windowError, setWindowError] = useState(""); const [openingWindow, setOpeningWindow] = useState(false);
  const hasUnsavedAdjustment = view === "project-adjustment" && Boolean(projectAdjustment && projectAdjustment.draftProjectContent !== projectAdjustment.originalProjectContent);
  function navigateWithGuard(target: AppView) {
    setSwitcherOpen(false);
    if (hasUnsavedAdjustment && target !== "project-version-confirmation") {
      requestLeaveAdjustment(target);
      return;
    }
    navigate(target);
  }
  function closeProjectWithGuard() {
    setSwitcherOpen(false);
    if (hasUnsavedAdjustment) {
      requestLeaveAdjustment("close-project");
      return;
    }
    closeProject();
  }
  function switchProjectWithGuard(targetProject: LearningProject) {
    setSwitcherOpen(false);
    if (project && targetProject.path === project.path) return;
    if (hasUnsavedAdjustment) {
      requestLeaveAdjustment({ type: "switch-project", project: targetProject });
      return;
    }
    openProject(targetProject);
  }
  const switcherProjects = recentProjects.length > 0 ? recentProjects : (project ? [project] : []);
  async function archive() { if (!project || !window.confirm("归档不会删除任何文件。确定要归档这个学习项目吗？")) return; if (!desktopApi.isNative()) return window.alert("项目已归档，所有文件保持不变。"); try { useAppStore.getState().openProject(await desktopApi.archiveProject(project.path)); } catch (cause) { window.alert(humanizeError(cause)); } }
  async function reveal() { if (!project) return; if (!desktopApi.isNative()) return window.alert(`项目目录：${project.path}`); try { await desktopApi.revealProject(project.path); } catch (cause) { window.alert(humanizeError(cause)); } }
  async function openProjectWindow() { if (openingWindow) return; if (!desktopApi.isNative()) return window.alert("桌面版支持在独立窗口中打开另一个项目。"); try { setWindowError(""); setOpeningWindow(true); await desktopApi.openProjectWindow(); } catch (cause) { setWindowError(humanizeError(cause)); } finally { setOpeningWindow(false); } }
  const active = view === "feedback-editor" ? "feedback" : view === "diff" ? "history" : view === "project-adjustment" || view === "project-version-confirmation" ? "project-document" : view;
  return <div className="workspace">
    <aside className="sidebar">
      <div className="project-switcher-wrap">
        <button className="project-switcher" aria-haspopup="menu" aria-expanded={switcherOpen} onClick={() => setSwitcherOpen(value => !value)}><div className="mini-monogram">研</div><div><strong>{project?.name}</strong><span>学习项目</span></div><ChevronDown size={15} /></button>
        {switcherOpen && (
          <div className="project-switcher-menu" role="menu" aria-label="切换学习项目">
            <div className="project-switcher-section">最近学习项目</div>
            {switcherProjects.map(item => {
              const current = item.path === project?.path;
              return (
                <button key={item.path} role="menuitem" className={current ? "switcher-item current" : "switcher-item"} onClick={() => switchProjectWithGuard(item)}>
                  <div className="switcher-item-copy">
                    <strong>{item.name}</strong>
                    <span>{item.path}</span>
                  </div>
                  {current && <Check size={14} />}
                </button>
              );
            })}
            <div className="project-switcher-divider" />
            <button role="menuitem" className="switcher-item action" onClick={closeProjectWithGuard}>新建或打开其他项目…</button>
          </div>
        )}
      </div>
      <nav aria-label="项目导航">{nav.map(item => <button key={item.view} className={active === item.view ? "active" : ""} onClick={() => navigateWithGuard(item.view)}><item.icon size={17} />{item.label}</button>)}</nav>
      <div className="sidebar-spacer" />
      <button className="feedback-action" onClick={() => navigateWithGuard("feedback-editor")}><Plus size={17} />记录反馈</button>
      <div className="sidebar-bottom">{windowError && <span className="sidebar-error">{windowError}</span>}<button onClick={openProjectWindow} disabled={openingWindow}><AppWindow size={16} />{openingWindow ? "正在打开…" : "在新窗口打开项目"}</button><button onClick={archive}><Archive size={16} />归档项目</button><button onClick={closeProjectWithGuard}><X size={16} />关闭项目</button></div>
    </aside>
    <section className="workarea">
      <header className="topbar"><div className="breadcrumbs"><span>学习机</span><b>/</b><strong>{project?.name}</strong></div><div className="top-actions"><button aria-label="打开项目文件夹" onClick={reveal}><FolderOpen size={17} /></button><button aria-label="切换主题" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button></div></header>
      <div className="content">{renderView(view)}</div>
    </section>
  </div>;
}

function renderView(view: AppView) {
  if (view === "project-document") return <ProjectDocument />;
  if (view === "project-adjustment") return <ProjectAdjustmentWorkspace />;
  if (view === "project-version-confirmation") return <ProjectVersionConfirmation />;
  if (view === "feedback" || view === "feedback-editor") return <FeedbackWorkspace editing={view === "feedback-editor"} />;
  if (view === "files" || view === "markdown-editor") return <FilesWorkspace />;
  if (view === "history" || view === "diff") return <HistoryWorkspace showDiff={view === "diff"} />;
  return <Overview />;
}
