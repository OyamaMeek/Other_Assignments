# 开发记录

## [2026-11-10 12:36] 完成形势与政策专题三小论文

- **需求** 按考查方案完成专题三“人工智能”小论文，文件保存至 `ZYM/261110`。
- **交付** 以大学生如何参与人工智能发展和治理为主线，分析“妈祖”气象预警案例。沿用附件封面，个人信息栏保留空白。
- **验证** 已复核 DOCX 的字体、行距、正文 3402 个汉字和 11 条参考文献。转换后检查了全文文字、7 页 A4 分页与页码。重复率尚未检测。
- **涉及文件** `ZYM/261110/人工智能时代大学生的实践与责任.docx`、`docs/CHANGELOG.md`。
- **Git 提交** `a4e6d4c docs: complete AI policy course paper`。

---

## [2026-11-10 12:56] 将润色后的论文正文写入 Word

- **需求** 将聊天中的润色稿写回原 Word 文档。
- **交付** 写入润色后的正文，保留原有章节标题、引文编号及正文之外的内容。
- **验证** 逐段比对 Word 正文与润色稿。正文共 3282 个汉字，A4 共 7 页，封面无页码，正文页码为 1–6。PDF 转换版缺少一处行末顿号，Word 正文保留该顿号。
- **涉及文件** `ZYM/261110/人工智能时代大学生的实践与责任.docx`、`docs/CHANGELOG.md`。
- **Git 提交** `b689a17 docs: apply revised course paper prose`。

---

## [2026-11-23 14:37] 优化机械基础每日练习页面

- **需求/问题描述**：
  > 使用 design-taste-frontend 与 apple-design 优化 XYF/261123html/index。

- **实际实现的功能与改动**：
  - 采用每日练习册布局：桌面侧栏与双栏答题，手机底栏与单栏答题；统一系统字体、纯色层次、学习进度、表单、错题、速查和记录页面。
  - 保留 14 道机构题、46 个牌号、固定题序与原存储键；修复清空后状态缺项、搜索特殊字符破坏输入、键盘无法切题和输入标签未关联的问题。
  - 添加控件按压反馈、文字与颜色答题状态、弹窗焦点管理、减少动态效果及高对比支持；移除失效的外部图标引用，维持单文件直接打开。
  - 验证：10 项真实浏览器回归全部通过，覆盖全部 14 天、140 道选择题、112 项填空、持久化、导出、错题移除、重置、键盘与弹窗。1440、768、390、320px 四页无横向溢出；320px 下全部机构标题不超过两行。file URL 与系统无障碍设置通过。
  - 静态检查：内嵌 JavaScript 和测试模块语法检查通过；taste lint 为 0 FAIL / 1 WARN，警告仅涉及日期补零。未执行截图、视觉评分或其他目录的构建。

- **涉及文件**：
  - `XYF/261123html/index.html`
  - `XYF/261123html/.gitignore`
  - `XYF/261123html/tests/browser.mjs`
  - `XYF/261123html/tests/README.md`
  - `docs/CHANGELOG.md`
  - 工作区持久记录：`memory/agents.md`、`memory/plan.md`、`memory/progress.md`、`memory/verify.md`，保留原有未跟踪状态。

- **Git 提交**：`07a7acd feat: refine mechanical study app design and accessibility`。

---

## [2026-11-23 14:56] 设置网站与 iOS 主屏幕图标

- **需求/问题描述**：
  > 将 `XYF/261123html/tubiao.PNG` 设置为网站图标和 iOS 添加到主屏幕的图标。

- **实际实现的功能与改动**：
  - 在页面 head 中添加 `icon` 与 `apple-touch-icon`，均引用同目录 `tubiao.PNG`，并纳入原始图片。
  - 验证：HTMLParser 校验两项图标配置通过；本地 HTTP 请求均返回 200、`image/png`，响应内容与原图一致；图片为 1254×1254 PNG；`git diff --check` 通过。
  - 未在 iOS 真机执行添加到主屏幕操作。

