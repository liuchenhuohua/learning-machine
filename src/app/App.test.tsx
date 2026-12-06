import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { useAppStore } from "../stores/appStore";
import { desktopApi } from "../lib/desktop";

describe("Learning Machine workspace", () => {
  beforeEach(() => useAppStore.getState().reset());

  it("starts with project choices instead of an empty dashboard", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "选择一个学习项目" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /创建学习项目/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /打开已有项目/ })).toBeInTheDocument();
  });

  it("keeps feedback one click away throughout the project workspace", async () => {
    const user = userEvent.setup();
    useAppStore.getState().openProject({ path: "demo", name: "2027 考研", createdAt: "2026-08-29T08:00:00+08:00", status: "active" });
    render(<App />);
    const sidebar = screen.getByRole("navigation", { name: "项目导航" }).parentElement!;
    await user.click(within(sidebar).getByRole("button", { name: "记录反馈" }));
    expect(screen.getByRole("heading", { name: "记录学习反馈" })).toBeInTheDocument();
  });

  it("navigates to the project document from the desktop sidebar", async () => {
    const user = userEvent.setup();
    useAppStore.getState().openProject({ path: "demo", name: "2027 考研", createdAt: "2026-08-29T08:00:00+08:00", status: "active" });
    render(<App />);
    await user.click(screen.getByRole("button", { name: "学习计划" }));
    expect(screen.getByRole("heading", { name: "学习计划" })).toBeInTheDocument();
  });

  it("does not render the removed open-in-new-window button in the sidebar", () => {
    useAppStore.getState().openProject({ path: "current", name: "当前项目", createdAt: "2026-08-30", status: "active" });
    render(<App />);

    expect(screen.queryByRole("button", { name: "在新窗口打开项目" })).not.toBeInTheDocument();
  });

  it("defaults to light theme, toggles to dark, and hides unimplemented topbar placeholders", async () => {
    const user = userEvent.setup();
    useAppStore.getState().openProject({ path: "demo", name: "2027 考研", createdAt: "2026-08-29T08:00:00+08:00", status: "active" });
    render(<App />);

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(screen.queryByRole("button", { name: "搜索" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "设置" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "切换主题" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("prompts with an in-app dialog before navigating away from project adjustment with unsaved changes", async () => {
    const user = userEvent.setup();
    useAppStore.getState().openProject({ path: "demo", name: "2027 考研", createdAt: "2026-08-29T08:00:00+08:00", status: "active" });
    useAppStore.getState().startProjectAdjustment({
      feedbackPath: "feedback/2026-09-28-01.md",
      feedbackTitle: "阶段复盘",
      feedbackCreatedAt: "2026-09-28T10:00:00+08:00",
      feedbackContent: "需要调整",
      originalProjectContent: "原内容",
      draftProjectContent: "已修改内容",
      projectModifiedAt: "1759000000000",
      versionNote: "调整",
      saveState: "editing"
    });
    render(<App />);

    await user.click(screen.getByRole("button", { name: "项目概览" }));
    expect(screen.getByRole("dialog", { name: "当前修改尚未保存" })).toBeInTheDocument();
    expect(useAppStore.getState().view).toBe("project-adjustment");

    await user.click(screen.getByRole("button", { name: "放弃修改并离开" }));
    expect(useAppStore.getState().view).toBe("overview");
  });

  it("switches recent projects directly in the current window via sidebar switcher", async () => {
    const user = userEvent.setup();
    const first = { path: "D:/learning/a", name: "项目 A", createdAt: "2026-08-29", status: "active" as const };
    const second = { path: "D:/learning/b", name: "项目 B", createdAt: "2026-08-30", status: "active" as const };
    useAppStore.getState().openProject(first);
    useAppStore.getState().openProject(second);
    render(<App />);

    await user.click(screen.getByRole("button", { name: /项目 B/ }));
    await user.click(screen.getByRole("menuitem", { name: /项目 A/ }));

    expect(useAppStore.getState().project?.path).toBe(first.path);

    await user.click(screen.getByRole("button", { name: /项目 A/ }));
    await user.click(screen.getByRole("menuitem", { name: "新建或打开其他项目…" }));
    expect(useAppStore.getState().project).toBeNull();
    expect(useAppStore.getState().view).toBe("launcher");
  });

  it("hides recent projects on first launch in native mode and auto-opens the latest project on relaunch", async () => {
    vi.spyOn(desktopApi, "isNative").mockReturnValue(true);
    const firstRender = render(<App />);
    expect(screen.queryByRole("heading", { name: "最近项目" })).not.toBeInTheDocument();
    firstRender.unmount();

    const latest = { path: "D:/learning/latest", name: "最近项目A", createdAt: "2026-09-01", status: "active" as const };
    vi.spyOn(desktopApi, "openProject").mockResolvedValue(latest);
    vi.spyOn(desktopApi, "listFeedback").mockResolvedValue([]);
    vi.spyOn(desktopApi, "listFiles").mockResolvedValue([]);
    vi.spyOn(desktopApi, "gitHistory").mockResolvedValue([]);
    vi.spyOn(desktopApi, "readDocument").mockResolvedValue({ path: "project.md", content: "# 最近项目A", modifiedAt: "1" });
    useAppStore.setState({ project: null, view: "launcher", hasAutoOpened: false, recentProjects: [latest] });

    render(<App />);
    expect(await screen.findByRole("heading", { name: "最近项目A" })).toBeInTheDocument();
  });

  it("prunes missing recent projects during launch auto-open", async () => {
    vi.spyOn(desktopApi, "isNative").mockReturnValue(true);
    const missing = { path: "D:/learning/missing", name: "已删除项目", createdAt: "2026-09-01", status: "active" as const };
    vi.spyOn(desktopApi, "openProject").mockRejectedValue(new Error("PROJECT_NOT_FOUND"));
    useAppStore.setState({ project: null, view: "launcher", hasAutoOpened: false, recentProjects: [missing] });

    render(<App />);

    await screen.findByRole("heading", { name: "选择一个学习项目" });
    expect(useAppStore.getState().recentProjects).toEqual([]);
    expect(screen.queryByText("已删除项目")).not.toBeInTheDocument();
  });
});
