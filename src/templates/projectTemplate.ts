export function createProjectTemplate(projectName: string): string {
  return `# ${projectName}\n`;
}

export const PROJECT_STRUCTURE_TEMPLATE = `## 学习目标

- 我希望通过这个项目掌握：

## 当前阶段安排

- 本阶段重点：
- 每周计划推进：

## 每日投入时间

- 工作日：
- 周末：

## 阶段验收标准

- 如何判断自己真的掌握了：
`;

export function appendProjectStructureTemplate(content: string): string {
  return content.trimEnd()
    ? `${content.trimEnd()}\n\n${PROJECT_STRUCTURE_TEMPLATE}`
    : PROJECT_STRUCTURE_TEMPLATE;
}
