import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { desktopApi } from "../../lib/desktop";
import { useAppStore } from "../../stores/appStore";
import { FeedbackWorkspace } from "./FeedbackWorkspace";

const project = {
  path: "D:/projects/current",
  name: "当前项目",
  createdAt: "2026-08-29T08:00:00+08:00",
  status: "active" as const
};

describe("FeedbackWorkspace", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.getState().reset();
    useAppStore.getState().openProject(project);
    vi.spyOn(desktopApi, "isNative").mockReturnValue(true);
  });

  it("returns to the feedback list and selects the saved document", async () => {
    const user = userEvent.setup();
    vi.spyOn(desktopApi, "createFeedback").mockResolvedValue({
      path: "feedback/2026-08-29-01.md",
      content: "# 学习反馈",
      modifiedAt: "1756425600000"
    });
    vi.spyOn(desktopApi, "gitCommit").mockResolvedValue(undefined);
    useAppStore.getState().navigate("feedback-editor");
    render(<FeedbackWorkspace editing />);

    await user.click(screen.getByRole("button", { name: "插入复盘模板" }));
    await user.click(screen.getByRole("button", { name: "仅保存反馈" }));

    await waitFor(() => expect(useAppStore.getState().view).toBe("feedback"));
    expect(useAppStore.getState().selectedPath).toBe("feedback/2026-08-29-01.md");
  });

  it("blocks saving empty feedback and shows an error prompt", async () => {
    const user = userEvent.setup();
    const createFeedback = vi.spyOn(desktopApi, "createFeedback");
    render(<FeedbackWorkspace editing />);

    await user.click(screen.getByRole("button", { name: "仅保存反馈" }));

    expect(createFeedback).not.toHaveBeenCalled();
    expect(screen.getByText("请先填写反馈内容")).toBeInTheDocument();
  });

  it("starts with a blank editor and reveals optional writing prompts", async () => {
    const user = userEvent.setup();
    render(<FeedbackWorkspace editing />);

    const editor = within(screen.getByRole("region", { name: "Markdown 编辑器" })).getByRole("textbox");
    expect(editor).toHaveTextContent("");
    expect(screen.queryByText("实际发生了什么")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "查看写作提示" }));
    expect(screen.getByText("实际发生了什么")).toBeInTheDocument();
    expect(screen.getByText("哪些判断发生了变化")).toBeInTheDocument();
    expect(screen.getByText("哪些内容值得保持")).toBeInTheDocument();
    expect(screen.getByText("下一步想改变什么")).toBeInTheDocument();
  });

  it("inserts the built-in feedback review template without opening a file picker", async () => {
    const user = userEvent.setup();
    const pickSpy = vi.spyOn(desktopApi, "pickMarkdownTemplate");
    render(<FeedbackWorkspace editing />);

    await user.click(screen.getByRole("button", { name: "插入复盘模板" }));

    expect(pickSpy).not.toHaveBeenCalled();
    const editor = within(screen.getByRole("region", { name: "Markdown 编辑器" })).getByRole("textbox");
    expect(editor).toHaveTextContent("实际发生了什么");
    expect(screen.getByText("已插入学习复盘模板")).toBeInTheDocument();
  });

  it("prepends optional feedback title when saving", async () => {
    const user = userEvent.setup();
    const createFeedback = vi.spyOn(desktopApi, "createFeedback").mockResolvedValue({
      path: "feedback/2026-09-28-02.md",
      content: "# 第三周复盘",
      modifiedAt: "1759010000000"
    });
    vi.spyOn(desktopApi, "gitCommit").mockResolvedValue(undefined);
    render(<FeedbackWorkspace editing />);

    await user.type(screen.getByLabelText("反馈标题（可选）"), "第三周复盘");
    await user.click(screen.getByRole("button", { name: "插入复盘模板" }));
    await user.click(screen.getByRole("button", { name: "仅保存反馈" }));

    await waitFor(() => expect(createFeedback).toHaveBeenCalled());
    expect(createFeedback.mock.calls[0]?.[1]).toMatch(/^# 第三周复盘\n\n/);
  });

  it("saves feedback and opens a project adjustment draft", async () => {
    const user = userEvent.setup();
    vi.spyOn(desktopApi, "createFeedback").mockResolvedValue({
      path: "feedback/2026-09-28-01.md",
      content: "# 阶段复盘\n\n需要缩小范围。",
      modifiedAt: "1759010000000"
    });
    vi.spyOn(desktopApi, "gitCommit").mockRejectedValue(new Error("GIT_UNAVAILABLE"));
    vi.spyOn(desktopApi, "readDocument").mockResolvedValue({
      path: "project.md",
      content: "# 当前学习计划",
      modifiedAt: "1759000000000"
    });
    render(<FeedbackWorkspace editing />);

    await user.click(screen.getByRole("button", { name: "插入复盘模板" }));
    await user.click(screen.getByRole("button", { name: "保存并去调整计划 →" }));

    await waitFor(() => expect(useAppStore.getState().view).toBe("project-adjustment"));
    expect(useAppStore.getState().projectAdjustment).toMatchObject({
      feedbackPath: "feedback/2026-09-28-01.md",
      feedbackTitle: "学习反馈",
      originalProjectContent: "# 当前学习计划",
      draftProjectContent: "# 当前学习计划",
      projectModifiedAt: "1759000000000",
      saveState: "editing"
    });
  });

  it("opens saved feedback read-only and supports deleting it", async () => {
    const user = userEvent.setup();
    vi.spyOn(desktopApi, "listFeedback").mockResolvedValue([{
      path: "feedback/2026-08-28-01.md",
      createdAt: "1756339200000",
      title: "一次真实复盘",
      requestsAdjustment: false
    }]);
    vi.spyOn(desktopApi, "readDocument").mockResolvedValue({
      path: "feedback/2026-08-28-01.md",
      content: "# 一次真实复盘\n\n这是本项目的反馈内容。",
      modifiedAt: "1756339200000"
    });
    const remove = vi.spyOn(desktopApi, "deleteFeedback").mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<FeedbackWorkspace editing={false} />);

    expect((await screen.findAllByText("这是本项目的反馈内容。")).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("button", { name: "编辑" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "删除反馈" }));

    await waitFor(() => expect(remove).toHaveBeenCalledWith(project.path, "feedback/2026-08-28-01.md"));
    expect(screen.getByText("还没有反馈")).toBeInTheDocument();
  });

  it("opens project adjustment from any saved feedback detail", async () => {
    const user = userEvent.setup();
    vi.spyOn(desktopApi, "listFeedback").mockResolvedValue([{
      path: "feedback/2026-08-28-01.md",
      createdAt: "1756339200000",
      title: "常规复盘",
      requestsAdjustment: false
    }]);
    vi.spyOn(desktopApi, "readDocument").mockImplementation(async (_projectPath, docPath) => {
      if (docPath === "project.md") {
        return { path: "project.md", content: "# 当前项目书", modifiedAt: "1756339300000" };
      }
      return {
        path: "feedback/2026-08-28-01.md",
        content: "# 常规复盘\n\n这是已保存的反馈。",
        modifiedAt: "1756339200000"
      };
    });
    render(<FeedbackWorkspace editing={false} />);

    await user.click(await screen.findByRole("button", { name: "根据此反馈调整计划" }));

    await waitFor(() => expect(useAppStore.getState().view).toBe("project-adjustment"));
    expect(useAppStore.getState().projectAdjustment).toMatchObject({
      feedbackPath: "feedback/2026-08-28-01.md",
      feedbackTitle: "常规复盘",
      feedbackContent: "# 常规复盘\n\n这是已保存的反馈。",
      originalProjectContent: "# 当前项目书",
      draftProjectContent: "# 当前项目书"
    });
  });

  it("keeps deletion available for a saved feedback file with empty content and hides file paths", async () => {
    vi.spyOn(desktopApi, "listFeedback").mockResolvedValue([{
      path: "feedback/2026-09-28-01.md",
      createdAt: "1759010000000",
      title: undefined,
      requestsAdjustment: false
    }]);
    vi.spyOn(desktopApi, "readDocument").mockResolvedValue({ path: "feedback/2026-09-28-01.md", content: "", modifiedAt: "1759010000000" });

    render(<FeedbackWorkspace editing={false} />);

    expect(await screen.findByRole("button", { name: "删除反馈" })).toBeInTheDocument();
    expect(screen.getAllByText("学习反馈").length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/文件位置：/)).not.toBeInTheDocument();
    expect(screen.queryByText(/feedback\/2026-09-28-01\.md/)).not.toBeInTheDocument();
  });
});
