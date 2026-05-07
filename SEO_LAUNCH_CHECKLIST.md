# Cloz Design SEO 上线检查清单

版本: v1.0  
日期: 2026-04-18  
适用环境: `https://www.cloz-design.com/`

## 1. 使用方式

这份文档按三个阶段使用：

1. 上线前检查
2. 部署后立即验证
3. 首周排查

目标不是“感觉上线了”，而是确认：

- 页面真的可访问
- metadata 真的生效
- sitemap 真的可读
- Search Console 真的能看到页面

## 2. 上线前检查

### 2.1 页面可访问性

先手工打开以下页面：

- `/`
- `/templates`
- `/resources`
- `/resources/clo3d-templates`
- `/resources/clo3d-templates/t-shirts`
- `/resources/clo3d-templates/jackets`
- `/resources/clo3d-templates/hoodies`
- `/resources/zprj-downloads`
- `/resources/3d-garment-patterns`
- `/blog`
- `/blog/how-to-use-clo3d-for-beginners`
- `/blog/how-to-open-zprj-files`
- `/blog/clo3d-vs-zbrush-for-fashion-design`

确认：

- 返回 200
- 页面不是空白
- 没有明显报错
- 页面内链接可以跳转

### 2.2 禁止索引页面检查

打开这些页面，确认它们不应该被索引：

- `/auth`
- `/dashboard`
- `/settings`
- `/editor`
- `/share/...`

确认：

- 页面可正常工作
- `robots` 输出为 `noindex, nofollow`

### 2.3 站点级文件检查

必须确认以下地址可直接访问：

- `/robots.txt`
- `/sitemap.xml`

确认：

- `robots.txt` 返回 200
- `sitemap.xml` 返回 200
- `robots.txt` 中有 sitemap 地址
- `sitemap.xml` 中包含核心 SEO 页面

### 2.4 标题与描述检查

随机打开至少 6 个页面，看浏览器源码或开发者工具中是否存在：

- `title`
- `meta description`
- `canonical`
- `og:title`
- `og:description`

优先检查：

- 首页
- 资源总页
- 一个长尾分类页
- 一个模板详情页
- 一个博客目录页
- 一篇教程页

## 3. 部署后立即验证

### 3.1 命令行快速验证

如果你在服务器或本地终端验证，优先检查这些命令结果：

```bash
curl -I https://www.cloz-design.com/
curl https://www.cloz-design.com/robots.txt
curl https://www.cloz-design.com/sitemap.xml
```

应该看到：

- 首页 `200 OK`
- `robots.txt` 有 sitemap 地址
- `sitemap.xml` 是有效 XML

### 3.2 HTML 输出验证

执行：

```bash
curl -L https://www.cloz-design.com/
```

确认 HTML 里至少有：

- `<title>`
- `<meta name="description">`
- `<link rel="canonical">`

如果首页 HTML 里只有一个空的 `#app` 容器，那说明仍偏 SPA 形态。这个状态不代表不能做 SEO，但仍建议后续推进预渲染或 SSR。

### 3.3 单页抽查

抽查以下 URL：

- `https://www.cloz-design.com/resources`
- `https://www.cloz-design.com/resources/clo3d-templates`
- `https://www.cloz-design.com/blog/how-to-use-clo3d-for-beginners`

确认：

- 路由没有 404
- 页面标题正确变化
- 页面内容不是占位或完全重复

## 4. Search Console 上线动作

### 4.1 首次提交

上线后立即做：

1. 验证站点
2. 提交 sitemap
3. 提交以下重点 URL 的索引请求

优先提交：

- 首页
- `/resources`
- `/resources/clo3d-templates`
- `/resources/clo3d-templates/t-shirts`
- `/resources/zprj-downloads`
- `/blog/how-to-use-clo3d-for-beginners`

### 4.2 索引请求优先级

如果不想提交太多，优先级按这个顺序：

1. 首页
2. 资源总页
3. 一级资源页
4. 博客页
5. 长尾分类页
6. 模板详情页

## 5. 部署后页面源码检查清单

对每类页面都检查一次。

### 首页

确认：

- title 包含 `Online 3D Clothing Design`
- description 包含 `CLO3D templates` 或 `ZPRJ resources`
- 有指向资源页和模板页的内链

### 资源目录页

确认：

- 有资源分类入口
- 有真实正文
- 有长尾子页入口

### 长尾分类页

确认：

- 有真实模板卡片
- 有 FAQ
- 有结构化数据
- 有返回父页的路径

### 博客页

确认：

- 有文章目录页
- 文章中有资源页内链
- 文章不是只有几行字

## 6. 首周排查清单

### 第 1 天

- 确认 sitemap 成功提交
- 抽查 5 到 10 个 URL
- 确认没有明显 404

### 第 3 天

- 用 Search Console 看 URL Inspection
- 看是否能抓取到新页面
- 检查是否出现 canonical 异常

### 第 7 天

- 看 `Page indexing`
- 看是否出现 impressions
- 看是否有 `Crawled - currently not indexed`

## 7. 常见部署问题

### 7.1 `sitemap.xml` 可访问但页面不收录

常见原因：

- 页面太新
- 内容太薄
- 站点信号太弱
- 内链还不够

处理：

- 手动提交重点 URL
- 扩写正文
- 增加内链

### 7.2 页面能打开但标题不对

常见原因：

- 路由 SEO 配置未生效
- 构建缓存未刷新
- 部署的不是最新版本

处理：

- 重新构建
- 清 CDN / 反向代理缓存
- 确认部署版本正确

### 7.3 `robots.txt` 或 `sitemap.xml` 404

常见原因：

- 静态资源目录未被正确部署
- Nginx / Caddy 配置未放行

处理：

- 确认 `public` 文件已进入构建产物
- 确认服务器能直接返回静态文件

### 7.4 新页面跳转到首页

常见原因：

- 路由未加入前端
- 反向代理配置错误
- 构建版本落后

处理：

- 检查路由文件
- 检查部署日志
- 重新构建并发布

## 8. 上线后建议保存的证据

建议你把这些截图或记录保存下来：

- Search Console 的 sitemap 提交成功页面
- 重点 URL 的 `Request Indexing` 提交记录
- `robots.txt` 页面截图
- `sitemap.xml` 页面截图
- 首页和资源页的源码截图

以后查问题时会很有用。

## 9. 最小上线成功标准

只要满足以下条件，就算 SEO 层面的“第一阶段上线成功”：

- 首页、资源页、博客页可访问
- `robots.txt` 正常
- `sitemap.xml` 正常
- Search Console 成功提交 sitemap
- 至少一批重点 URL 已请求索引
- 页面 metadata 正常

## 10. 当前项目建议的上线顺序

建议按这个顺序推进：

1. 部署最新代码
2. 验证首页和资源页
3. 验证 sitemap 和 robots
4. 提交 Search Console
5. 请求索引重点 URL
6. 一周后看收录和 impressions

## 11. 当前项目建议优先验证的 URL

- `https://www.cloz-design.com/`
- `https://www.cloz-design.com/resources`
- `https://www.cloz-design.com/resources/clo3d-templates`
- `https://www.cloz-design.com/resources/clo3d-templates/t-shirts`
- `https://www.cloz-design.com/resources/zprj-downloads`
- `https://www.cloz-design.com/blog`
- `https://www.cloz-design.com/blog/how-to-use-clo3d-for-beginners`

这几个 URL 是当前最值得优先送进 Google 的页面。

