import { Archive, BookOpenText, Check, ChevronDown, Clock3, FileStack, FolderOpen, Home, MessageSquareText, Moon, Plus, Sun, X } from "lucide-react";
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
  { view: "overview", label: "项目概览", icon: Home },
  { view: "project-document", label: "学习计划", icon: BookOpenText },
  { view: "feedback", label: "反馈", icon: MessageSquareText },
  { view: "files", label: "资料与笔记", icon: FileStack },
  { view: "history", label: "历史", icon: Clock3 }
];

export function WorkspaceShell() {
  const { project, view, navigate, openProject, closeProject, recentProjects, theme, setTheme, projectAdjustment, requestLeaveAdjustment } = useAppStore();
  const [switcherOpen, setSwitcherOpen] = useState(false);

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

  async function archive() {
    setSwitcherOpen(false);
    if (!project || !window.confirm("归档不会删除任何文件。确定要归档这个学习项目吗？")) return;
    if (!desktopApi.isNative()) return window.alert("项目已归档，所有文件保持不变。");
    try {
      useAppStore.getState().openProject(await desktopApi.archiveProject(project.path));
    } catch (cause) {
      window.alert(humanizeError(cause));
    }
  }

  async function reveal() {
    if (!project) return;
    if (!desktopApi.isNative()) return window.alert(`项目目录：${project.path}`);
    try {
      await desktopApi.revealProject(project.path);
    } catch (cause) {
      window.alert(humanizeError(cause));
    }
  }

  const active = view === "feedback-editor"
    ? "feedback"
    : view === "diff"
      ? "history"
      : view === "project-adjustment" || view === "project-version-confirmation"
        ? "project-document"
        : view;

  return (
    <div className="workspace-shell">
      <header className="floating-nav-wrap">
        <div className="floating-nav">
          <div className="project-switcher-wrap">
            <button
              className="project-switcher"
              aria-haspopup="menu"
              aria-expanded={switcherOpen}
              onClick={() => setSwitcherOpen(value => !value)}
            >
              <span className="brand-dot" aria-hidden="true" />
              <span className="switcher-label">学习机 · {project?.name}</span>
              <ChevronDown size={14} />
            </button>
            {switcherOpen && (
              <div className="project-switcher-menu" role="menu" aria-label="切换学习项目">
                <div className="project-switcher-section">最近学习项目</div>
                {switcherProjects.map(item => {
                  const current = item.path === project?.path;
                  return (
                    <button
                      key={item.path}
                      role="menuitem"
                      className={current ? "switcher-item current" : "switcher-item"}
                      onClick={() => switchProjectWithGuard(item)}
                    >
                      <div className="switcher-item-copy">
                        <strong>{item.name}</strong>
                        <span>{item.path}</span>
                      </div>
                      {current && <Check size={14} />}
                    </button>
                  );
                })}
                <div className="project-switcher-divider" />
                <button role="menuitem" className="switcher-item" onClick={archive}>
                  <span className="switcher-action-row"><Archive size={14} />归档当前项目</span>
                </button>
                <button role="menuitem" className="switcher-item" onClick={closeProjectWithGuard}>
                  <span className="switcher-action-row"><X size={14} />关闭当前项目</span>
                </button>
                <button role="menuitem" className="switcher-item action" onClick={closeProjectWithGuard}>
                  新建或打开其他项目…
                </button>
              </div>
            )}
          </div>

          <nav className="nav-pills" aria-label="项目导航">
            {nav.map(item => (
              <button
                key={item.view}
                className={active === item.view ? "active" : ""}
                onClick={() => navigateWithGuard(item.view)}
              >
                <item.icon size={15} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="top-actions">
            <button aria-label="打开项目文件夹" title="打开项目文件夹" onClick={reveal}>
              <FolderOpen size={16} />
            </button>
            <button
              aria-label="切换主题"
              title="切换日/夜模式"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="feedback-action" onClick={() => navigateWithGuard("feedback-editor")}>
              <Plus size={15} />
              记录反馈
            </button>
          </div>
        </div>
      </header>
      <main className="content">{renderView(view)}</main>
    </div>
  );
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
