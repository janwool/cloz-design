# Cloz Design - 3D服装展示+营销SaaS平台 需求文档

> 版本: v0.2 | 更新时间: 2026-03-23 | 状态: 需求梳理阶段

---

## 1. 产品定位

**一句话定位**: 面向全球市场的低门槛3D服装展示与营销SaaS平台，通过模板化操作让服装从业者无需专业建模能力即可生成高质量3D服装展示内容。

**核心差异化**:
- **低门槛模板化操作** — 对标Canva的使用体验，而非CLO3D的专业门槛
- **2D刀版编辑器 + 实时3D预览** — 用户在熟悉的2D刀版视图上编辑设计，实时同步到3D视图
- **营销导向** — 不止于设计工具，直接输出电商可用的产品图/视频/3D展示内容

**产品形态**: 纯Web应用（浏览器内完成所有操作，无需安装）

---

## 2. 目标用户

| 用户群体 | 核心诉求 | 使用场景 |
|---------|---------|---------|
| 服装品牌/设计师 | 快速将设计方案3D可视化，用于提案和展示 | 设计预览、客户提案、Lookbook制作 |
| 服装制造商/工厂 | 生产前3D预览确认，减少打样成本 | 打样替代、生产确认、客户沟通 |
| 电商卖家 | 低成本生成高质量产品展示内容 | 产品图拍摄替代、商品详情页 |
| 服装设计学生/爱好者 | 学习和练习服装设计的低门槛工具 | 作品创作、作品集展示 |

**目标市场**: 全球（欧美优先，同时覆盖亚太、中东/非洲）

---

## 3. 核心功能模块

### 3.1 模板与服装库

- **基础服装品类模板**: 覆盖主流品类
  - 上装: T恤、衬衫、卫衣、外套/夹克、西装等
  - 下装: 裤子、短裤、裙子等
  - 连体: 连衣裙、连体衣等
  - 其他: 按需扩展（运动装、内衣、泳装等）
- **面料材质库**: 提供真实面料质感模拟
  - 棉、丝绸、牛仔布、针织、皮革、雪纺等
  - 支持面料物理属性参数（垂坠感、光泽度、厚度等）
  - 可扩展，后续支持面料供应商入驻

### 3.2 2D刀版编辑器（核心功能）

**工作流**: 用户选择服装模板 → 在2D展开刀版视图上编辑设计 → 实时同步到3D预览

- **编辑能力**:
  - 在展开的刀版上绘制/编辑图案
  - 拖拽上传图案/Logo/印花并定位
  - 配色方案编辑（整体/分区域）
  - 面料材质选择和切换
  - 缝线、拉链、纽扣等辅料编辑
- **实时3D预览**:
  - 2D编辑操作实时反映到3D视图
  - 3D视图支持自由旋转、缩放
  - 多角度预设视角快速切换

### 3.3 3D展示引擎

- **渲染能力**:
  - WebGL/WebGPU 实时渲染
  - PBR材质渲染（物理真实感）
  - 环境光照和阴影
  - 面料物理模拟（褶皱、垂坠）
- **交互能力**:
  - 360度自由旋转查看
  - 缩放和平移
  - 细节放大查看

### 3.4 虚拟试穿与模特展示

- **预设模特库**: 多种体型/肤色/姿势的虚拟模特
- **AI真人照片试穿**: 用户上传真人照片，AI生成穿着效果
- **可调参数人体模型**: 身高、体重、三围等参数可调
- 支持多模特同时展示（系列搭配展示）

### 3.5 导出与输出

- **高清产品图片**:
  - 多角度产品图导出（PNG/JPG）
  - 可配置背景（纯色、场景、透明）
  - 电商平台规格适配（Amazon/Shopify等尺寸要求）
- **产品视频**:
  - 360度旋转展示视频
  - 模特走秀/展示动画视频
  - 可配置分辨率和时长
- **可嵌入3D Viewer**:
  - 生成embed代码，嵌入任意网站
  - 轻量级3D查看器组件
  - 支持自定义样式和交互配置
  - （后续可扩展Shopify/WooCommerce等平台集成）

### 3.6 AI辅助功能

