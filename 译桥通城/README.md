# 译桥通城 🌉 外贸文档翻译助手

纯静态网页应用：粘贴外贸英文/中文文档，基于 **230 条外贸双语术语库**做术语识别与标注，配合免费机器翻译产出译文，帮助外贸人「翻得准、看得懂」。

- 无后端、无构建步骤、无密钥——纯 HTML/CSS/JS，扔到任意静态托管即可上线
- 术语高亮：点击术语弹出卡片（中英对照 + 分类 + 适用场景 + 备注）
- 术语对照面板：列出源文中所有术语及权威译法，供人工校对机器译文
- 内置术语库浏览：搜索 + 按 10 分类 / 17 场景筛选全部 230 条

## 快速开始

本地预览：

```bash
cd 译桥通城
python -m http.server 8765
# 打开 http://localhost:8765
```

部署到 Vercel：项目根目录（`译桥通城/`）拖入 Vercel 或连 Git 仓库即可，零配置。

## 目录结构

```
译桥通城/
├── index.html           # 页面
├── css/style.css        # 样式
├── js/
│   ├── terms.js         # 230 条术语数据（自动生成）
│   ├── glossary.js      # 术语识别引擎（双向最长匹配）
│   ├── translate.js     # 免费机器翻译封装（超时 + 降级）
│   └── app.js           # 界面逻辑
├── scripts/
│   ├── build_terms.py   # 从《外贸行业双语术语库_数据结构说明.md》生成 terms.js
│   ├── test_glossary.js # 术语引擎 Node 自测
│   ├── test_translate.js# 翻译分块 Node 自测
│   └── test_browser.html# 浏览器端到端验证页（Edge headless 可跑）
└── docs/                # 设计文档
```

## 测试

```bash
node scripts/test_glossary.js   # 术语识别 25 项
node scripts/test_translate.js  # 翻译分块 8 项
# 浏览器端到端（Edge headless）：
#   test_browser.html           完整翻译+高亮+面板流程
#   test_browser.html?modal=1   术语库模态（搜索/筛选）
```

## 数据

- 数据源：《外贸行业双语术语库_扩充版》230 条（10 大类、17 适用场景、95 备注标签）
- 重新生成术语数据：`python scripts/build_terms.py`（需先确认根目录数据说明文档存在）

## 说明

- 译文来自免费机器翻译接口（Google 主端点，失败自动降级 MyMemory），请以术语对照面板人工复核
- 术语识别为「最长匹配 + 词边界 + 区间去重」，支持短语（Bill of Lading）与缩写别名（B/L、T/T）整段命中
