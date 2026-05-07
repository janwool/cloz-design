# Cloz Design Google SEO 方案

版本: v1.0  
日期: 2026-04-18  
适用范围: `www.cloz-design.com`

## 1. 目标

为 Cloz Design 建立可被 Google 稳定抓取、理解、索引和排名的内容与技术体系，重点覆盖三类搜索意图：

- 在线 3D 服装设计工具
- CLO3D / ZPRJ / 服装模板资源下载
- 3D 服装设计教程与问题解答

## 2. 当前问题摘要

基于当前仓库代码结构，主要问题如下：

- 前端是 Vite + Vue SPA，公开页面的核心内容和 metadata 主要依赖客户端渲染。
- 缺少 `robots.txt`、`sitemap.xml`、结构化数据输出。
- 首页 title 过于泛化，没有覆盖 `CLO3D`、`ZPRJ`、`3D clothing design`、`fashion templates` 等核心搜索意图。
- 模板页虽然有 SEO 字段和客户端 `document.title` 更新逻辑，但对抓取稳定性帮助有限。
- 没有博客、教程、资源中心等面向自然搜索流量的内容架构。
- `auth`、`dashboard`、`settings`、`editor` 等页面未建立明确索引控制策略。
- About、Contact、Privacy、Terms 等信任页面缺失或仍为占位。

## 3. 核心策略

SEO 方向不建议只做首页优化，而应同时建立以下三层页面体系：

1. 商业页
   目标是承接工具类搜索词，推动注册、试用和付费。
2. 资源页
   目标是承接模板下载、素材下载、格式文件、服装资产搜索词。
3. 内容页
   目标是承接教程、对比、问答、案例、工作流搜索词，并将流量导向商业页和资源页。

## 4. 站点信息架构建议

建议新增或重组为以下 URL 体系：

- `/`
- `/templates`
- `/templates/:slug`
- `/resources`
- `/resources/clo3d-templates`
- `/resources/zprj-downloads`
- `/resources/3d-garment-patterns`
- `/resources/:category/:slug`
- `/blog`
- `/blog/:slug`
- `/online-3d-clothing-design`
- `/clo3d-templates`
- `/zprj-downloads`
- `/about`
- `/contact`
- `/privacy`
- `/terms`

索引策略：

- 可索引：首页、资源页、模板页、文章页、公开分类页、About、Contact
- 禁止索引：`/auth`、`/dashboard`、`/settings`、`/editor`、用户私有分享页、支付流程页

## 5. 技术 SEO 改造方案

### 5.1 渲染策略

当前公开页面应至少达到预渲染级别，优先级如下：

- P0: 首页、模板列表页、模板详情页
- P1: 资源分类页、资源详情页、博客文章页

推荐路径：

- 优先方案: 为营销页和内容页引入 SSR 或静态预渲染
- 过渡方案: 继续保留 SPA 应用，但对公开可索引路由做预渲染输出

如果短期不切框架，也应保证：

- 首屏 HTML 中包含完整标题、描述、正文摘要、内链、H1
- 非登录公开页在无 JS 环境下仍可被基本理解

### 5.2 Metadata 规范

每个可索引页面必须输出：

- `title`
- `meta description`
- `link rel="canonical"`
- `meta robots`
- `og:title`
- `og:description`
- `og:image`
- `og:url`
- `twitter:card`

规范建议：

- 标题长度控制在 55 到 65 字符
- 描述长度控制在 140 到 160 字符
- 每页只保留一个 H1
- canonical 使用绝对 URL

### 5.3 结构化数据

首页：

- `Organization`
- `WebSite`

分类页：

- `CollectionPage`
- `BreadcrumbList`
- `ItemList`

模板详情页：

- `Product` 或 `CreativeWork`
- `BreadcrumbList`

博客文章页：

- `Article`
- `BreadcrumbList`

### 5.4 抓取与索引文件

必须新增：

- `/robots.txt`
- `/sitemap.xml`
- 可选的分页 sitemap，例如：
  - `/sitemaps/pages.xml`
  - `/sitemaps/templates.xml`
  - `/sitemaps/resources.xml`
  - `/sitemaps/blog.xml`

`robots.txt` 示例：

```txt
User-agent: *
Allow: /
Disallow: /auth
Disallow: /dashboard
Disallow: /settings
Disallow: /editor

Sitemap: https://www.cloz-design.com/sitemap.xml
```

### 5.5 页面性能

Google 友好不只看内容，也看体验。建议：

- 首页 hero 大图和模板首图使用压缩 WebP/AVIF
- 延迟加载非首屏图片
- 对 `/uploads` 图片增加缓存控制
- 关键 CSS 控制首屏体积
- 减少首页无关 JS

## 6. 页面级 SEO 规划

### 6.1 首页

目标关键词：

- online 3d clothing design
- 3d fashion design tool
- clo3d templates
- zprj resources
- 3d garment design

建议标题：

`Cloz Design | Online 3D Clothing Design, CLO3D Templates & ZPRJ Resources`

建议描述：

`Design garments online in 3D, explore CLO3D templates, and download fashion design resources including ZPRJ-ready assets for digital apparel workflows.`

首页内容模块建议：

- Hero: 明确说明支持在线 3D 服装设计与资源下载
- 设计工具介绍
- 热门模板入口
- 资源下载分类入口
- 教程内容入口
- FAQ
- 社会证明或案例

### 6.2 模板列表页 `/templates`

目标关键词：

- 3d fashion templates
- clo3d templates
- garment design templates
- clothing mockup templates

需要补充：

- 静态可抓取介绍段落
- 分类入口链接
- 分页 canonical / prev-next 策略
- 分类筛选尽量转为静态 URL，而不是仅依赖 query 参数