- **涉及文件**：
  - `XYF/261123html/index.html`
  - `XYF/261123html/tubiao.PNG`
  - `docs/CHANGELOG.md`
  - 工作区记录 `memory/progress.md` 保留原有未跟踪状态。

- **Git 提交**：`3597556 fix: set website and iOS home screen icon`，已推送至 `origin/main`。

---

## [2026-12-10 15:13] 完成增值税留抵退税文献综述与文献矩阵

- **需求/问题描述**：
  > 在 `CJY` 目录完成“增值税留抵退税”主题文献综述作业：字数 1000 字左右，引用不少于 10 篇文献（至少 3 篇核心期刊或学位论文），独立完成并提交文献矩阵与检索式，重复率不超过 20%，结构包含前言、正文、总结、参考文献。

- **实际实现的功能与改动**：
  - 检索并核实 12 篇真实学术文献（含《经济研究》《管理世界》《金融研究》《财贸经济》《财经研究》《财政研究》《税务研究》等 11 篇 CSSCI/北大核心期刊论文及 1 篇中国财政科学研究院硕士学位论文），撰写《增值税留抵退税文献综述.docx》，按前言、正文（留抵成因与财政分担、企业投资与研发创新、就业吸纳与要素分配三个维度）、总结、参考文献组织全文。
  - 编制中国知网（CNKI）专业检索式、筛选流程与 12 篇文献的完整研究矩阵，同步生成 Excel 版《增值税留抵退税文献矩阵与检索式.xlsx》与横向 A4 Word 版《增值税留抵退税文献矩阵与检索式.docx》。
  - 验证：校验脚本与 macOS `textutil` 解析均通过；综述段落正文为 1012 个汉字（Word 字数口径 1036 字，含标题及各级小标题共 1089 个汉字），符合 1000 字左右要求；正文引文 `[1]`—`[12]` 按首次出现顺序编码并与文末 GB/T 7714-2015 参考文献及文献矩阵逐条对应；`git diff --check` 通过。本地环境未接入商业查重系统，未执行商业查重率实测。

- **涉及文件**：
  - `CJY/增值税留抵退税文献综述.docx` (新增二进制文档)
  - `CJY/增值税留抵退税文献矩阵与检索式.xlsx` (新增二进制表格)
  - `CJY/增值税留抵退税文献矩阵与检索式.docx` (新增二进制文档)
  - `docs/CHANGELOG.md` (+21 / -0)
  - 工作区持久记录：`memory/agents.md`、`memory/plan.md`、`memory/progress.md`、`memory/verify.md` 保留原有未跟踪状态。

- **Git 提交**：`f2a3378 docs: complete VAT credit refund literature review and matrix in CJY`。

---

## [2026-12-17 11:15] 一室一厅适老住宅交互导览

- **需求/问题描述**：
  > 在 CYT/261217 展示玄关、餐厨、起居、卧室、无障碍卫浴，说明轮椅通行、回转、床边转移、坐浴和夜间照明。

- **实际实现的功能与改动**：
  - 参照用户提供的样板间尺度，制作约 55 ㎡ 的三维模型，可切换顶视平面、日夜动线与空间解说。离线入口为 `index.html`。
  - 模型四项几何测试通过，覆盖地面标高、三个直径 1.50 米回转区、床侧 1.20 × 1.50 米转移区及通行净宽。构建和 JavaScript 语法检查通过。
  - Chrome 断网测试通过，覆盖 320、390、768、1024、1440 像素宽度、标注布局、视图切换、五区解说、日夜、旋转、缩放、复位和键盘操作。未截图，未做施工规范审查。

- **涉及文件**：
  - `CYT/261217/` 下的 `index.html`、`page.html`、`style.css`、`app.js`、`guide.js`、`home.js`、`overlay.js`。
  - 同目录的 `build.js`、`package.json`、`package-lock.json`、`.gitignore`、`geometry.test.js`、`browser.test.js`。
  - `docs/CHANGELOG.md`。工作区 `memory/` 记录保留原有未跟踪状态。

- **Git 提交**：`48edf5c feat: add offline interactive age-friendly apartment tour`，已推送至 `origin/main`。

---
