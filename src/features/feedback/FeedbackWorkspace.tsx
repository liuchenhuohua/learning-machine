import { ArrowLeft, ArrowRight, Calendar, FileText, Lightbulb, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MarkdownEditor } from "../../components/editor/MarkdownEditor";
import { appendFeedbackTemplate } from "../../templates/feedbackTemplate";
import { useAppStore } from "../../stores/appStore";
import { desktopApi, humanizeError } from "../../lib/desktop";
import type { FeedbackDocument } from "../../types/domain";

type FeedbackSummary = { title: string; excerpt: string };

const samples = [
  { date: "今天 · 21:32", title: "数学进度与错题复盘", excerpt: "实际进度比计划慢，需要降低每日新内容并增加错题复习。", adjust: true },
  { date: "8 月 27 日 · 22:16", title: "英语阅读训练第一次复盘", excerpt: "阅读速度不是主要问题，证据定位仍然不稳定。", adjust: false },
  { date: "8 月 24 日 · 20:40", title: "第一周现实检验", excerpt: "每日可持续学习时长低于最初估计。", adjust: true }
];

export function FeedbackWorkspace({ editing }: { editing: boolean }) {
  const navigate = useAppStore(state => state.navigate);
  const project = useAppStore(state => state.project);
  const selectedPath = useAppStore(state => state.selectedPath);
  const selectPath = useAppStore(state => state.selectPath);
  const startProjectAdjustment = useAppStore(state => state.startProjectAdjustment);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [showPrompts, setShowPrompts] = useState(false);
  const [error, setError] = useState("");
  const [templateNotice, setTemplateNotice] = useState("");
  const [documents, setDocuments] = useState<FeedbackDocument[]>([]);
  const [summaries, setSummaries] = useState<Record<string, FeedbackSummary>>({});
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackDocument | null>(null);
  const [selectedDocument, setSelectedDocument] = useState("");
  const native = desktopApi.isNative();

  async function openFeedback(item: FeedbackDocument) {
    if (!project || !native) return;
    try {
      const document = await desktopApi.readDocument(project.path, item.path);
      setSelectedFeedback(item);
      setSelectedDocument(document.content);
      setSummaries(prev => ({ ...prev, [item.path]: summarizeFeedback(item, document.content) }));
      selectPath(item.path);
      setError("");
    } catch (cause) {
      setError(humanizeError(cause));
    }
  }

  useEffect(() => {
    if (!project || !native || editing) return;
    let cancelled = false;
    desktopApi.listFeedback(project.path).then(async items => {
      if (cancelled) return;
      setDocuments(items);
      const initial = items.find(item => item.path === selectedPath) ?? items[0] ?? null;
      if (!initial) {
        setSelectedFeedback(null);
        setSelectedDocument("");
        setSummaries({});
        return;
      }

      const contentResults = await Promise.allSettled(
        items.map(async item => {
          const doc = await desktopApi.readDocument(project.path, item.path);
          return { path: item.path, content: doc.content };
        })
      );
      if (cancelled) return;

      const nextSummaries: Record<string, FeedbackSummary> = {};
      let initialContent = "";
      let initialReadError: unknown = null;

      items.forEach((item, index) => {
        const result = contentResults[index];
        if (result?.status === "fulfilled") {
          nextSummaries[item.path] = summarizeFeedback(item, result.value.content);
          if (item.path === initial.path) initialContent = result.value.content;
        } else {
          nextSummaries[item.path] = summarizeFeedback(item, "");
          if (item.path === initial.path && result?.status === "rejected") initialReadError = result.reason;
        }
      });

      setSummaries(nextSummaries);
      if (initialReadError) {
        setError(humanizeError(initialReadError));
        return;
      }
      setSelectedFeedback(initial);
      setSelectedDocument(initialContent);
      selectPath(initial.path);
    }).catch(cause => { if (!cancelled) setError(humanizeError(cause)); });
    return () => { cancelled = true; };
  }, [project?.path, editing, native]);

  async function openAdjustmentFromFeedback(params: {
    path: string;
    title?: string;
    createdAt: string;
    feedbackContent: string;
  }) {
    if (!project || !native) return;
    const projectDocument = await desktopApi.readDocument(project.path, "project.md");
    const feedbackTitle =
      params.title?.trim() ||
      extractTitleFromContent(params.feedbackContent) ||
      "学习反馈";
    startProjectAdjustment({
      feedbackPath: params.path,
      feedbackTitle,
      feedbackCreatedAt: params.createdAt,
      feedbackContent: params.feedbackContent,
      originalProjectContent: projectDocument.content,
      draftProjectContent: projectDocument.content,
      projectModifiedAt: projectDocument.modifiedAt,
      versionNote: "根据反馈调整学习计划",
      saveState: "editing"
    });
  }

  async function saveFeedback(adjustProject = false) {
    if (!content.trim()) {
      setError("请先填写反馈内容");
      return;
    }
    const trimmedTitle = title.trim();
    const finalContent =
      trimmedTitle && !content.trimStart().startsWith(`# ${trimmedTitle}`)
        ? `# ${trimmedTitle}\n\n${content}`
        : content;
    try {
      if (project && native) {
        const document = await desktopApi.createFeedback(project.path, finalContent);
        await desktopApi.gitCommit(project.path, `feedback: add learning feedback ${document.path.split("/").pop()?.replace(".md", "")}`).catch(() => undefined);
        selectPath(document.path);
        if (adjustProject) {
          await openAdjustmentFromFeedback({
            path: document.path,
            title: trimmedTitle || undefined,
            createdAt: new Date().toISOString(),
            feedbackContent: finalContent
          });
          return;
        }
      }
      setTitle("");
      setContent("");
      setTemplateNotice("");
      setError("");
      navigate("feedback");
    } catch (cause) {
      setError(humanizeError(cause));
    }
  }

  async function adjustFromSelectedFeedback() {
    if (!selectedFeedback) return;
    try {
      setError("");
      await openAdjustmentFromFeedback({
        path: selectedFeedback.path,
        title: selectedFeedback.title || summaries[selectedFeedback.path]?.title,
        createdAt: selectedFeedback.createdAt,
        feedbackContent: selectedDocument
      });
    } catch (cause) {
      setError(humanizeError(cause));
    }
  }

  async function deleteFeedback() {
    if (!project || !selectedFeedback || !native) return;
    const displayTitle = summaries[selectedFeedback.path]?.title || selectedFeedback.title || "这条反馈";
    if (!window.confirm(`确定删除“${displayTitle}”吗？此操作无法撤销。`)) return;
    try {
      await desktopApi.deleteFeedback(project.path, selectedFeedback.path);
      const remaining = documents.filter(item => item.path !== selectedFeedback.path);
      setDocuments(remaining);
      const next = remaining[0] ?? null;
      if (next) await openFeedback(next);
      else {
        setSelectedFeedback(null);
        setSelectedDocument("");
        selectPath(null);
      }
      setError("");
    } catch (cause) {
      setError(humanizeError(cause));
    }
  }

  function insertTemplate() {
    setContent(value => appendFeedbackTemplate(value, today));
    setTemplateNotice("已插入学习复盘模板");
    setError("");
  }

  if (editing) return <div className="page feedback-editor">
    <button className="text-button" onClick={() => navigate("feedback")}><ArrowLeft size={15}/>返回反馈列表</button>
    <div className="page-intro compact"><div><p className="eyebrow">学习复盘</p><h1>记录学习反馈</h1><p>自由记录实际发生的事情，再决定是否调整学习计划。</p></div><div className="button-group"><button className="button secondary" onClick={() => saveFeedback(false)}><Save size={16}/>仅保存反馈</button><button className="button primary" onClick={() => saveFeedback(true)}>保存并去调整计划 →</button></div></div>
    <div className="feedback-date"><Calendar size={15}/>{today} · 自动归档到本次学习反馈</div>
    {error && <div className="error-banner">{error}</div>}
    {templateNotice && <div className="saved-callout"><FileText size={17}/><div><strong>{templateNotice}</strong><span>模板内容已追加到当前反馈正文，可直接填写或修改。</span></div></div>}
    <label className="feedback-title-field"><span>反馈标题（可选）</span><input value={title} onChange={event => setTitle(event.target.value)} placeholder="不填将自动提取正文第一行或前 20 个字" /></label>
    <div className="feedback-writing-tools"><button className="button" onClick={() => setShowPrompts(value => !value)}><Lightbulb size={15}/>{showPrompts ? "收起写作提示" : "查看写作提示"}</button><button className="button" onClick={insertTemplate}><Plus size={15}/>插入复盘模板</button></div>
    {showPrompts && <div className="feedback-prompts"><span>实际发生了什么</span><span>哪些判断发生了变化</span><span>哪些内容值得保持</span><span>下一步想改变什么</span></div>}
    <div className="editor-surface feedback-surface"><MarkdownEditor value={content} onChange={value => { setContent(value); setError(""); }} preview={false}/></div>
  </div>;

  const selectedTitle = selectedFeedback ? (summaries[selectedFeedback.path]?.title || selectedFeedback.title || "学习反馈") : "";

  return <div className="page feedback-page">
    <div className="page-intro compact"><div><p className="eyebrow">学习反馈</p><h1>反馈</h1><p>用现实校准计划，让每次学习都能推动下一次调整。</p></div><button className="button primary" onClick={() => navigate("feedback-editor")}><Plus size={17}/>记录反馈</button></div>
    {error && <div className="error-banner">{error}</div>}
    <div className="feedback-layout">
      <div className="feedback-list">
        {native && documents.length === 0 && <div className="feedback-empty"><FileText size={28}/><strong>暂无反馈</strong><span>点击“记录反馈”记录第一次复盘。</span></div>}
        {native ? documents.map(item => {
          const summary = summaries[item.path] ?? summarizeFeedback(item, "");
          return <button key={item.path} className={item.path === selectedFeedback?.path ? "feedback-item selected" : "feedback-item"} onClick={() => openFeedback(item)}><FileText size={18}/><div><span>{formatFeedbackDate(item.createdAt)}</span><strong>{summary.title}</strong><p>{summary.excerpt}</p></div>{item.requestsAdjustment && <em>需调整</em>}</button>;
        }) : samples.map((item, index) => <button key={item.date} className={index === 0 ? "feedback-item selected" : "feedback-item"}><FileText size={18}/><div><span>{item.date}</span><strong>{item.title}</strong><p>{item.excerpt}</p></div>{item.adjust && <em>需调整</em>}</button>)}
      </div>
      <article className="feedback-detail">
        {native ? selectedFeedback ? <>
          <div className="detail-actions"><div><span>{formatFeedbackDate(selectedFeedback.createdAt)}</span><strong>{selectedTitle}</strong></div><div className="button-group"><button className="button primary" onClick={adjustFromSelectedFeedback}><ArrowRight size={15}/>根据此反馈调整计划</button><button className="button danger" onClick={deleteFeedback}><Trash2 size={15}/>删除反馈</button></div></div>
          <MarkdownEditor value={selectedDocument} onChange={() => undefined} preview />
          {selectedFeedback.requestsAdjustment && <div className="adjust-callout"><span>这份反馈建议修改当前学习计划</span><button onClick={() => navigate("project-document")}>打开学习计划 <ArrowRight size={14}/></button></div>}
          <footer className="feedback-detail-path">文件位置：{selectedFeedback.path}</footer>
        </> : <div className="feedback-detail-empty"><FileText size={32}/><strong>还没有反馈</strong><span>记录反馈后会在这里以只读方式预览。</span></div> : <DemoFeedback navigate={navigate}/>} 
      </article>
    </div>
  </div>;
}

