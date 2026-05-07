# Cloz Design SEO 运营 SOP

版本: v1.0  
日期: 2026-04-18  
适用范围: `https://www.cloz-design.com/`

## 1. 目的

这份 SOP 用于解决两个问题：

- 网站上线后，如何让 Google 更快发现、抓取、索引你的页面
- 页面上线后，如何持续观察数据并做迭代，而不是“发完就不管”

## 2. 上线前检查清单

在把 SEO 页面正式上线前，先确认以下内容：

- `robots.txt` 可访问
- `sitemap.xml` 可访问
- 首页、资源页、模板页、博客页都能正常打开
- 登录页、后台页、编辑器页是 `noindex`
- 页面 title 和 description 正常输出
- 页面没有明显的 404 内链
- 重要页面在移动端可用
- 站点使用 HTTPS

建议上线前手工检查以下 URL：

- `/`
- `/templates`
- `/resources`
- `/resources/clo3d-templates`
- `/resources/clo3d-templates/t-shirts`
- `/resources/zprj-downloads`
- `/blog`
- `/blog/how-to-use-clo3d-for-beginners`

## 3. Search Console 初始化

### 3.1 添加站点

在 Google Search Console 中添加站点，推荐使用：

- `Domain property`

这样可以同时覆盖：

- `http`
- `https`
- `www`
- 非 `www`

如果暂时不能做 Domain property，也至少添加：

- `https://www.cloz-design.com/`

### 3.2 验证方式

优先级建议：

1. DNS TXT 记录验证
2. HTML 文件验证
3. HTML meta 标签验证

DNS 验证更稳定，后续域名结构变化也不容易失效。

## 4. Sitemap 提交流程

进入 Google Search Console 后：

1. 打开 `Sitemaps`
2. 输入：
   `https://www.cloz-design.com/sitemap.xml`
3. 提交
4. 观察状态是否为 `Success`

如果提交失败，重点检查：

- URL 是否能直接访问
- 是否被错误重定向
- 是否返回 200
- 是否被 `robots.txt` 拦截

## 5. 重点 URL 提交流程

新页面上线后，不要等 Google 自己慢慢发现。重点页面建议做手动提交。

优先手动提交的页面：

- 首页
- 新资源目录页
- 新博客文章页
- 核心模板详情页

操作方法：

1. 打开 Search Console 顶部 `URL Inspection`
2. 输入目标 URL
3. 查看是否已在 Google 索引中
4. 如果未收录，点击 `Request Indexing`

注意：

- 不需要把每个页面每天都重复提交
- 新页面提交一次即可
- 页面内容大改后可以再次请求索引

## 6. 上线后 7 天内要看什么

上线后一周，重点看的是“抓取和索引是否开始发生”，不是排名。

关注指标：

- `Page indexing` 中是否出现新 URL
- `Crawled - currently not indexed` 数量是否上升
- `Discovered - currently not indexed` 是否明显增多
- sitemap 中的 URL 是否被读取
- `URL Inspection` 是否能看到页面已抓取

如果 7 天后仍完全没有动静，优先排查：

- 域名解析和重定向
- robots
- sitemap
- 页面是否过度依赖 JS
- 页面是否太薄或重复

## 7. 上线后 30 天内要看什么

前 30 天关注的是“有没有 impressions”和“Google 是否理解了你的页面主题”。

重点看 Search Console 的 `Performance`：

- `Total impressions`
- `Total clicks`
- `Average CTR`
- `Average position`

维度切换建议：

- 按 `Pages` 看哪些页最先有展示
- 按 `Queries` 看 Google 把你匹配到了哪些词
- 按 `Countries` 看是否开始获得英语国家展示

判断标准：

- 有 impressions，说明 Google 已经开始测试页面主题
- impressions 上升但 clicks 很低，通常是标题描述或排名位置问题
- 完全无 impressions，通常是收录、主题、内链或站点信号问题

## 8. 每周 SEO 运营动作

建议每周固定做一次，节奏如下：

### 周一：收录检查

- 查看新页面是否被索引
- 检查是否有 `Crawled - currently not indexed`
- 检查是否有 `Duplicate, Google chose different canonical`

