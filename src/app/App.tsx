import { useEffect } from "react";
import { Launcher } from "../features/projects/Launcher";
import { CreateProject } from "../features/projects/CreateProject";
import { WorkspaceShell } from "../components/layout/WorkspaceShell";
import { desktopApi } from "../lib/desktop";
import { useAppStore } from "../stores/appStore";

export function App() {
  const { project, view, theme, openProject, removeRecentProject, markAutoOpened } = useAppStore();

  useEffect(() => {
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  useEffect(() => {
    const state = useAppStore.getState();
    if (state.hasAutoOpened || project || view !== "launcher" || state.recentProjects.length === 0) return;
    markAutoOpened();
    const candidates = state.recentProjects;

    if (!desktopApi.isNative()) {
      openProject(candidates[0]);
      return;
    }

    let cancelled = false;
    (async () => {
      for (const candidate of candidates) {
        if (cancelled) return;
        try {
          const validProject = await desktopApi.openProject(candidate.path);
          if (!cancelled) openProject(validProject);
          return;
        } catch {
          removeRecentProject(candidate.path);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [project, view, openProject, removeRecentProject, markAutoOpened]);

  if (!project && view === "create-project") return <CreateProject />;
  if (!project) return <Launcher />;
  return <WorkspaceShell />;
}
