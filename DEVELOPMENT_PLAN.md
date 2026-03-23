# Cloz Design - 开发计划 (Development Roadmap)

> 版本: v1.0 | 创建时间: 2026-03-23 | 预计周期: 24周

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈](#2-技术栈)
3. [开发阶段总览](#3-开发阶段总览)
4. [Phase 1: 核心基础设施搭建](#phase-1-核心基础设施搭建-week-1-2)
5. [Phase 2: 用户认证与账户系统](#phase-2-用户认证与账户系统-week-3-4)
6. [Phase 3: 模板库与服装库](#phase-3-模板库与服装库-week-5-6)
7. [Phase 4: 2D刀版编辑器核心](#phase-4-2d刀版编辑器核心-week-7-10)
8. [Phase 5: 3D展示引擎](#phase-5-3d展示引擎-week-11-13)
9. [Phase 6: 导出与输出系统](#phase-6-导出与输出系统-week-14-15)
10. [Phase 7: 订阅与支付系统](#phase-7-订阅与支付系统-week-16-17)
11. [Phase 8: 营销网站完善](#phase-8-营销网站完善-week-18-19)
12. [Phase 9: 管理后台](#phase-9-管理后台-week-20-21)
13. [Phase 10: 国际化与优化](#phase-10-国际化与优化-week-22-24)
14. [技术架构图](#技术架构图)
15. [数据库模型](#数据库模型)
16. [开发优先级建议](#开发优先级建议)

---

## 1. 项目概述

**产品定位**: 面向全球市场的低门槛3D服装展示与营销SaaS平台

**核心差异化**:
- 低门槛模板化操作 — 对标Canva的使用体验
- 2D刀版编辑器 + 实时3D预览
- 营销导向 — 直接输出电商可用的产品图/视频/3D展示内容

**目标用户**: 服装品牌/设计师、服装制造商、电商卖家、服装设计学生

---

## 2. 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | Vue 3 + TypeScript + Vite + Pinia |
| **后端** | Node.js + Express + TypeScript |
| **数据库** | MongoDB (Mongoose) |
| **3D渲染** | Three.js + WebGL |
| **文件存储** | AWS S3 / 阿里云 OSS |
| **任务队列** | Redis + Bull Queue |
| **构建工具** | Turborepo (Monorepo) |
| **部署** | Docker + Kubernetes |

---

## 3. 开发阶段总览

| 阶段 | 名称 | 周期 | 优先级 | 状态 |
|------|------|------|--------|------|
| Phase 1 | 核心基础设施搭建 | Week 1-2 | 🔴 高 | 待开始 |
| Phase 2 | 用户认证与账户系统 | Week 3-4 | 🔴 高 | 待开始 |
| Phase 3 | 模板库与服装库 | Week 5-6 | 🔴 高 | 待开始 |
| Phase 4 | 2D刀版编辑器核心 | Week 7-10 | 🔴 高 | 待开始 |
| Phase 5 | 3D展示引擎 | Week 11-13 | 🔴 高 | 待开始 |
| Phase 6 | 导出与输出系统 | Week 14-15 | 🔴 高 | 待开始 |
| Phase 7 | 订阅与支付系统 | Week 16-17 | 🟡 中 | 待开始 |
| Phase 8 | 营销网站完善 | Week 18-19 | 🟡 中 | 待开始 |
| Phase 9 | 管理后台 | Week 20-21 | 🟡 中 | 待开始 |
| Phase 10 | 国际化与优化 | Week 22-24 | 🟢 低 | 待开始 |

---

## Phase 1: 核心基础设施搭建 (Week 1-2)

### 项目目录结构

```
cloz-design/
├── apps/
│   ├── web/              # Vue3 前端应用
│   ├── api/              # Express API 服务
│   └── admin/            # 管理后台
├── packages/
│   ├── shared/           # 共享类型和工具
│   ├── ui-components/    # 组件库
│   └── 3d-engine/        # 3D 渲染引擎封装
├── infrastructure/
│   ├── docker/           # Docker 配置
│   ├── k8s/              # Kubernetes 配置
│   └── terraform/        # 基础设施即代码
└── docs/                 # 文档
```

### 任务清单

- [ ] 1.1 初始化 monorepo 项目结构 (Turborepo)
- [ ] 1.2 配置开发环境 (ESLint, Prettier, Husky)
- [ ] 1.3 搭建 MongoDB 数据库和基础模型
- [ ] 1.4 配置 CI/CD 流水线 (GitHub Actions)
- [ ] 1.5 部署开发环境 (Docker Compose)
- [ ] 1.6 配置日志和监控系统 (Sentry, Datadog)
- [ ] 1.7 **配置 Google Tag Manager 和 GA4**
  - [ ] 1.7.1 创建 GTM 账户和容器
  - [ ] 1.7.2 创建 GA4 数据流
  - [ ] 1.7.3 部署 GTM 代码到所有页面
  - [ ] 1.7.4 配置基础页面浏览追踪
  - [ ] 1.7.5 设置跨域追踪 (如有需要)

---

## Phase 2: 用户认证与账户系统 (Week 3-4)

### 数据库模型

```typescript
// User Model
interface IUser {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  profile: {
    firstName: string;
    lastName: string;
    avatar: string;
    company?: string;
  };
  subscription: {
    plan: 'free' | 'pro' | 'business';
    status: 'active' | 'canceled' | 'past_due';
    currentPeriodEnd: Date;
  };
  oauth: {
    google?: { id: string; email: string };
    apple?: { id: string; email: string };
  };
  security: {
    twoFactorEnabled: boolean;
    twoFactorSecret?: string;
    emailVerified: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### 任务清单

- [ ] 2.1 邮箱注册/登录 API
- [ ] 2.2 OAuth 集成 (Google, Apple)
- [ ] 2.3 JWT 认证中间件
- [ ] 2.4 邮箱验证流程
- [ ] 2.5 密码重置功能
- [ ] 2.6 2FA (TOTP) 实现
- [ ] 2.7 登录设备管理
- [ ] 2.8 前端 Auth 页面 (更新现有 auth.html)
- [ ] 2.9 用户设置页面 (更新现有 settings.html)
- [ ] 2.10 **埋点: 用户认证事件**
  - [ ] 2.10.1 `signup_started` - 点击注册按钮
  - [ ] 2.10.2 `signup_method_selected` - 选择注册方式
  - [ ] 2.10.3 `signup_completed` - 完成注册
  - [ ] 2.10.4 `signup_abandoned` - 放弃注册 (页面离开)
  - [ ] 2.10.5 `login_success` - 登录成功
  - [ ] 2.10.6 `login_failed` - 登录失败
  - [ ] 2.10.7 `password_reset` - 密码重置
  - [ ] 2.10.8 设置用户属性 (user_id, signup_date, subscription_tier)

---

## Phase 3: 模板库与服装库 (Week 5-6)

### 数据库模型

```typescript
// Template Model
interface ITemplate {
  _id: ObjectId;
  name: string;
  slug: string;
  description: string;
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear';
  subcategory: string;
  thumbnail: string;
  images: string[];
  model3D: {
    obj: string;
    mtl: string;
    textures: string[];
  };
  pattern2D: {
    svg: string;
    pieces: IPatternPiece[];
  };
  defaultMaterials: string[];
  tags: string[];
  isPro: boolean;
  isNew: boolean;
  downloads: number;
  rating: number;
  createdAt: Date;
}

// Material Model
interface IMaterial {
  _id: ObjectId;
  name: string;
  type: 'cotton' | 'silk' | 'denim' | 'knit' | 'leather';
  thumbnail: string;
  pbrMaps: {
    albedo: string;
    normal: string;
    roughness: string;
    metallic?: string;
  };
  properties: {
    drape: number;
    sheen: number;
    thickness: number;
  };
}
```

### 任务清单

- [ ] 3.1 模板 CRUD API
- [ ] 3.2 面料材质库 API
- [ ] 3.3 模板分类管理
- [ ] 3.4 模板搜索和筛选
- [ ] 3.5 模板详情页 (已有 template-detail.html，接入数据)
- [ ] 3.6 模板列表页 (已有 templates.html，接入数据)
- [ ] 3.7 管理后台模板上传功能
- [ ] 3.8 **埋点: 模板库交互事件**
  - [ ] 3.8.1 `template_list_view` - 浏览模板列表页
  - [ ] 3.8.2 `template_click` - 点击模板卡片
  - [ ] 3.8.3 `template_detail_view` - 查看模板详情
  - [ ] 3.8.4 `template_preview_start` - 开始3D预览
  - [ ] 3.8.5 `template_preview_duration` - 预览时长追踪
  - [ ] 3.8.6 `category_filter_click` - 点击分类筛选
  - [ ] 3.8.7 `search_query` - 执行搜索查询
  - [ ] 3.8.8 `template_favorite` - 收藏模板

---

## Phase 4: 2D刀版编辑器核心 (Week 7-10)

### 核心功能架构

```
Editor State (Pinia Store)
├── project: IProject
├── canvas2D: {
│   activeTool: 'select' | 'brush' | 'pattern' | 'text',
│   zoom: number,
│   selectedPiece: string | null,
│   layers: ILayer[]
│}
├── design: {
│   colors: IColorScheme,
│   patterns: IPattern[],
│   textElements: ITextElement[]
│}
└── sync3D: {
   autoSync: boolean,
   lastSync: Date,
   pendingChanges: boolean
}
```

### 任务清单

- [ ] 4.1 SVG 2D 刀版渲染引擎
- [ ] 4.2 画布基础操作 (平移、缩放、选择)
- [ ] 4.3 绘图工具 (画笔、形状、橡皮擦)
- [ ] 4.4 图案上传和定位
- [ ] 4.5 配色方案编辑
- [ ] 4.6 面料材质切换
- [ ] 4.7 图层管理系统
- [ ] 4.8 撤销/重做功能
- [ ] 4.9 自动保存和历史版本
- [ ] 4.10 编辑器页面 (已有 editor.html，功能接入)
- [ ] 4.11 **埋点: 编辑器核心事件**
  - [ ] 4.11.1 `editor_page_view` - 进入编辑器
  - [ ] 4.11.2 `editor_tool_select` - 选择工具
  - [ ] 4.11.3 `editor_pattern_upload` - 上传图案
  - [ ] 4.11.4 `editor_color_change` - 修改配色
  - [ ] 4.11.5 `editor_material_change` - 切换面料
  - [ ] 4.11.6 `editor_3d_preview_toggle` - 切换3D预览
  - [ ] 4.11.7 `editor_save` - 保存项目
  - [ ] 4.11.8 `editor_session_duration` - 会话时长追踪
  - [ ] 4.11.9 `project_created` - 创建新项目
  - [ ] 4.11.10 `asset_uploaded` - 上传素材

---

## Phase 5: 3D展示引擎 (Week 11-13)

### 技术实现

```typescript
// 3D Engine Core
class Cloz3DEngine {
  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera();
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    });
    this.controls = new OrbitControls(camera, canvas);
  }
  
  async loadGarment(templateId: string): Promise<void>
  async applyDesign(designData: IDesign): Promise<void>
  setMaterial(materialId: string): void
  exportImage(options: IExportOptions): Promise<Blob>
  exportVideo(options: IVideoOptions): Promise<Blob>
}
```

### 任务清单

- [ ] 5.1 Three.js 基础场景搭建
- [ ] 5.2 OBJ/GLTF 模型加载
- [ ] 5.3 PBR 材质渲染
- [ ] 5.4 2D→3D UV 映射同步
- [ ] 5.5 实时预览更新
- [ ] 5.6 360度旋转查看
- [ ] 5.7 光照和环境设置
- [ ] 5.8 面料物理模拟 (褶皱、垂坠)
- [ ] 5.9 模特展示系统
- [ ] 5.10 AI 真人试穿集成 (可选)

---

## Phase 6: 导出与输出系统 (Week 14-15)

### 导出功能规格

| 类型 | 格式 | 分辨率 | 说明 |
|------|------|--------|------|
| 图片 | PNG/JPG | 1K/2K/4K | 透明/场景背景 |
| 视频 | MP4/WebM | 1080p/4K | 360旋转/模特展示 |
| 3D Viewer | iframe | 自适应 | 可嵌入代码 |

### 任务清单

- [ ] 6.1 高清图片导出 API
- [ ] 6.2 视频渲染队列 (Bull Queue)
- [ ] 6.3 3D Viewer 嵌入代码生成
- [ ] 6.4 导出进度通知 (WebSocket)
- [ ] 6.5 导出历史记录
- [ ] 6.6 批量导出功能
- [ ] 6.7 **埋点: 导出与输出事件**
  - [ ] 6.7.1 `export_initiated` - 点击导出按钮
  - [ ] 6.7.2 `export_format_selected` - 选择导出格式
  - [ ] 6.7.3 `export_quality_selected` - 选择导出质量
  - [ ] 6.7.4 `export_success` - 导出成功
  - [ ] 6.7.5 `export_failed` - 导出失败
  - [ ] 6.7.6 `export_download` - 下载文件
  - [ ] 6.7.7 `embed_code_copied` - 复制嵌入代码

---

## Phase 7: 订阅与支付系统 (Week 16-17)

### 套餐配置

```typescript
const PLANS = {
  free: {
    price: 0,
    features: ['3 projects', 'Basic templates', 'Watermarked export'],
    limits: { projects: 3, exports: 10 }
  },
  pro: {
    price: 19, // USD/month
    features: ['Unlimited projects', 'All templates', 'HD export', 'AI features'],
    limits: { projects: -1, exports: 100 }
  },
  business: {
    price: 49, // USD/month
    features: ['API access', 'White-label viewer', 'Analytics', 'Priority support'],
    limits: { projects: -1, exports: -1 }
  }
};
```

### 任务清单

- [ ] 7.1 Stripe 支付集成
- [ ] 7.2 订阅管理 API
- [ ] 7.3 用量统计和限制
- [ ] 7.4 账单和发票系统
- [ ] 7.5 优惠券系统
- [ ] 7.6 定价页 (已有 pricing.html，接入数据)
- [ ] 7.7 **埋点: 订阅与支付事件**
  - [ ] 7.7.1 `pricing_page_view` - 浏览定价页
  - [ ] 7.7.2 `pricing_plan_view` - 查看套餐详情
  - [ ] 7.7.3 `plan_selected` - 选择套餐
  - [ ] 7.7.4 `checkout_started` - 开始结账
  - [ ] 7.7.5 `payment_info_entered` - 填写支付信息
  - [ ] 7.7.6 `purchase_completed` - 完成购买 (核心转化)
  - [ ] 7.7.7 `purchase_failed` - 支付失败
  - [ ] 7.7.8 `subscription_upgraded` - 升级套餐
  - [ ] 7.7.9 `subscription_canceled` - 取消订阅
  - [ ] 7.7.10 更新用户属性 (subscription_tier, subscription_status)

---

## Phase 8: 营销网站完善 (Week 18-19)

### 页面清单

- [ ] 8.1 首页优化 (landing.html)
- [ ] 8.2 功能介绍页 (/features)
- [ ] 8.3 案例展示页 (/gallery)
- [ ] 8.4 博客系统 (/blog)
- [ ] 8.5 关于我们 (/about)
- [ ] 8.6 SEO 优化 (sitemap, meta tags)
- [ ] 8.7 **埋点: 营销页面事件**
  - [ ] 8.7.1 `landing_page_view` - 首页访问
  - [ ] 8.7.2 `landing_hero_cta_click` - 点击Hero区CTA
  - [ ] 8.7.3 `video_play` - 播放介绍视频
  - [ ] 8.7.4 `feature_section_view` - 浏览功能区块
  - [ ] 8.7.5 `testimonial_view` - 浏览用户评价
  - [ ] 8.7.6 `faq_expand` - 展开FAQ
  - [ ] 8.7.7 `blog_post_view` - 查看博客文章
  - [ ] 8.7.8 `social_share` - 社交分享
- [ ] 8.8 **GTM 高级配置**
  - [ ] 8.8.1 配置自定义转化漏斗
  - [ ] 8.8.2 设置受众群体细分
  - [ ] 8.8.3 配置 A/B 测试事件
  - [ ] 8.8.4 设置异常监控告警

---

## Phase 9: 管理后台 (Week 20-21)

### 功能模块

- [ ] 9.1 用户管理 (列表、详情、封禁)
- [ ] 9.2 模板管理 (上传、编辑、上下架)
- [ ] 9.3 面料材质管理
- [ ] 9.4 订单和财务统计
- [ ] 9.5 系统公告管理
- [ ] 9.6 数据看板 (DAU, 转化率, MRR)

---

## Phase 10: 国际化与优化 (Week 22-24)

### 功能清单

- [ ] 10.1 i18n 框架搭建 (vue-i18n)
- [ ] 10.2 英语 (默认)
- [ ] 10.3 日语、韩语
- [ ] 10.4 RTL 布局支持 (阿拉伯语)
- [ ] 10.5 性能优化 (代码分割、懒加载)
- [ ] 10.6 PWA 支持
- [ ] 10.7 安全审计

---

## 技术架构图

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (Vue3)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │  Landing │ │ Templates│ │  Editor  │ │ Dashboard│   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP / WebSocket
┌────────────────────▼────────────────────────────────────┐
│                    API Gateway                           │
│              (Express + Rate Limiting)                   │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──────┐ ┌───▼────┐ ┌────▼──────┐
│  Auth        │ │ Core   │ │ Payment   │
│  Service     │ │ Service│ │ Service   │
└───────┬──────┘ └───┬────┘ └─────┬─────┘
        │            │            │
        └────────────┼────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                      Data Layer                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │ MongoDB  │ │  Redis   │ │   S3     │ │  Queue   │   │
│  │ (主数据)  │ │ (缓存)   │ │ (文件)   │ │ (Bull)   │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 数据库模型

### 核心集合

| 集合 | 用途 | 关键字段 |
|------|------|----------|
| `users` | 用户账户 | email, profile, subscription, security |
| `templates` | 服装模板 | name, category, model3D, pattern2D |
| `materials` | 面料材质 | type, pbrMaps, properties |
| `projects` | 用户项目 | userId, templateId, design, versions |
| `subscriptions` | 订阅记录 | userId, plan, status, period |
| `exports` | 导出任务 | userId, projectId, type, status, url |

---

## 开发优先级建议

### MVP (最小可行产品): Phase 1-6
**核心功能**: 模板库 + 2D编辑器 + 3D预览 + 基础导出

**交付物**:
- 用户可以注册/登录
- 浏览和选择服装模板
- 在2D刀版上编辑设计
- 实时预览3D效果
- 导出高清产品图

### V1.0 完整版: Phase 1-8
**增加功能**: 支付系统 + 营销网站

**交付物**:
- 完整的订阅付费流程
- 专业的营销网站
- 用户工作台 (Dashboard)

### V1.5 增强版: Phase 9-10
**增加功能**: 管理后台 + 国际化

**交付物**:
- 运营数据看板
- 多语言支持
- 性能优化

---

## 现有 UI 页面清单

| 页面 | 文件 | 状态 | 说明 |
|------|------|------|------|
| 首页 | landing.html | ✅ 完成 | 已更新现代配色 |
| 模板库 | templates.html | ✅ 完成 | 已更新现代配色 |
| 模板详情 | template-detail.html | ✅ 完成 | 已更新现代配色 |
| 编辑器 | editor.html | ✅ 完成 | 已更新现代配色 |
| 定价页 | pricing.html | ⚠️ 已有 | 需更新配色 + 接入数据 |
| 登录/注册 | auth.html | ⚠️ 已有 | 需更新配色 + 接入数据 |
| 用户工作台 | dashboard.html | ⚠️ 已有 | 需更新配色 + 接入数据 |
| 设置页 | settings.html | ⚠️ 已有 | 需更新配色 + 接入数据 |

---

## 团队配置建议

| 角色 | 人数 | 职责 |
|------|------|------|
| 全栈工程师 | 2-3人 | 前后端开发、API设计 |
| 3D图形工程师 | 1人 | Three.js、WebGL、渲染优化 |
| UI/UX设计师 | 1人 | 界面设计、交互优化 |
| DevOps工程师 | 0.5人 | 部署、CI/CD、监控 |

---

## 风险与应对

| 风险 | 影响 | 应对措施 |
|------|------|----------|
| 3D渲染性能问题 | 高 | 早期进行性能基准测试，准备降级方案 |
| 2D→3D UV映射复杂 | 高 | 与3D图形工程师紧密协作，预留缓冲时间 |
| 视频导出服务器成本高 | 中 | 使用队列控制并发，考虑云服务按需付费 |
| 多语言翻译质量 | 低 | 使用专业翻译服务，预留本地化测试时间 |

---

*文档最后更新: 2026-03-23*
