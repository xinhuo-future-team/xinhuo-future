"use strict";

const ABILITY_DIMENSIONS = Object.freeze(["专业学习", "项目实践", "创新探索", "沟通协作", "职业准备"]);

const SOURCE_META = Object.freeze({
  course_record: { label: "课程成绩或教务记录", reliability: 90 },
  project_artifact: { label: "项目作品或交付物", reliability: 82 },
  competition_certificate: { label: "竞赛成绩或正式证书", reliability: 92 },
  teacher_review: { label: "教师或导师评价", reliability: 95 },
  peer_review: { label: "团队成员或同伴评价", reliability: 70 },
  self_report: { label: "个人复盘或自述", reliability: 45 },
});

const CAREER_PROFILES = Object.freeze([
  { id: "exploration", label: "探索方向", description: "先建立五维基础证据，再根据真实体验收敛方向。", thresholds: [45, 40, 35, 40, 30], weights: [24, 22, 20, 18, 16] },
  { id: "backend", label: "后端开发", description: "以计算机基础、工程实践和问题定位能力为核心。", thresholds: [78, 82, 56, 62, 68], weights: [28, 34, 12, 10, 16] },
  { id: "algorithm", label: "算法工程师", description: "强调数学基础、算法实验和可复现项目。", thresholds: [86, 76, 82, 58, 66], weights: [34, 24, 27, 6, 9] },
  { id: "data", label: "数据分析", description: "强调数据处理、业务理解、分析表达与作品展示。", thresholds: [72, 76, 62, 72, 70], weights: [24, 28, 16, 17, 15] },
  { id: "product", label: "产品经理", description: "强调问题发现、协作推进、结果验证与职业表达。", thresholds: [58, 72, 74, 86, 78], weights: [10, 23, 24, 27, 16] },
  { id: "postgraduate", label: "升学科研", description: "强调学业基础、科研探索、学术表达和持续研究证据。", thresholds: [88, 68, 86, 65, 60], weights: [36, 15, 32, 10, 7] },
]);

module.exports = { ABILITY_DIMENSIONS, SOURCE_META, CAREER_PROFILES };