- 智能配色建议（基于色彩理论和流行趋势）
- AI图案/印花生成
- 设计趋势推荐
- 后续可扩展: 文字描述生成设计、风格迁移等

### 3.7 数据分析面板

- 用户设计作品的访问量统计
- 3D Viewer嵌入后的访客分析
- 转化率跟踪（查看→导出→嵌入等漏斗）
- 使用量统计（渲染次数、导出次数、存储用量等）

---

## 4. 用户体系

### 4.1 认证与账户安全

- **注册方式**:
  - 邮箱 + 密码注册
  - 第三方 OAuth: Google, Apple, GitHub
- **登录**:
  - 邮箱密码登录
  - OAuth 一键登录
  - Remember me / 持久会话
- **账户安全**:
  - 邮箱验证（注册后发送验证邮件）
  - 忘记密码 / 密码重置（邮件链接）
  - 修改密码
  - 两步验证 (2FA)（TOTP，如Google Authenticator）
  - 登录设备管理 / 会话管理（查看活跃会话、远程登出）
  - 账户锁定（连续登录失败后临时锁定）
- **账户管理**:
  - 个人资料编辑（头像、昵称、简介等）
  - 邮箱变更（需验证）
  - 账户注销/删除（GDPR right to be forgotten，数据清理）
  - 账户数据导出（GDPR data portability）

### 4.2 个人工作区

- **Dashboard 首页**:
  - 最近编辑的项目
  - 快捷操作入口（新建项目、从模板创建）
  - 用量概览（配额使用进度）
  - 通知/消息提醒
- **项目管理**:
  - 项目 CRUD（创建、重命名、删除）
  - 文件夹/分组管理
  - 搜索与筛选（按名称、日期、品类等）
  - 排序（最近编辑、创建时间、名称）
  - 项目复制/克隆
  - 批量操作（批量删除、批量移动）
  - 回收站（误删恢复，30天自动清理）
- **版本历史**:
  - 设计稿自动保存（间隔可配置）
  - 历史版本列表及预览
  - 版本回退 / 恢复到指定版本
  - 手动保存版本快照（带备注）
- **资产管理**:
  - 用户上传素材管理（图案、Logo、图片等）
  - 素材分类/标签
  - 存储用量统计
  - 上传文件格式和大小限制

### 4.3 权限模型（V1简化版）

- V1阶段只做个人账户
- 后续版本可扩展团队/企业账户、多角色权限

---

## 5. 商业模式

**模式**: 订阅制 + 按量付费（混合模式，参考Canva）

### 5.1 套餐规划（建议）

| 套餐 | 定位 | 核心权益 |
|------|------|---------|
| Free | 引流试用 | 有限模板、水印导出、基础分辨率、3个项目 |
| Pro | 个人用户 | 全部模板、无水印高清导出、AI功能、3D Viewer、无限项目 |
| Business | 商业用户 | Pro全部 + 更高用量、API访问、优先渲染、数据分析、白标3D Viewer |

### 5.2 按量计费项

- 高清渲染/导出次数（超出套餐额度后按量计费）
- 视频导出（按时长/分辨率计费）
- AI功能调用次数
- 存储空间

### 5.3 支付与订阅管理

- **支付渠道**: Stripe（国际信用卡/借记卡）
- **货币**: USD为主，支持多币种展示
- 支持月付/年付（年付折扣）
- **订阅管理**:
  - 套餐升级/降级（即时生效/下个账期生效）
  - 取消订阅（保留账户数据至账期结束）
  - 续费提醒（到期前邮件通知）
  - 付款失败处理（Grace period + 重试 + 降级通知）
- **账单中心**:
  - 历史账单/发票列表
  - 发票下载（PDF）
  - 支付方式管理（添加/更换/删除信用卡）
  - 退款政策说明
- **优惠与促销**:
  - 优惠券/折扣码
  - 首次订阅折扣
  - 年付折扣

---

## 6. 营销网站（Marketing Site）

### 6.1 页面结构

- **首页 (Landing Page)**:
  - Hero区: 核心价值主张 + CTA按钮
  - 产品功能亮点展示（2D编辑→3D预览流程动画）
  - 客户案例/展示墙
  - 用户评价/Testimonials
  - CTA行动号召（免费试用）
