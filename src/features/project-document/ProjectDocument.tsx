import { Check, Edit3, Eye, FileText, GitCommitHorizontal, Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { MarkdownEditor } from "../../components/editor/MarkdownEditor";
import { appendProjectStructureTemplate, createProjectTemplate } from "../../templates/projectTemplate";
import { useAppStore } from "../../stores/appStore";
import { desktopApi, humanizeError } from "../../lib/desktop";

export function ProjectDocument() {
  const project = useAppStore(s => s.project); const [content, setContent] = useState(() => createProjectTemplate(project?.name || "学习计划")); const [modifiedAt, setModifiedAt] = useState<string>(); const [preview, setPreview] = useState(true); const [saved, setSaved] = useState(true); const [error, setError] = useState(""); const [templateNotice, setTemplateNotice] = useState("");
  useEffect(() => { if (!project || !desktopApi.isNative()) return; desktopApi.readDocument(project.path, "project.md").then(doc => { setContent(doc.content); setModifiedAt(doc.modifiedAt); setSaved(true); }).catch(cause => setError(humanizeError(cause))); }, [project]);
  async function save() { if (!project || !desktopApi.isNative()) { setSaved(true); setPreview(true); return; } try { const doc = await desktopApi.writeDocument(project.path, "project.md", content, modifiedAt); setModifiedAt(doc.modifiedAt); setSaved(true); setPreview(true); setTemplateNotice(""); await desktopApi.gitCommit(project.path, "plan: update project document").catch(() => undefined); } catch (cause) { setError(humanizeError(cause)); } }
  function insertTemplate() { setContent(value => appendProjectStructureTemplate(value)); setSaved(false); setPreview(false); setTemplateNotice("已插入学习计划结构模板"); setError(""); }
  return <div className="page document-page"><div className="page-intro compact"><div><p className="eyebrow">当前计划</p><h1>学习计划</h1><p>这是你目前对于这个学习项目的最新计划与假设。</p></div><div className="button-group"><button className="button" onClick={insertTemplate}><Plus size={16}/>插入结构模板</button><button className="button secondary" onClick={() => setPreview(!preview)}>{preview ? <Edit3 size={16}/> : <Eye size={16}/>}{preview ? "编辑学习计划" : "阅读预览"}</button><button className="button primary" disabled={saved} onClick={save}><Save size={16}/>{saved ? "已保存" : "保存"}</button></div></div>
    <div className="document-meta"><span><Check size={14}/>最近修改：{modifiedAt ? "已从磁盘重新载入" : "今天 22:35"}</span><span><GitCommitHorizontal size={15}/>当前版本已记录</span></div>{error && <div className="error-banner">{error}</div>}{templateNotice && <div className="saved-callout"><FileText size={17}/><div><strong>{templateNotice}</strong><span>模板内容已追加到当前学习计划，保存后写入 project.md。</span></div></div>}<div className="editor-surface"><MarkdownEditor value={content} preview={preview} onChange={value => { setContent(value); setSaved(false); setError(""); }}/></div>
  </div>;
}
