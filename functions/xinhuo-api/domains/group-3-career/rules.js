"use strict";

const REQUIREMENT_RULES = Object.freeze([
  ["Java / Spring", "项目实践", ["java", "spring"]],
  ["Go / 服务端", "项目实践", ["golang", "go语言", "服务端"]],
  ["Python", "专业学习", ["python"]],
  ["数据库与 SQL", "项目实践", ["mysql", "postgresql", "sql", "redis", "数据库"]],
  ["机器学习 / 深度学习", "创新探索", ["机器学习", "深度学习", "pytorch", "tensorflow", "算法"]],
  ["需求与产品思维", "沟通协作", ["需求分析", "用户研究", "产品", "原型"]],
  ["沟通与团队协作", "沟通协作", ["沟通", "协作", "团队", "表达"]],
  ["职业材料与面试准备", "职业准备", ["简历", "面试", "实习", "求职"]],
]);

function deriveRequirements(title, description) {
  const text = `${title}\n${description}`.toLowerCase();
  const rows = REQUIREMENT_RULES
    .filter(rule => rule[2].some(keyword => text.includes(keyword)))
    .map((rule, index) => ({
      id: `req-${index + 1}`,
      label: rule[0],
      dimension: rule[1],
      priority: /必须|要求|掌握|熟悉/.test(text) ? "required" : "preferred",
      keywords: rule[2],
    }));
  return rows.length ? rows : [{ id: "req-core", label: "岗位核心能力", dimension: "职业准备", priority: "required", keywords: [] }];
}

module.exports = { deriveRequirements };