- **功能介绍页 (Features)**:
  - 各核心功能模块详细介绍
  - 交互演示/GIF/视频
  - 功能对比表（Free vs Pro vs Business）
- **定价页 (Pricing)**:
  - 套餐对比表
  - FAQ（常见定价问题）
  - 年付/月付切换
  - CTA按钮
- **案例展示页 (Use Cases / Gallery)**:
  - 不同行业/场景的使用案例
  - 用户作品展示墙
- **关于我们 (About)**:
  - 团队介绍
  - 品牌故事/愿景
  - 联系方式
- **博客 (Blog)**:
  - 文章列表（分类 + 标签）
  - 文章详情页
  - SEO优化（结构化数据、OG标签）
  - 社交分享按钮
  - RSS订阅

### 6.2 SEO与增长

- **SEO基础**:
  - 语义化HTML + 结构化数据 (JSON-LD)
  - Sitemap.xml 自动生成
  - Robots.txt
  - Meta标签管理（title / description / OG / Twitter Card）
  - 图片Alt标签、WebP格式优化
  - 页面性能优化（Core Web Vitals）
- **增长工具**:
  - Google Analytics / Mixpanel 集成
  - UTM参数跟踪
  - A/B测试基础设施
  - 社交媒体分享（生成分享卡片）

---

## 7. 通知系统

### 7.1 邮件通知（Transactional Email）

- **账户相关**:
  - 注册欢迎邮件
  - 邮箱验证
  - 密码重置
  - 账户安全提醒（异常登录、密码变更）
- **订阅相关**:
  - 付款成功确认
  - 付款失败提醒
  - 续费提醒（到期前7天/3天/1天）
  - 套餐变更确认
  - 发票/收据
- **产品相关**:
  - 导出完成通知（视频等异步任务）
  - 存储空间即将满通知
  - 用量即将达到上限通知
- **营销邮件**:
  - 新功能发布通知（Changelog digest）
  - 产品使用技巧
  - 新模板/素材上新通知
  - 用户可选择退订

### 7.2 站内通知（In-App Notification）

- 通知中心（铃铛图标 + 未读数）
- 通知列表（按时间排序、已读/未读标记）
- 通知类型: 系统公告、导出完成、用量提醒等
- 标记已读 / 全部已读
- 通知偏好设置（用户可选择接收哪些类型）

---

## 8. 帮助与支持

### 8.1 帮助中心 (Help Center / Knowledge Base)

- 分类文章列表（入门指南、功能教程、常见问题等）
- 文章搜索
- 文章内步骤截图/视频教程
- 多语言支持

### 8.2 产品内引导

- **新用户引导 (Onboarding)**:
  - 注册后引导流程（选择角色/用途 → 推荐模板 → 快速体验）
  - 产品功能引导 Tour（Tooltip逐步引导）
  - 示例项目/模板快速开始
- **上下文帮助**:
  - 编辑器内工具提示 (Tooltip)
  - 功能点旁的"了解更多"链接
  - 快捷键提示面板
  - 空状态引导（无项目时引导创建）

### 8.3 客户支持

- **在线客服**:
  - 在线聊天（集成 Intercom / Crisp / Zendesk Chat）
  - 工作时间/离线留言
- **工单系统**:
  - 提交问题工单（分类 + 附件）
  - 工单状态跟踪
  - 邮件回复同步
- **社区/反馈**:
  - Feature Request 投票板（集成 Canny / ProductBoard）
  - Bug反馈入口
  - 社交媒体链接（Twitter/X、Discord、YouTube）

---

## 9. 法务与合规页面

- **Terms of Service（服务条款）**
- **Privacy Policy（隐私政策）**: GDPR / CCPA合规
- **Cookie Policy（Cookie政策）**
- **Cookie Consent Banner**: 首次访问弹出，符合GDPR要求
- **Acceptable Use Policy（合理使用政策）**
- **Refund Policy（退款政策）**
- **DPA (Data Processing Agreement)**: 企业客户需要
- **版权/DMCA**: 用户上传内容的版权声明和侵权处理流程

---

## 10. 分享与协作（基础版）

- **设计分享**:
  - 生成分享链接（可设置有效期）
  - 公开/私密/密码保护 三种可见性
  - 分享页面展示3D预览（无需登录即可查看）
  - 社交媒体一键分享
