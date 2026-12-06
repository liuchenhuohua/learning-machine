import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { desktopApi } from "../../lib/desktop";
import { useAppStore } from "../../stores/appStore";
import { ProjectDocument } from "./ProjectDocument";

describe("ProjectDocument templates", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.getState().reset();
    useAppStore.getState().openProject({ path: "D:/projects/current", name: "当前项目", createdAt: "2026-09-28", status: "active" });
    vi.spyOn(desktopApi, "isNative").mockReturnValue(true);
    vi.spyOn(desktopApi, "readDocument").mockResolvedValue({ path: "project.md", content: "# 当前项目\n\n已有内容", modifiedAt: "1759010000000" });
  });

  it("inserts the built-in plan structure template and switches back to preview after saving", async () => {
    const user = userEvent.setup();
    const pickSpy = vi.spyOn(desktopApi, "pickMarkdownTemplate");
    vi.spyOn(desktopApi, "writeDocument").mockResolvedValue({
      path: "project.md",
      content: "# 当前项目\n\n已有内容\n\n## 学习目标",
      modifiedAt: "1759010002000"
    });
    vi.spyOn(desktopApi, "gitCommit").mockResolvedValue(undefined);
    render(<ProjectDocument />);

    await screen.findByText("已有内容");
    await user.click(screen.getByRole("button", { name: "编辑学习计划" }));
    await user.click(screen.getByRole("button", { name: "插入结构模板" }));

    expect(pickSpy).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toHaveTextContent("已有内容");
    expect(screen.getByRole("textbox")).toHaveTextContent("学习目标");
    expect(screen.getByText("已插入学习计划结构模板")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(await screen.findByRole("button", { name: "编辑学习计划" })).toBeInTheDocument();
  });
});
