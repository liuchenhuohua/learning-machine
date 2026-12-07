# SITE.md — Learning Machine 2.0 (学习机)

## 1. Core Identity
- **Project Name:** 学习机 (Learning Machine 2.0)
- **Stitch Project ID:** `3787212265240495916`
- **Mission:** 一款本地优先的个人学习项目管理桌面应用，围绕“学习计划 — 学习反馈 — 对照调整 — 版本溯源”构建现实校准闭环。
- **Target Audience:** 自学者、备考者、研究型学习者（偏好本地掌控数据、安静专注、不被复杂功能打扰）。
- **Voice:** 温润、克制、诚实、清晰、全中文自然表达。

## 2. Visual Language
- **Vibe:** Warm Paper (温润纸感) · Calm Editorial (静谧编辑感) · Focused Study Workspace (专注学习工作台)

## 3. Architecture & File Structure
- **Design Source:** `.stitch/DESIGN.md` & `.stitch/SITE.md`
- **Generated Screens:** `.stitch/designs/<screen-slug>.html` & `<screen-slug>.png`
- **Target Codebase:** `src/styles.css`, `src/components/layout/WorkspaceShell.tsx`, `src/features/*`
- **Navigation Strategy:** 左侧固定深林绿导航栏（项目切换下拉 + 概览 / 学习计划 / 反馈 / 资料与笔记 / 历史 + 底部“记录反馈”主行动）+ 顶部轻量面包屑与主题切换栏。

## 4. Live Sitemap (Target Redesign Screens)
- [ ] `launcher` — 启动台（新建/打开项目 + 仅在有真实历史时展示最近项目）
- [ ] `overview` — 项目概览（新手首步高亮引导 + 最近反馈/变化/资料动态）
- [ ] `project-document` — 学习计划（阅读预览 / Markdown 编辑 / 一键插入结构模板）
- [ ] `feedback` — 反馈工作区（时间+标题精简列表 / 只读详情 / “根据此反馈调整计划”入口）
- [ ] `project-adjustment` — 左右对照调整页（左侧只读反馈证据 + 右侧可编辑学习计划 + 未保存离开确认）
- [ ] `history` — 版本历史对照页（版本列表 + 修改依据 + 统一/左右对照纯中文差异视图）

## 5. Roadmap Backlog
- **High Priority:**
  - 定义并上传新版 `DESIGN.md` 至 Stitch 设计系统
  - 生成并审阅核心 6 页桌面端视觉稿（重点打磨 `overview`、`feedback`、`project-adjustment`）
- **Medium Priority:**
  - 将定稿 Stitch 视觉规范与布局同步回 `src/styles.css` 与核心 React 组件
  - 保留全部现有 Zustand Store 与 Tauri 原生文件/Git 逻辑
- **Low Priority:**
  - 深色模式高对比度二次对齐与微动效打磨