- **后续扩展**:
  - 评论/批注功能
  - 多人协作编辑
  - 团队工作区

---

## 11. 管理后台 (Admin Panel)

### 11.1 用户管理

- 用户列表（搜索、筛选、排序）
- 用户详情查看（注册信息、订阅状态、用量、项目数）
- 用户封禁/解封
- 手动调整用户套餐/配额

### 11.2 内容管理

- 模板管理（上传、编辑、上下架、排序）
- 面料材质管理
- 素材库管理（预设图案、背景等）
- 分类/标签管理
- 首页/Banner内容配置

### 11.3 订单与财务

- 订阅订单列表
- 退款处理
- 收入统计（MRR、ARR、Churn Rate等）
- 优惠券管理（创建/发放/停用）

### 11.4 系统运营

- 系统公告管理
- 数据看板（DAU/MAU、注册转化、付费转化、留存率等）
- 导出任务队列监控
- 异常日志查看
- Feature Flag管理

---

## 12. 开发者功能（Business套餐）

### 12.1 API

- RESTful API（项目管理、渲染触发、资产管理等）
- API Key管理（创建、吊销、权限范围设置）
- API调用量统计
- 请求频率限制（按套餐）

### 12.2 Webhooks

- 事件订阅（导出完成、订阅变更等）
- Webhook URL配置
- 重试机制和日志

### 12.3 API文档

- 交互式API文档（Swagger/OpenAPI）
- 代码示例（cURL、JavaScript、Python）
- SDK（后续可扩展）

---

## 13. 国际化

- **默认语言**: English
- **多语言支持**:
  - 第一批: 英语、日语、韩语
  - 第二批: 法语、德语、西班牙语、阿拉伯语
  - 框架层面做好i18n基础设施，便于后续扩展
- **本地化考量**:
  - RTL布局支持（阿拉伯语）
  - 时区/日期格式
  - 尺码体系（US/UK/EU/Asian）
  - 货币格式展示

---

## 14. 非功能需求

### 14.1 性能

- 3D渲染帧率 ≥ 30fps（中等复杂度服装）
- 2D→3D同步延迟 < 500ms
- 首屏加载 < 3s（核心资产懒加载）
- 高清图片导出 < 30s
- 视频导出支持异步队列
- API响应时间 P95 < 200ms

### 14.2 可用性与可靠性

- SLA 目标: 99.9% uptime
- 状态页 (Status Page): 实时展示各服务状态
- 计划维护通知机制
- 数据备份策略（每日自动备份、异地容灾）
- 故障自动告警（PagerDuty / OpsGenie）

### 14.3 兼容性

- 浏览器: Chrome 90+, Safari 15+, Firefox 90+, Edge 90+
- WebGL 2.0 / WebGPU 支持检测和降级方案
- 最低分辨率: 1280x720
- 触控设备基础支持（平板浏览/查看）
- 营销页面移动端响应式

### 14.4 安全

- HTTPS全站
- OAuth 2.0 / JWT认证
- 2FA支持
- 用户设计资产加密存储
- GDPR / CCPA合规
- OWASP Top 10防护（XSS、CSRF、SQL注入等）
- Rate limiting / DDoS防护（Cloudflare）
- 安全审计日志（管理员操作记录）
- 文件上传安全校验（类型、大小、恶意文件检测）
- CSP (Content Security Policy) 配置

### 14.5 可观测性

- 错误追踪（Sentry）
- 应用性能监控 (APM)
- 日志聚合（ELK / Datadog）
- 用户行为分析（Mixpanel / Amplitude）
- Uptime监控

### 14.6 数据分析与埋点 (Google Tag Manager + GA4)

#### 14.6.1 数据埋点架构

**技术栈**: Google Tag Manager (GTM) + Google Analytics 4 (GA4) + 自定义数据层 (Data Layer)

**实施方式**:
```javascript
// 数据层推送示例
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
  event: 'custom_event_name',
  event_category: 'user_action',
  event_action: 'click',
  event_label: 'template_select',
  user_properties: {
    user_id: 'user_123',
    subscription_tier: 'pro',
    signup_date: '2026-01-15'
  },
  template_properties: {
    template_id: 'tpl_456',
    template_category: 't-shirts',
    template_price_tier: 'free'
  }
});
```