function DemoFeedback({ navigate }: { navigate: ReturnType<typeof useAppStore.getState>["navigate"] }) {
  return <><div className="detail-header"><div><span>今天 · 21:32</span><h2>数学进度与错题复盘</h2></div></div><h3>原计划是什么？</h3><p>完成数学强化课程两讲，并整理对应错题。</p><h3>实际发生了什么？</h3><p>只完成一讲。第二讲开始前花了较长时间回看基础概念，错题整理没有完成。</p><h3>判断与调整</h3><p>问题不是单纯的效率低，而是基础熟练度不足。下一轮降低新内容比例，固定晚间 30 分钟做错题复盘。</p><div className="adjust-callout"><span>这份反馈建议修改当前学习计划</span><button onClick={() => navigate("project-document")}>打开学习计划 <ArrowRight size={14}/></button></div></>;
}

function extractTitleFromContent(markdown: string): string {
  const heading = markdown.split("\n").find(line => line.trim().startsWith("# "))?.trim().slice(2).trim();
  if (heading) return heading;
  const firstLine = markdown
    .split("\n")
    .map(line => line.replace(/^#{1,6}\s+/, "").replace(/[*_`>-]/g, "").trim())
    .find(Boolean);
  if (!firstLine) return "";
  return firstLine.length > 20 ? `${firstLine.slice(0, 20)}…` : firstLine;
}

function summarizeFeedback(item: FeedbackDocument, markdown: string): FeedbackSummary {
  const title = item.title?.trim() || extractTitleFromContent(markdown) || "学习反馈";
  const lines = markdown
    .split("\n")
    .map(line => line.replace(/^#{1,6}\s+/, "").replace(/[*_`>-]/g, "").trim())
    .filter(Boolean);
  const bodyLines = lines[0] === title || (item.title && lines[0] === item.title.trim()) ? lines.slice(1) : lines;
  const rawExcerpt = bodyLines.join(" ").replace(/\s+/g, " ").trim();
  const excerpt = rawExcerpt ? (rawExcerpt.length > 52 ? `${rawExcerpt.slice(0, 52)}…` : rawExcerpt) : "暂无正文内容";
  return { title, excerpt };
}

function formatFeedbackDate(value: string) {
  const numeric = Number(value);
  const date = Number.isFinite(numeric) && numeric > 0 ? new Date(numeric) : new Date(value);
  return Number.isNaN(date.getTime()) ? "时间未知" : date.toLocaleString("zh-CN");
}
