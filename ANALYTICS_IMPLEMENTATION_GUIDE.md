# Cloz Design - Google Analytics 分析路径实施指南

> 版本: v1.0 | 创建时间: 2026-03-23 | 配套: GTM + GA4

---

## 目录

1. [实施概览](#1-实施概览)
2. [GTM 容器配置](#2-gtm-容器配置)
3. [数据层 (Data Layer) 规范](#3-数据层-datalayer-规范)
4. [事件追踪实现](#4-事件追踪实现)
5. [转化漏斗配置](#5-转化漏斗配置)
6. [受众群体设置](#6-受众群体设置)
7. [自定义报表](#7-自定义报表)
8. [分析路径示例](#8-分析路径示例)
9. [代码实施参考](#9-代码实施参考)

---

## 1. 实施概览

### 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Vue3)                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Data Layer (window.dataLayer)          │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │   │
│  │  │ Page Views  │  │   Events    │  │  User Props │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘ │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              Google Tag Manager (GTM)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Triggers  │  │    Tags     │  │  Variables          │ │
│  │  (触发条件)  │  │  (追踪代码)  │  │  (变量提取)         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              Google Analytics 4 (GA4)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Events    │  │  Conversions│  │  Audiences          │ │
│  │  (事件数据)  │  │  (转化追踪)  │  │  (受众细分)         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 实施阶段

| 阶段 | 内容 | 预计工时 |
|------|------|---------|
| Phase 1 | GTM 基础配置 + 页面浏览追踪 | 4小时 |
| Phase 2 | 核心事件埋点 (注册/登录/模板) | 8小时 |
| Phase 3 | 编辑器深度埋点 | 12小时 |
| Phase 4 | 支付转化漏斗 | 6小时 |
| Phase 5 | 高级配置 (受众/实验/报表) | 8小时 |
| **总计** | | **38小时** |

---

## 2. GTM 容器配置

### 2.1 容器结构

```
GTM Container: ClozDesign-Web
├── Tags (标签)
│   ├── GA4 - Page View (所有页面)
│   ├── GA4 - Custom Events (自定义事件)
│   ├── GA4 - User Properties (用户属性)
│   └── GA4 - Ecommerce Events (电商事件)
├── Triggers (触发器)
│   ├── All Pages (所有页面)
│   ├── Custom Event - signup_completed
│   ├── Custom Event - purchase_completed
│   ├── Custom Event - export_success
│   └── ... (其他自定义事件)
└── Variables (变量)
    ├── Data Layer - user_id
    ├── Data Layer - subscription_tier
    ├── Data Layer - template_id
    ├── Data Layer - event_name
    └── Built-in Variables (内置变量)
```

### 2.2 基础标签配置

#### Tag 1: GA4 Configuration (全局配置)

```javascript
// Tag Type: Google Analytics: GA4 Configuration
// Trigger: All Pages
{
  "tag_id": "GA4-CONFIG",
  "measurement_id": "G-XXXXXXXXXX", // 替换为实际的 GA4 Measurement ID
  "send_page_view": true,
  "user_properties": {
    "user_id": "{{DLV - user_id}}",
    "subscription_tier": "{{DLV - subscription_tier}}",
    "signup_date": "{{DLV - signup_date}}"
  },
  "cookie_flags": "SameSite=None;Secure",
  "allow_google_signals": true,
  "allow_ad_personalization_signals": false
}
```

#### Tag 2: GA4 Event - 自定义事件

```javascript
// Tag Type: Google Analytics: GA4 Event
// Trigger: Custom Event (匹配 dataLayer event name)
{
  "tag_id": "GA4-EVENT",
  "event_name": "{{DLV - event_name}}",
  "event_parameters": {
    "event_category": "{{DLV - event_category}}",
    "event_action": "{{DLV - event_action}}",
    "event_label": "{{DLV - event_label}}",
    "template_id": "{{DLV - template_id}}",
    "template_category": "{{DLV - template_category}}",
    "project_id": "{{DLV - project_id}}",
    "export_format": "{{DLV - export_format}}",
    "value": "{{DLV - value}}",
    "currency": "USD"
  }
}
```

---

## 3. 数据层 (Data Layer) 规范

### 3.1 标准数据结构

```typescript
// 基础数据层接口
interface DataLayerEvent {
  event: string;                    // 事件名称
  event_category?: string;          // 事件分类
  event_action?: string;            // 事件动作
  event_label?: string;             // 事件标签
  
  // 用户属性
  user_properties?: {
    user_id: string;
    subscription_tier: 'free' | 'pro' | 'business';
    subscription_status: 'active' | 'canceled' | 'past_due';
    signup_date: string;
    user_type?: string;
    days_since_signup?: number;
    total_projects?: number;
    total_exports?: number;
  };
  
  // 模板属性
  template_properties?: {
    template_id: string;
    template_name?: string;
    template_category: string;
    template_subcategory?: string;
    template_price_tier: 'free' | 'pro';
  };
  
  // 项目属性
  project_properties?: {
    project_id: string;
    project_name?: string;
    created_at?: string;
  };
  
  // 导出属性
  export_properties?: {
    export_format: 'png' | 'jpg' | 'mp4' | 'webm' | 'embed';
    export_quality: '1k' | '2k' | '4k';
    export_background: 'transparent' | 'white' | 'scene';
  };
  
  // 电商属性 (用于支付事件)
  ecommerce?: {
    transaction_id: string;
    value: number;
    currency: string;
    items: [{
      item_id: string;
      item_name: string;
      item_category: 'subscription';
      price: number;
      quantity: 1;
    }];
  };
}
```

### 3.2 页面加载时初始化

```javascript
// 在每个页面的 <head> 中初始化数据层
<script>
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'event': 'page_load',
    'page_type': 'landing', // landing | templates | editor | pricing | dashboard
    'page_category': 'marketing', // marketing | product | checkout | user
    'user_properties': {
      'user_id': '<?php echo $user_id ?? "anonymous"; ?>',
      'subscription_tier': '<?php echo $subscription_tier ?? "free"; ?>',
      'signup_date': '<?php echo $signup_date ?? ""; ?>',
      'days_since_signup': <?php echo $days_since_signup ?? 0; ?>
    }
  });
</script>

<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>
<!-- End Google Tag Manager -->
```

---

## 4. 事件追踪实现

### 4.1 页面浏览事件

```javascript
// 自动追踪 - 由 GA4 Configuration Tag 处理
// 额外自定义参数通过 GTM 变量传递

// 页面切换时 (SPA 路由变化)
function trackPageView(pageType, pageData) {
  window.dataLayer.push({
    'event': 'page_view',
    'page_type': pageType,
    'page_title': document.title,
    'page_location': window.location.href,
    'page_path': window.location.pathname,
    ...pageData
  });
}

// Vue Router 集成示例
router.afterEach((to, from) => {
  trackPageView(to.meta.pageType, {
    'template_id': to.params.templateId,
    'category_filter': to.query.category,
    'utm_campaign': to.query.utm_campaign
  });
});
```

### 4.2 用户认证事件

```javascript
// 注册开始
function trackSignupStarted(method) {
  window.dataLayer.push({
    'event': 'signup_started',
    'event_category': 'authentication',
    'event_action': 'start',
    'event_label': method, // 'email' | 'google' | 'apple'
    'signup_method': method
  });
}

// 注册完成
function trackSignupCompleted(userData) {
  window.dataLayer.push({
    'event': 'signup_completed',
    'event_category': 'authentication',
    'event_action': 'complete',
    'event_label': userData.method,
    'user_properties': {
      'user_id': userData.userId,
      'subscription_tier': 'free',
      'signup_date': new Date().toISOString(),
      'signup_method': userData.method
    }
  });
}

// 登录成功
function trackLoginSuccess(method) {
  window.dataLayer.push({
    'event': 'login_success',
    'event_category': 'authentication',
    'event_action': 'login',
    'event_label': method,
    'login_method': method
  });
}

// 注册放弃检测
let signupStartTime = null;
function onSignupPageEnter() {
  signupStartTime = Date.now();
  trackSignupStarted('email');
}

window.addEventListener('beforeunload', () => {
  if (signupStartTime && !signupCompleted) {
    window.dataLayer.push({
      'event': 'signup_abandoned',
      'event_category': 'authentication',
      'time_spent_seconds': Math.floor((Date.now() - signupStartTime) / 1000)
    });
  }
});
```

### 4.3 模板库事件

```javascript
// 模板列表页浏览
function trackTemplateListView(filters) {
  window.dataLayer.push({
    'event': 'template_list_view',
    'event_category': 'engagement',
    'event_action': 'view',
    'category_filter': filters.category || 'all',
    'sort_by': filters.sort || 'popular',
    'page_number': filters.page || 1
  });
}

// 点击模板卡片
function trackTemplateClick(template) {
  window.dataLayer.push({
    'event': 'template_click',
    'event_category': 'engagement',
    'event_action': 'click',
    'event_label': template.name,
    'template_properties': {
      'template_id': template.id,
      'template_name': template.name,
      'template_category': template.category,
      'template_price_tier': template.isPro ? 'pro' : 'free'
    }
  });
}

// 开始3D预览
function trackTemplatePreviewStart(template) {
  window.dataLayer.push({
    'event': 'template_preview_start',
    'event_category': 'engagement',
    'event_action': 'preview_start',
    'template_id': template.id,
    'preview_start_time': new Date().toISOString()
  });
}

// 结束3D预览 (计算时长)
let previewStartTime = null;
function trackTemplatePreviewEnd(template) {
  const duration = previewStartTime ? 
    Math.floor((Date.now() - previewStartTime) / 1000) : 0;
  
  window.dataLayer.push({
    'event': 'template_preview_duration',
    'event_category': 'engagement',
    'event_action': 'preview_end',
    'template_id': template.id,
    'preview_duration_seconds': duration
  });
}

// 搜索查询
function trackSearchQuery(query, resultsCount) {
  window.dataLayer.push({
    'event': 'search_query',
    'event_category': 'engagement',
    'event_action': 'search',
    'search_term': query,
    'results_count': resultsCount,
    'has_results': resultsCount > 0
  });
}
```

### 4.4 编辑器核心事件

```javascript
// 进入编辑器
function trackEditorPageView(template, project) {
  window.dataLayer.push({
    'event': 'editor_page_view',
    'event_category': 'editor',
    'event_action': 'enter',
    'template_id': template.id,
    'project_id': project?.id || 'new',
    'is_new_project': !project
  });
}

// 工具选择
function trackEditorToolSelect(toolName) {
  window.dataLayer.push({
    'event': 'editor_tool_select',
    'event_category': 'editor',
    'event_action': 'tool_select',
    'event_label': toolName,
    'tool_name': toolName
  });
}

// 上传图案
function trackPatternUpload(fileInfo) {
  window.dataLayer.push({
    'event': 'editor_pattern_upload',
    'event_category': 'editor',
    'event_action': 'upload',
    'file_type': fileInfo.type,
    'file_size_kb': Math.floor(fileInfo.size / 1024)
  });
}

// 修改配色
function trackColorChange(colorValue, elementType) {
  window.dataLayer.push({
    'event': 'editor_color_change',
    'event_category': 'editor',
    'event_action': 'color_change',
    'color_value': colorValue,
    'element_type': elementType
  });
}

// 切换面料
function trackMaterialChange(materialId, materialType) {
  window.dataLayer.push({
    'event': 'editor_material_change',
    'event_category': 'editor',
    'event_action': 'material_change',
    'material_id': materialId,
    'material_type': materialType
  });
}

// 3D预览切换
function track3DPreviewToggle(isOpen) {
  window.dataLayer.push({
    'event': 'editor_3d_preview_toggle',
    'event_category': 'editor',
    'event_action': isOpen ? 'open' : 'close',
    'preview_state': isOpen ? 'enabled' : 'disabled'
  });
}

// 保存项目
function trackProjectSave(project, isAutoSave = false) {
  window.dataLayer.push({
    'event': 'editor_save',
    'event_category': 'editor',
    'event_action': 'save',
    'save_type': isAutoSave ? 'auto' : 'manual',
    'project_id': project.id,
    'project_name': project.name
  });
}

// 会话时长追踪
let editorSessionStart = null;
function startEditorSession() {
  editorSessionStart = Date.now();
}

function endEditorSession() {
  if (editorSessionStart) {
    const duration = Math.floor((Date.now() - editorSessionStart) / 1000);
    window.dataLayer.push({
      'event': 'editor_session_duration',
      'event_category': 'editor',
      'event_action': 'session_end',
      'session_duration_seconds': duration,
      'session_duration_minutes': Math.floor(duration / 60)
    });
  }
}
```

### 4.5 导出事件

```javascript
// 开始导出
function trackExportInitiated(project, exportConfig) {
  window.dataLayer.push({
    'event': 'export_initiated',
    'event_category': 'export',
    'event_action': 'initiate',
    'project_id': project.id,
    'export_properties': {
      'export_format': exportConfig.format,
      'export_quality': exportConfig.quality,
      'export_background': exportConfig.background
    }
  });
}

// 导出成功
function trackExportSuccess(project, exportConfig, fileInfo) {
  window.dataLayer.push({
    'event': 'export_success',
    'event_category': 'export',
    'event_action': 'success',
    'project_id': project.id,
    'export_properties': exportConfig,
    'file_size_mb': fileInfo.sizeMB,
    'processing_time_seconds': fileInfo.processingTime
  });
}

// 导出失败
function trackExportFailed(project, exportConfig, error) {
  window.dataLayer.push({
    'event': 'export_failed',
    'event_category': 'export',
    'event_action': 'fail',
    'project_id': project.id,
    'export_properties': exportConfig,
    'error_code': error.code,
    'error_message': error.message
  });
}

// 下载文件
function trackExportDownload(project, fileInfo) {
  window.dataLayer.push({
    'event': 'export_download',
    'event_category': 'export',
    'event_action': 'download',
    'project_id': project.id,
    'file_format': fileInfo.format
  });
}

// 复制嵌入代码
function trackEmbedCodeCopied(project) {
  window.dataLayer.push({
    'event': 'embed_code_copied',
    'event_category': 'export',
    'event_action': 'embed_copy',
    'project_id': project.id
  });
}
```

### 4.6 支付事件 (GA4 Ecommerce)

```javascript
// 查看定价页
function trackPricingPageView(source) {
  window.dataLayer.push({
    'event': 'pricing_page_view',
    'event_category': 'ecommerce',
    'event_action': 'view_pricing',
    'referrer_source': source
  });
}

// 查看套餐详情
function trackPlanView(planId, planName) {
  window.dataLayer.push({
    'event': 'pricing_plan_view',
    'event_category': 'ecommerce',
    'event_action': 'view_item',
    'ecommerce': {
      'items': [{
        'item_id': planId,
        'item_name': planName,
        'item_category': 'subscription',
        'price': planId === 'pro' ? 19 : 49
      }]
    }
  });
}

// 选择套餐
function trackPlanSelect(planId, planName) {
  window.dataLayer.push({
    'event': 'plan_selected',
    'event_category': 'ecommerce',
    'event_action': 'select_item',
    'ecommerce': {
      'items': [{
        'item_id': planId,
        'item_name': planName,
        'item_category': 'subscription'
      }]
    }
  });
}

// 开始结账
function trackCheckoutStarted(planId, planName, price) {
  window.dataLayer.push({
    'event': 'checkout_started',
    'event_category': 'ecommerce',
    'event_action': 'begin_checkout',
    'ecommerce': {
      'value': price,
      'currency': 'USD',
      'items': [{
        'item_id': planId,
        'item_name': planName,
        'item_category': 'subscription',
        'price': price,
        'quantity': 1
      }]
    }
  });
}

// 完成购买
function trackPurchaseCompleted(transactionId, planId, planName, price) {
  window.dataLayer.push({
    'event': 'purchase_completed',
    'event_category': 'ecommerce',
    'event_action': 'purchase',
    'ecommerce': {
      'transaction_id': transactionId,
      'value': price,
      'currency': 'USD',
      'items': [{
        'item_id': planId,
        'item_name': planName,
        'item_category': 'subscription',
        'price': price,
        'quantity': 1
      }]
    }
  });
  
  // 更新用户属性
  window.dataLayer.push({
    'event': 'user_property_update',
    'user_properties': {
      'subscription_tier': planId,
      'subscription_status': 'active'
    }
  });
}

// 支付失败
function trackPurchaseFailed(planId, error) {
  window.dataLayer.push({
    'event': 'purchase_failed',
    'event_category': 'ecommerce',
    'event_action': 'payment_fail',
    'plan_id': planId,
    'error_code': error.code
  });
}

// 取消订阅
function trackSubscriptionCanceled(planId, reason) {
  window.dataLayer.push({
    'event': 'subscription_canceled',
    'event_category': 'ecommerce',
    'event_action': 'cancel',
    'plan_id': planId,
    'cancel_reason': reason
  });
}
```

---

## 5. 转化漏斗配置

### 5.1 GA4 转化事件设置

在 GA4 后台将以下事件标记为 "Conversion" (转化):

| 事件名称 | 转化价值 | 说明 |
|---------|---------|------|
| `signup_completed` | $0 | 用户注册完成 |
| `purchase_completed` | 实际金额 | 付费订阅完成 |
| `export_success` | $0 | 成功导出设计 |
| `project_created` | $0 | 创建首个项目 |

### 5.2 漏斗探索报表 (Funnel Exploration)

#### 漏斗 1: 注册转化漏斗

```
步骤 1: page_view (Landing Page)
    ↓ 过滤: page_type = 'landing'
步骤 2: signup_started
    ↓ 条件: event_name = 'signup_started'
步骤 3: signup_completed
    ↓ 条件: event_name = 'signup_completed'
步骤 4: project_created
    ↓ 条件: event_name = 'project_created'

时间窗口: 7天
细分维度: traffic_source, device_category
```

#### 漏斗 2: 付费转化漏斗

```
步骤 1: signup_completed (注册用户)
    ↓
步骤 2: template_preview_start (预览模板)
    ↓
步骤 3: editor_page_view (使用编辑器)
    ↓
步骤 4: export_initiated (尝试导出)
    ↓
步骤 5: pricing_page_view (查看定价)
    ↓
步骤 6: purchase_completed (完成购买)

时间窗口: 30天
细分维度: subscription_tier, user_type
```

#### 漏斗 3: 项目完成漏斗

```
步骤 1: project_created
步骤 2: editor_page_view
步骤 3: editor_save (保存设计)
步骤 4: export_initiated
步骤 5: export_success

时间窗口: 单次会话
细分维度: template_category, export_format
```

---

## 6. 受众群体设置

### 6.1 受众定义

#### 受众 1: 高价值用户 (High-Value Users)

```
条件:
- subscription_tier = 'pro' OR 'business'
- total_exports > 10 (过去30天)
- average_session_duration > 20分钟

用途:
- 定向推送新功能通知
- 推荐计划邀请
- 客户成功案例征集
```

#### 受众 2: 流失风险用户 (At-Risk Users)

```
条件:
- last_active_date > 7天前
- total_projects > 0
- subscription_tier = 'free'

用途:
- 触发再激活邮件
- 限时优惠推送
- 产品更新通知
```

#### 受众 3: 新用户激活 (New User Activation)

```
条件:
- signup_date 在 7天内
- total_projects = 0

用途:
- 新手引导教程
- 模板推荐
- 入门视频推送
```

#### 受众 4: 付费意向用户 (Purchase Intent)

```
条件:
- template_preview_start 次数 > 3 (过去7天)
- export_initiated 次数 > 0
- pricing_page_view 次数 > 0
- subscription_tier = 'free'

用途:
- 限时折扣优惠
- 销售团队跟进
- Pro功能预览
```

### 6.2 受众触发器 (Audience Triggers)

```javascript
// 当用户进入"付费意向用户"受众时触发
{
  'event': 'audience_trigger_purchase_intent',
  'audience_name': 'purchase_intent_users',
  'user_id': '{{user_id}}'
}

// 用于触发营销自动化工作流
```

---

## 7. 自定义报表

### 7.1 增长报表 (Growth Dashboard)

| 指标 | 数据源 | 计算方式 |
|------|--------|---------|
| 日新增注册 | signup_completed | 按日计数 |
| 注册转化率 | signup_completed / page_view | 百分比 |
| 付费转化率 | purchase_completed / signup_completed | 百分比 |
| 日活跃用户 (DAU) | active_users | 去重计数 |
| 月活跃用户 (MAU) | active_users | 去重计数 (30天) |

### 7.2 参与度报表 (Engagement Dashboard)

| 指标 | 数据源 | 计算方式 |
|------|--------|---------|
| 平均会话时长 | session_duration | 平均值 |
| 每次会话项目数 | project_created / sessions | 平均值 |
| 3D预览使用率 | editor_3d_preview_toggle / editor_page_view | 百分比 |
| 导出成功率 | export_success / export_initiated | 百分比 |
| 功能采用率 | editor_material_change / editor_page_view | 百分比 |

### 7.3 收入报表 (Revenue Dashboard)

| 指标 | 数据源 | 计算方式 |
|------|--------|---------|
| MRR | purchase_completed | 月订阅总和 |
| ARPU | MRR / 付费用户数 | 平均值 |
| LTV | ARPU × 平均订阅月数 | 乘积 |
| Churn Rate | 取消订阅数 / 总订阅数 | 百分比 |
| 升级率 | subscription_upgraded / 总订阅数 | 百分比 |

### 7.4 留存报表 (Retention Dashboard)

使用 GA4 的 "留存" 探索功能:

```
同类群组 (Cohort): signup_completed
留存事件: session_start
时间粒度: 按周
留存周期: 8周
```

---

## 8. 分析路径示例

### 8.1 用户旅程分析

```
用户 A 的旅程:
├─ Day 0: Landing Page → Signup (Email) → 首次项目创建
├─ Day 1: 浏览模板库 → 预览3D模板 (5次) → 进入编辑器
├─ Day 2: 编辑设计 (30分钟) → 尝试导出高清 → 触发付费墙
├─ Day 3: 查看定价页 → 选择Pro套餐 → 完成购买 ($19)
├─ Day 7: 导出10个设计 → 使用高级面料功能
└─ Day 30: 续费订阅

关键洞察:
- 转化周期: 3天
- 关键行为: 3D预览5次后付费意愿提升
- 付费触发点: 高清导出功能
```

### 8.2 漏斗流失分析

```
注册漏斗分析:
Landing Page (100%) → Signup Started (15%) → Signup Completed (60%) → First Project (40%)

流失点诊断:
1. Landing → Signup: 85%流失
   - 可能原因: CTA不够突出、价值主张不清晰
   - 优化建议: A/B测试Hero文案

2. Signup Started → Completed: 40%流失
   - 可能原因: 表单过长、邮箱验证失败
   - 优化建议: 简化注册流程、社交登录

3. Signup → First Project: 33%流失
   - 可能原因: 不知如何开始、模板选择困难
   - 优化建议: 新手引导、推荐模板
```

### 8.3 收入归因分析

```
获客渠道归因:
├─ Google Ads: CAC $45, LTV $320, ROI 7.1x
├─ Facebook Ads: CAC $52, LTV $280, ROI 5.4x
├─ Organic Search: CAC $12, LTV $350, ROI 29x
├─ Referral: CAC $8, LTV $400, ROI 50x
└─ Direct: CAC $15, LTV $300, ROI 20x

优化建议:
- 增加 Organic Search 投入 (SEO优化)
- 扩大 Referral 计划 (推荐奖励)
- 优化 Google Ads 投放 (关键词调整)
```

---

## 9. 代码实施参考

### 9.1 Vue3 Composable (useAnalytics.ts)

```typescript
// composables/useAnalytics.ts
import { ref, onMounted, onUnmounted } from 'vue';

export function useAnalytics() {
  const trackEvent = (eventName: string, params: Record<string, any> = {}) => {
    if (window.dataLayer) {
      window.dataLayer.push({
        event: eventName,
        ...params
      });
    }
  };

  const trackPageView = (pageType: string, additionalData = {}) => {
    trackEvent('page_view', {
      page_type: pageType,
      page_title: document.title,
      page_location: window.location.href,
      ...additionalData
    });
  };

  const startSessionTimer = () => {
    const startTime = Date.now();
    
    onUnmounted(() => {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      trackEvent('session_duration', {
        session_duration_seconds: duration
      });
    });
  };

  return {
    trackEvent,
    trackPageView,
    startSessionTimer
  };
}
```

### 9.2 指令式追踪 (v-track)

```typescript
// directives/track.ts
import type { Directive } from 'vue';

export const vTrack: Directive = {
  mounted(el, binding) {
    const { event, category, action, label, ...customParams } = binding.value;
    
    el.addEventListener('click', () => {
      window.dataLayer?.push({
        event: event || 'custom_click',
        event_category: category || 'engagement',
        event_action: action || 'click',
        event_label: label || el.textContent?.trim(),
        ...customParams
      });
    });
  }
};

// 使用方式
// <button v-track="{ event: 'template_click', category: 'engagement', template_id: '123' }">
```

### 9.3 路由守卫集成

```typescript
// router/index.ts
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Landing',
      component: () => import('@/views/Landing.vue'),
      meta: { pageType: 'landing', pageCategory: 'marketing' }
    },
    {
      path: '/templates',
      name: 'Templates',
      component: () => import('@/views/Templates.vue'),
      meta: { pageType: 'template_list', pageCategory: 'product' }
    },
    {
      path: '/editor/:templateId',
      name: 'Editor',
      component: () => import('@/views/Editor.vue'),
      meta: { pageType: 'editor', pageCategory: 'product', requiresAuth: true }
    }
  ]
});

router.afterEach((to, from) => {
  // 页面浏览追踪
  window.dataLayer?.push({
    event: 'page_view',
    page_type: to.meta.pageType,
    page_category: to.meta.pageCategory,
    page_title: document.title,
    page_location: window.location.href,
    page_path: to.path,
    template_id: to.params.templateId,
    referrer: from.path
  });
});
```

### 9.4 错误追踪集成

```typescript
// utils/errorTracking.ts
export function initErrorTracking() {
  window.onerror = (message, source, lineno, colno, error) => {
    window.dataLayer?.push({
      event: 'javascript_error',
      event_category: 'error',
      error_message: message,
      error_source: source,
      error_line: lineno,
      error_column: colno,
      error_stack: error?.stack
    });
  };

  window.addEventListener('unhandledrejection', (event) => {
    window.dataLayer?.push({
      event: 'promise_rejection',
      event_category: 'error',
      error_message: event.reason?.message || 'Unknown promise rejection'
    });
  });
}
```

---

## 附录 A: GTM 变量配置清单

| 变量名称 | 类型 | 数据源 | 用途 |
|---------|------|--------|------|
| DLV - user_id | 数据层变量 | user_properties.user_id | 用户识别 |
| DLV - subscription_tier | 数据层变量 | user_properties.subscription_tier | 订阅等级 |
| DLV - event_name | 数据层变量 | event | 事件名称 |
| DLV - template_id | 数据层变量 | template_properties.template_id | 模板ID |
| DLV - project_id | 数据层变量 | project_properties.project_id | 项目ID |
| DLV - export_format | 数据层变量 | export_properties.export_format | 导出格式 |
| DLV - ecommerce | 数据层变量 | ecommerce | 电商数据 |
| Page Path | 内置变量 | pagePath | 页面路径 |
| Page URL | 内置变量 | pageUrl | 完整URL |
| Referrer | 内置变量 | referrer | 来源页面 |

---

## 附录 B: 测试清单

### GTM 测试

- [ ] 数据层事件正确推送
- [ ] GTM 标签正确触发
- [ ] GA4 事件正确接收
- [ ] 用户属性正确传递
- [ ] 电商数据格式正确

### 漏斗测试

- [ ] 注册漏斗完整追踪
- [ ] 付费漏斗完整追踪
- [ ] 项目完成漏斗完整追踪
- [ ] 转化价值正确计算

### 报表验证

- [ ] 实时报表显示正确
- [ ] 受众群体人数合理
- [ ] 留存数据正确计算
- [ ] 收入数据与 Stripe 一致

---

*文档最后更新: 2026-03-23*