#### 14.6.2 埋点事件分类

**A. 页面浏览事件 (Page Views)**

| 事件名称 | 触发时机 | 自定义参数 |
|---------|---------|-----------|
| `page_view` | 所有页面加载 | `page_type`, `page_category`, `template_id` (详情页) |
| `landing_page_view` | 首页访问 | `referrer_source`, `utm_campaign` |
| `template_list_view` | 模板库页 | `category_filter`, `sort_by`, `page_number` |
| `editor_page_view` | 编辑器页 | `template_id`, `project_id`, `user_tier` |
| `pricing_page_view` | 定价页 | `referrer_page`, `test_variant` |

**B. 用户交互事件 (User Engagement)**

| 事件名称 | 触发时机 | 业务价值 |
|---------|---------|---------|
| `template_click` | 点击模板卡片 | 分析热门模板 |
| `template_preview_start` | 开始预览3D模型 | 衡量内容吸引力 |
| `template_preview_duration` | 预览时长 | 优化模板展示 |
| `category_filter_click` | 点击分类筛选 | 了解用户偏好 |
| `search_query` | 执行搜索 | 搜索需求分析 |
| `video_play` | 播放介绍视频 | 内容营销效果 |
| `faq_expand` | 展开FAQ | 用户疑虑分析 |

**C. 编辑器核心事件 (Editor Core)**

| 事件名称 | 触发时机 | 关键指标 |
|---------|---------|---------|
| `editor_tool_select` | 选择工具 | 工具使用频率 |
| `editor_pattern_upload` | 上传图案 | 用户创作行为 |
| `editor_color_change` | 修改配色 | 设计深度 |
| `editor_material_change` | 切换面料 | 高级功能使用 |
| `editor_3d_preview_toggle` | 切换3D预览 | 功能采用率 |
| `editor_zoom` | 缩放画布 | 操作精细度 |
| `editor_undo_redo` | 撤销/重做 | 设计迭代次数 |
| `editor_save` | 保存项目 | 项目留存率 |
| `editor_session_duration` | 编辑会话时长 | 产品粘性 |

**D. 导出与输出事件 (Export & Output)**

| 事件名称 | 触发时机 | 转化漏斗 |
|---------|---------|---------|
| `export_initiated` | 点击导出按钮 | 导出意愿 |
| `export_format_selected` | 选择格式 | 格式偏好 |
| `export_quality_selected` | 选择质量 | 付费意愿指标 |
| `export_success` | 导出成功 | 核心转化 |
| `export_failed` | 导出失败 | 问题诊断 |
| `export_download` | 下载文件 | 最终转化 |
| `embed_code_copied` | 复制嵌入代码 | 分享行为 |

**E. 用户认证事件 (Authentication)**

| 事件名称 | 触发时机 | 漏斗分析 |
|---------|---------|---------|
| `signup_started` | 点击注册 | 注册漏斗起点 |
| `signup_method_selected` | 选择注册方式 | 渠道偏好 |
| `signup_completed` | 完成注册 | 注册转化 |
| `signup_abandoned` | 放弃注册 | 流失点分析 |
| `login_success` | 登录成功 | 活跃用户 |
| `login_failed` | 登录失败 | 体验问题 |
| `password_reset` | 重置密码 | 账户恢复 |
| `oauth_connected` | 绑定第三方 | 账户安全 |

**F. 订阅与支付事件 (Subscription & Payment)**

| 事件名称 | 触发时机 | 收入分析 |
|---------|---------|---------|
| `pricing_plan_view` | 查看套餐详情 | 购买意向 |
| `plan_selected` | 选择套餐 | 套餐偏好 |
| `checkout_started` | 进入结账 | 购买漏斗 |
| `payment_info_entered` | 填写支付信息 | 完成度 |
| `purchase_completed` | 完成购买 | 核心收入事件 |
| `purchase_failed` | 支付失败 | 支付问题 |
| `subscription_upgraded` | 升级套餐 | 增值销售 |
| `subscription_downgraded` | 降级套餐 | 流失预警 |
| `subscription_canceled` | 取消订阅 | 流失分析 |
| `refund_requested` | 申请退款 | 满意度 |