### 周二：查询词检查

- 看哪些 query 开始出现 impressions
- 判断页面是否匹配了正确意图
- 记录高 impressions 但低 CTR 的页面

### 周三：标题与描述优化

优先改这些页面：

- impressions 高但 CTR 低
- query 与页面主题不够一致
- 标题过泛或不够明确

### 周四：内容补强

优先补这些内容：

- FAQ
- 内链
- category intro
- use cases
- file format notes

### 周五：发新内容

建议每周至少新增：

- 1 篇教程页
或
- 1 个长尾分类页
或
- 3 到 5 个高质量模板详情页补强

## 9. 每月 SEO 复盘动作

每月做一次简单复盘：

### 9.1 页面层

列出：

- 展示最多的页面
- 点击最多的页面
- 完全无展示的页面
- CTR 最低的页面

### 9.2 查询词层

列出：

- 展示最多的 query
- 与目标词最接近的 query
- 偏题 query
- 新出现的长尾 query

### 9.3 动作层

每月只做 3 类动作：

1. 扩写已有表现的页面
2. 新建高相关长尾页
3. 调整标题和内链

不要每月同时改几十件事，否则很难知道哪些改动有效。

## 10. 高优先级观察的页面

当前项目建议重点追踪：

- `/`
- `/resources`
- `/resources/clo3d-templates`
- `/resources/clo3d-templates/t-shirts`
- `/resources/clo3d-templates/jackets`
- `/resources/clo3d-templates/hoodies`
- `/resources/zprj-downloads`
- `/blog/how-to-use-clo3d-for-beginners`
- `/blog/how-to-open-zprj-files`
- `/blog/clo3d-vs-zbrush-for-fashion-design`

这批页面是你现阶段最像“能从 Google 获得自然流量”的入口页。

## 11. 常见问题和处理方式

### 11.1 页面已抓取但未收录

先检查：

- 页面内容是否太薄
- 是否与其他页面太相似
- 是否缺少内链
- 是否只是空壳分类页

处理动作：

- 增加 200 到 500 字真实正文
- 增加 FAQ
- 增加上下游内链
- 提高页面独特性

### 11.2 impressions 有了但没点击

说明页面已被测试，但标题/描述/排名还不够好。

处理动作：

- 重写 title
- 描述更明确表达意图
- 首段更聚焦 query

### 11.3 排名长期在 20 到 50

通常说明：

- 页面相关，但不够强

处理动作：

- 扩写正文
- 增加模板卡片或案例
- 增加 FAQ 和结构化数据
- 获得更多内链

### 11.4 页面根本没 impressions

通常说明：

- 未收录
或
- Google 不理解该页价值

处理动作：

- 检查索引状态
- 检查 canonical
- 增强页面独特正文
- 增强目录页到该页的内链

## 12. 推荐的 KPI 节奏

### 前 30 天

目标：

- sitemap 成功提交
- 核心 SEO 页面开始被抓取
- 至少一部分页面出现 impressions

### 前 60 天

目标：

- 资源页和教程页开始获得稳定 impressions
- 长尾分类页开始出现具体 query
- 模板详情页开始进入索引

### 前 90 天

目标：

- 至少若干页面出现稳定点击
- 有一批 query 进入前 20
- 能看出哪些主题最有潜力继续扩页

## 13. 建议使用的工作表

建议自己建一个简单表格，字段如下：

- URL
- 页面类型
- 目标关键词
- 上线日期
- 是否提交索引
- 是否收录
- impressions
- clicks
- CTR
- average position
- 本月动作

有这个表，你每周看数据时会轻松很多。

## 14. 当前项目下一步建议

在当前代码基础上，上线后最优先的动作顺序是：

1. 提交 sitemap
2. 手动提交核心 URL
3. 每周观察 Search Console
4. 扩写已有资源页和教程页
5. 继续新增长尾分类页

如果后续继续开发，建议下一批优先页：

- `/resources/clo3d-templates/dresses`
- `/resources/clo3d-templates/pants`
- `/resources/clo3d-templates/outerwear`
- 新教程页
- 新模板详情页补强

