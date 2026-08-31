# 译桥通城 🌉 跨境语言服务交易平台

连接**外贸企业**与**高校语言人才**的双语服务平台演示产品（纯前端，Vercel 可零配置部署）。

- **B 端翻译单**：企业发单 → 学生接单 → AI 工作台翻译（真引擎术语校准）→ 教师终审 → 交付 → 分成账单（学生 80% / 平台 20%）
- **C 端家教单**：家长浏览专家库 → 预约下单 → 学生接单打卡 → 完成 → 家长评价
- **门面**：品牌首页、涉外专家库、中/英/德三语切换、跨国服务看板（SVG 图表）

## 快速开始

```bash
cd 译桥通城
python -m http.server 8765
# 打开 http://localhost:8765
```

顶部**切换身份**（企业 / 学生译员 / 教师审校 / 家长）即可体验各端视角与完整闭环；右上角切换中/英/德。

## 架构

纯静态 SPA（hash 路由，无后端、无构建、无密钥）：

```
index.html              # SPA 壳层（顶栏/导航/语言/角色切换）
css/style.css           # 设计系统（组件体系 + 图表 + 响应式）
js/
├── terms.js            # 230 条术语数据（build_terms.py 自动生成）
├── glossary.js         # 真实术语识别引擎（双向最长匹配）
├── translate.js        # 真实机器翻译封装（Google→MyMemory 降级 + 12s 超时）
├── i18n.js             # 中/英/德 字典 + 语言切换
├── data.js             # 演示种子数据（企业/学生/教师/订单/家教/示例文档）
├── store.js            # 状态层：订单/家教状态机 + localStorage 持久化 + 分成计算
├── ui.js               # 共享 UI 工具（徽章/货币/模态/toast）
├── views.js            # 9 个视图渲染（首页/发单/大厅/订单/审校/账单/专家库/家教/看板）
├── workbench.js        # 翻译工作台：真引擎 + AI 术语校准 + 插入权威译法
├── router.js           # hash 路由 + 角色导航 + 全局动作 App
└── app.js              # 启动绑定
scripts/
├── build_terms.py      # 从《外贸行业双语术语库_数据结构说明.md》生成 terms.js
├── test_glossary.js    # 术语引擎 Node 自测（25 项）
├── test_translate.js   # 翻译分块 Node 自测（8 项）
├── test_mt.html        # 浏览器 MT 网络验证
└── test_platform.html  # 平台 E2E（23 项：门面/B端/C端闭环）
```

## 测试

```bash
node scripts/test_glossary.js   # 术语引擎 25 项
node scripts/test_translate.js  # 翻译分块 8 项
# 浏览器 E2E（Edge headless，驱动完整闭环）：
#   scripts/test_platform.html → 23/23
#   scripts/test_mt.html        → 机器翻译网络验证
```

## 数据

- 数据源：《外贸行业双语术语库_扩充版》230 条（10 大类、17 适用场景、95 备注标签）
- 重新生成术语数据：`python scripts/build_terms.py`

## 说明

- 演示环境：业务数据为模拟（localStorage 持久化，可在账单页一键重置）
- 译文来自免费机器翻译接口（主端点 Google，失败自动降级 MyMemory），以「AI 术语校准」面板的权威译法为准校对