**G. 项目与资产管理事件 (Project & Asset)**

| 事件名称 | 触发时机 | 留存分析 |
|---------|---------|---------|
| `project_created` | 创建项目 | 激活行为 |
| `project_opened` | 打开项目 | 回访指标 |
| `project_duplicated` | 复制项目 | 模板复用 |
| `project_deleted` | 删除项目 | 清理行为 |
| `asset_uploaded` | 上传素材 | UGC内容 |
| `folder_created` | 创建文件夹 | 组织行为 |

#### 14.6.3 用户属性 (User Properties)

**自动收集属性**:
- `user_id` - 用户唯一标识
- `first_visit_date` - 首次访问日期
- `signup_date` - 注册日期
- `subscription_tier` - 订阅等级 (free/pro/business)
- `subscription_status` - 订阅状态
- `days_since_signup` - 注册天数
- `total_projects` - 项目总数
- `total_exports` - 导出总数
- `last_active_date` - 最后活跃日期
- `acquisition_channel` - 获客渠道

**自定义属性**:
- `user_type` - 用户类型 (designer/manufacturer/seller/student)
- `primary_use_case` - 主要使用场景
- `preferred_categories` - 偏好服装品类
- `avg_session_duration` - 平均会话时长
- `feature_adoption_score` - 功能采用评分

#### 14.6.4 转化漏斗设计

**漏斗 1: 注册转化漏斗**
```
Landing Page View → Signup Started → Signup Completed → First Project Created
     100%                15%              60%                 40%
```

**漏斗 2: 首次付费转化漏斗 (Free → Pro)**
```
Free User → Template Preview → Editor Used → Export Attempted → Pricing Viewed → Purchase Completed
  100%           45%              30%             20%              10%                3%
```

**漏斗 3: 项目完成漏斗**
```
Project Created → Editor Opened → Design Saved → Export Initiated → Export Success
    100%              80%             60%             40%                35%
```

**漏斗 4: 留存漏斗 (Cohort Analysis)**
```
Week 0 Signup → Week 1 Active → Week 2 Active → Week 4 Active → Week 8 Active
    100%            45%             35%             25%            18%
```

#### 14.6.5 关键指标 (KPIs) 与报表

**增长指标 (Growth Metrics)**:
| 指标 | 计算公式 | 目标值 |
|------|---------|--------|
| 注册转化率 | 注册数 / 访客数 | > 8% |
| 付费转化率 | 付费用户数 / 注册用户数 | > 5% |
| 月活跃用户 (MAU) | 月活跃用户数 | 增长 20%/月 |
| 用户获取成本 (CAC) | 营销支出 / 新用户数 | < $50 |

**参与度指标 (Engagement Metrics)**:
| 指标 | 计算公式 | 目标值 |
|------|---------|--------|
| 平均会话时长 | 总会话时长 / 会话数 | > 10分钟 |
| 每次会话项目数 | 项目创建数 / 会话数 | > 1.5 |
| 功能采用率 | 使用高级功能用户数 / 总用户数 | > 30% |
| 3D预览使用率 | 使用3D预览项目数 / 总项目数 | > 70% |

**留存指标 (Retention Metrics)**:
| 指标 | 计算公式 | 目标值 |
|------|---------|--------|
| 次日留存率 | Day 1 活跃 / 新注册 | > 40% |
| 7日留存率 | Day 7 活跃 / 新注册 | > 25% |
| 月留存率 | Day 30 活跃 / 新注册 | > 15% |
| 订阅续费率 | 续费用户数 / 到期用户数 | > 85% |

**收入指标 (Revenue Metrics)**:
| 指标 | 计算公式 | 目标值 |
|------|---------|--------|
| 月度经常性收入 (MRR) | 月订阅收入总和 | 增长 15%/月 |
| 平均每用户收入 (ARPU) | MRR / 付费用户数 | > $25 |
| 客户终身价值 (LTV) | ARPU × 平均订阅月数 | > $300 |
| LTV/CAC 比率 | LTV / CAC | > 3:1 |

#### 14.6.6 受众群体细分 (Audiences)

