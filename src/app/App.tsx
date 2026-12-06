import { useEffect } from "react";
import { Launcher } from "../features/projects/Launcher";
import { CreateProject } from "../features/projects/CreateProject";
import { WorkspaceShell } from "../components/layout/WorkspaceShell";
import { desktopApi } from "../lib/desktop";
import { useAppStore } from "../stores/appStore";

export function App() {
  const { project, view, theme, recentProjects, hasAutoOpened, openProject, markAutoOpened } = useAppStore();

  useEffect(() => {
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  useEffect(() => {
    if (hasAutoOpened || project || view !== "launcher" || recentProjects.length === 0) return;
    markAutoOpened();
    const latest = recentProjects[0];
    if (!desktopApi.isNative() || latest.path === "demo") {
      openProject(latest);
      return;
    }
    desktopApi.openProject(latest.path).then(openProject).catch(() => undefined);
  }, [hasAutoOpened, project, view, recentProjects, openProject, markAutoOpened]);

  if (!project && view === "create-project") return <CreateProject />;
  if (!project) return <Launcher />;
  return <WorkspaceShell />;
}