### 6.3 模板详情页 `/templates/:slug`

目标关键词：

- 单品名 + clo3d template
- 单品名 + 3d garment design
- 单品名 + mockup download

模板详情页必须有：

- 唯一标题和描述
- 预览图和图片 alt
- 文件类型说明
- 适用软件说明
- 使用场景
- FAQ
- 相关推荐

建议字段：

- Software compatibility
- File format
- Category
- Use cases
- Skill level
- License

### 6.4 资源中心 `/resources`

这是最关键的新目录之一，用于承接下载型搜索词。

建议一级类目：

- CLO3D Templates
- ZPRJ Downloads
- 3D Garment Patterns
- Fashion Mockup Assets
- Fabric / Material Resources

每个资源分类页要有：

- 150 到 300 字静态介绍
- 类目 FAQ
- 热门资源列表
- 子类链接

### 6.5 博客与教程 `/blog`

内容类型建议：

- 入门教程
- 工作流教程
- 软件比较
- 资源合集
- 案例拆解

优先文章题目：

- `How to Use CLO3D for Beginners`
- `How to Open and Use ZPRJ Files`
- `CLO3D vs ZBrush for Fashion Design`
- `Best 3D Clothing Design Resources for Fashion Students`
- `How to Build a Digital Garment Workflow`

## 7. 关键词架构

### 7.1 商业意图词

- online 3d clothing design
- 3d fashion design software
- digital fashion design tool
- clo3d alternative
- online garment design tool

### 7.2 下载意图词

- clo3d templates
- free clo3d templates
- zprj download
- 3d clothing mockup
- fashion design resources
- garment pattern template

### 7.3 信息意图词

- how to use clo3d
- how to open zprj files
- clo3d vs zbrush
- how to make 3d garment renders
- best tools for digital fashion design

## 8. 内链策略

首页应链接到：

- 核心商业页
- 核心资源分类页
- 重点教程页

模板详情页应链接到：

- 所属分类页
- 相关模板
- 相关教程
- 对应资源集合页

博客文章页应链接到：

- 对应模板页
- 对应资源页
- 注册或试用入口

原则：

- 每个重要页面至少获得 3 到 5 个站内链接
- 锚文本避免全部使用品牌词
- 站内链接优先使用主题明确的描述文本

## 9. 信任与 E-E-A-T 页面

必须尽快补齐：

- `/about`
- `/contact`
- `/privacy`
- `/terms`

建议内容：

- 团队背景或作者身份
- 资源来源说明
- 版权和使用许可说明
- 联系邮箱或工单入口
- 用户案例或真实作品截图

## 10. 90 天执行计划

### 第一阶段：第 1 到 14 天

- 新增 `robots.txt`
- 新增 `sitemap.xml`
- 公开页增加 title、description、canonical、OG
- `auth`、`dashboard`、`settings`、`editor` 设置 noindex
- 首页文案改为真实业务关键词导向
- 建立 About、Contact、Privacy、Terms 页面
- 接入 Google Search Console

交付结果：

- 站点具备基础抓取和索引能力
- 公开页主题更明确

### 第二阶段：第 15 到 45 天

- 对首页、模板页、资源页做 SSR 或预渲染
- 增加结构化数据
- 新建 `/resources` 目录
- 新建 `/blog` 目录
- 发布 10 到 20 篇英文内容
- 完善模板页静态正文与 FAQ

交付结果：

- 可被索引的高质量页面数量明显增加
- Google 能更稳定理解页面主题

### 第三阶段：第 46 到 90 天

- 持续发布教程与资源集合页
- 开展外链和品牌提及建设
- 优化 CTR 较低页面的标题和描述
- 扩展长尾分类页
- 根据 Search Console 查询词新增落地页

交付结果：

- 长尾词开始进入前 20 或前 10
- 模板和资源页获得稳定自然流量

## 11. KPI 建议

前 90 天观测指标：

- 收录页面数
- 有展示的查询词数量
- 自然点击次数
- 自然 CTR
- 平均排名
- 首页与模板页转化率
- 模板详情页自然流量占比
- 博客页到注册页点击率

阶段性目标建议：

- 30 天: 完成技术基础修复，公开收录页数量开始增长
- 60 天: 重点分类页和模板页开始获得 impressions
- 90 天: 核心长尾词出现稳定点击

## 12. 针对当前仓库的开发建议

结合现有代码，优先改造点如下：

- `apps/web/index.html`
  - 补充基础 description、canonical、OG、Twitter 标签
- `apps/web/src/views/Landing.vue`
  - 重写首页文案，使之覆盖工具 + 资源下载意图
- `apps/web/src/views/Templates.vue`
  - 保留当前 SEO 字段逻辑，但改为服务端或预渲染输出
- `apps/web/src/views/TemplateDetail.vue`
  - 输出更完整的静态正文、FAQ 和结构化数据
- `apps/web/nginx.conf`
  - 确认 `robots.txt`、`sitemap.xml` 可直接访问

现有有利条件：

- 后台已支持模板和分类的 SEO 字段编辑
- 模板数据中已有 `seoTitle`、`seoDescription`、`seoKeywords`

当前最大缺口：

- SEO 数据有了，但没有通过搜索引擎最友好的方式输出

## 13. 立即可执行的下一步

建议按以下顺序落地：

1. 先做技术底座
2. 再做资源中心和博客目录
3. 再做内容批量生产
4. 最后做外链和持续迭代

如果要进入开发执行，下一份任务单建议拆成：

- 任务 A: 基础 metadata + robots + sitemap
- 任务 B: noindex 策略 + canonical
- 任务 C: 结构化数据
- 任务 D: 首页与模板页文案重写
- 任务 E: 资源中心和博客模块

