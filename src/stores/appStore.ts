import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppView, LearningProject, ProjectAdjustmentDraft } from "../types/domain";

type ThemeMode = "light" | "dark" | "system";

type AppState = {
  view: AppView;
  project: LearningProject | null;
  theme: ThemeMode;
  selectedPath: string | null;
  projectAdjustment: ProjectAdjustmentDraft | null;
  pendingLeaveTarget: AppView | "close-project" | null;
  recentProjects: LearningProject[];
  navigate: (view: AppView) => void;
  openProject: (project: LearningProject) => void;
  closeProject: () => void;
  setTheme: (theme: ThemeMode) => void;
  selectPath: (path: string | null) => void;
  startProjectAdjustment: (draft: ProjectAdjustmentDraft) => void;
  updateProjectAdjustment: (patch: Partial<ProjectAdjustmentDraft>) => void;
  clearProjectAdjustment: () => void;
  requestLeaveAdjustment: (target: AppView | "close-project") => void;
  cancelLeaveAdjustment: () => void;
  confirmLeaveAdjustment: () => void;
  reset: () => void;
};

const initialState = {
  view: "launcher" as const,
  project: null,
  theme: "light" as const,
  selectedPath: null,
  projectAdjustment: null,
  pendingLeaveTarget: null as AppView | "close-project" | null,
  recentProjects: [] as LearningProject[]
};

export const useAppStore = create<AppState>()(persist((set) => ({
  ...initialState,
  navigate: (view) => set({ view, pendingLeaveTarget: null }),
  openProject: (project) => set((state) => ({ project, view: "overview", selectedPath: null, projectAdjustment: null, pendingLeaveTarget: null, recentProjects: [project, ...state.recentProjects.filter(item => item.path !== project.path)].slice(0, 8) })),
  closeProject: () => set({ project: null, view: "launcher", selectedPath: null, projectAdjustment: null, pendingLeaveTarget: null }),
  setTheme: (theme) => set({ theme }),
  selectPath: (selectedPath) => set({ selectedPath }),
  startProjectAdjustment: (projectAdjustment) => set({ projectAdjustment, view: "project-adjustment", pendingLeaveTarget: null }),
  updateProjectAdjustment: (patch) => set((state) => ({ projectAdjustment: state.projectAdjustment ? { ...state.projectAdjustment, ...patch } : null })),
  clearProjectAdjustment: () => set({ projectAdjustment: null, pendingLeaveTarget: null }),
  requestLeaveAdjustment: (pendingLeaveTarget) => set({ pendingLeaveTarget }),
  cancelLeaveAdjustment: () => set({ pendingLeaveTarget: null }),
  confirmLeaveAdjustment: () => set((state) => {
    if (state.pendingLeaveTarget === "close-project") {
      return { project: null, view: "launcher", selectedPath: null, projectAdjustment: null, pendingLeaveTarget: null };
    }
    return {
      projectAdjustment: null,
      pendingLeaveTarget: null,
      view: state.pendingLeaveTarget ?? "feedback"
    };
  }),
  reset: () => set(initialState)
}), {
  name: "learning-machine-preferences",
  version: 2,
  migrate: (persisted, version) => {
    const state = (persisted ?? {}) as { theme?: ThemeMode; recentProjects?: LearningProject[] };
    return {
      recentProjects: Array.isArray(state.recentProjects) ? state.recentProjects : [],
      theme: version < 2 || state.theme !== "dark" ? "light" : "dark"
    };
  },
  partialize: (state) => ({ theme: state.theme, recentProjects: state.recentProjects })
}));