**高价值用户 (High-Value Users)**:
- 条件: 订阅 Pro/Business + 月导出 > 10次 + 会话时长 > 20分钟
- 用途: 定向推送高级功能、推荐计划

**流失风险用户 (At-Risk Users)**:
- 条件: 7天未活跃 + 曾创建项目 + 免费用户
- 用途: 触发再激活邮件、提供限时优惠

**新用户激活 (New User Activation)**:
- 条件: 注册 < 7天 + 未创建项目
- 用途: 引导教程、新手模板推荐

**付费意向用户 (Purchase Intent)**:
- 条件: 预览Pro模板 > 3次 + 尝试导出高清 + 访问定价页
- 用途: 限时折扣、销售跟进

#### 14.6.7 实验与A/B测试 (Experiments)

**测试 1: 首页Hero区CTA文案**
- 对照组: "Start Designing Free"
- 实验组: "Create Your First 3D Design"
- 指标: 点击率、注册转化率

**测试 2: 定价页套餐展示顺序**
- 对照组: Free → Pro → Business
- 实验组: Pro → Business → Free (Pro突出)
- 指标: 套餐选择率、付费转化率

**测试 3: 编辑器导出按钮位置**
- 对照组: 顶部工具栏
- 实验组: 右侧面板固定
- 指标: 导出发起率、导出完成率

**测试 4: 模板预览自动播放**
- 对照组: 点击播放3D预览
- 实验组: 悬停自动播放3D预览
- 指标: 预览率、模板选择率

#### 14.6.8 隐私与合规

**数据收集原则**:
- 仅收集业务必需的用户行为数据
- 不收集敏感个人信息 (密码、支付卡号)
- 用户ID采用假名化处理
- 遵守 GDPR/CCPA 数据主体权利 (访问、删除、可携带)

**Cookie 同意管理**:
- 首次访问显示 Cookie Consent Banner
- 区分必要/分析/营销 Cookie
- 用户可随时修改同意偏好
- 不同意分析 Cookie 时禁用 GTM

**数据保留政策**:
- GA4 原始数据保留: 14个月
- 用户级数据: 账户删除时清除
- 聚合报表数据: 无限期保留

### 14.6 可扩展性

- 微服务架构或模块化单体
- 渲染服务可独立扩缩容
- CDN加速静态资源和3D资产分发
- 数据库读写分离（按需）
- 异步任务队列（渲染、视频导出）

---

## 15. Changelog与产品更新

- **What's New / Changelog页面**:
  - 按版本展示更新内容
  - 分类标签（新功能、改进、修复）
  - 产品内弹窗/角标提示新功能
- **Product Roadmap（可选公开）**:
  - 公开路线图展示即将推出的功能
  - 用户投票影响优先级

---

## 16. 待确认/后续迭代事项

- [ ] 服装模板的具体品类清单和优先级
- [ ] 面料材质库的初始数量和来源
- [ ] 虚拟模特的具体规格和数量
- [ ] AI功能的具体技术方案和供应商选择
- [ ] 视频导出的具体规格定义
- [ ] 3D Viewer embed的具体交互规范
- [ ] 定价策略的具体数字
- [ ] 数据分析面板的具体指标定义
- [ ] 电商平台集成的优先级和时间线
- [ ] 团队/企业账户功能的规划时间
- [ ] 帮助中心文章的内容规划
- [ ] 客服工具选型（Intercom vs Crisp vs Zendesk）
- [ ] 邮件服务商选型（SendGrid vs SES vs Postmark）
- [ ] Feature Request工具选型（Canny vs ProductBoard）
- [ ] 管理后台的技术选型（自建 vs 现成方案）
- [ ] API的具体接口范围定义

---

## 17. 竞品参考

| 竞品 | 类型 | 我们的差异 |
|------|------|-----------|
| CLO3D / Style3D | 专业3D服装设计软件 | 我们门槛更低，模板化操作，无需专业建模 |
| Browzwear | 企业级3D解决方案 | 我们是SaaS模式，定价更亲民，面向更广用户群 |
| Canva | 通用设计平台 | 我们专注3D服装垂直领域，专业度更高 |
| Pacdora | 3D包装设计平台 | 同类模式但不同垂直领域（包装 vs 服装） |

---

*本文档将随需求迭代持续更新。*
