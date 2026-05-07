<template>
  <div class="seo-builder-page" v-loading="loading">
    <header class="builder-topbar">
      <div class="topbar-left">
        <router-link to="/categories" class="back-link">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>返回</span>
        </router-link>
        <div class="topbar-title">
          <h1>{{ categoryName || '分类 SEO 内容' }}</h1>
        </div>
      </div>
      <div class="builder-actions">
        <button class="btn btn-ghost" :disabled="savingDraft" @click="handleSaveDraft">
          <span v-if="savingDraft">保存中...</span>
          <span v-else>保存草稿</span>
        </button>
        <button class="btn btn-primary" :disabled="publishing" @click="handlePublish">
          <span v-if="publishing">发布中...</span>
          <span v-else>保存并发布</span>
        </button>
      </div>
    </header>

    <main class="builder-canvas">
      <div class="canvas-paper">
        <div class="zone-header">
          <span class="zone-label">SEO 内容模板</span>
          <p class="zone-desc">基于 /mockups 页面结构，直接编辑下方 5 个模块的内容</p>
        </div>

        <div class="zone-body">
          <template v-for="(section, index) in form.bottomSections" :key="section.id">
            <section
              class="builder-section"
              :class="{ 'is-active': activeSectionId === section.id }"
            >
              <div class="section-toolbar">
                <span class="section-type-badge">{{ sectionTypeLabel(section.type) }}</span>
                <div class="section-actions">
                  <button
                    class="action-btn"
                    @click="activeSectionId === section.id ? activeSectionId = null : selectSection(section)"
                  >
                    {{ activeSectionId === section.id ? '收起' : '编辑' }}
                  </button>
                  <button class="action-btn danger" @click="removeSection(index)">删除</button>
                </div>
              </div>
              <div class="section-preview">
                <TemplateSeoSections :sections="[section]" variant="bottom" :editable="true" :upload-image="handleUploadImage" @update-image="handleUpdateImage" />
              </div>
              <div v-if="activeSectionId === section.id" class="section-editor">
                <SectionForm
                  :section="section"
                  :section-type-options="sectionTypeOptions"
                  :get-variant-options="getVariantOptions"
                  :show-text-field="showTextField"
                  :show-media-fields="showMediaFields"
                  :show-secondary-media-fields="showSecondaryMediaFields"
                  @add-checklist-item="addChecklistItem(section)"
                  @add-stat-item="addStatItem(section)"
                  @add-faq-item="addFaqItem(section)"
                />
              </div>
            </section>
          </template>

          <div v-if="form.bottomSections.length < 5" class="add-section-bar">
            <span class="add-section-label">添加模块</span>
            <div class="add-section-options">
              <button class="action-btn" @click="addSection('how-it-works')">+ 操作流程</button>
              <button class="action-btn" @click="addSection('use-cases')">+ 使用场景</button>
              <button class="action-btn" @click="addSection('comparison')">+ 对比表格</button>
              <button class="action-btn" @click="addSection('faq')">+ FAQ</button>
              <button class="action-btn" @click="addSection('cta')">+ 底部 CTA</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, reactive, ref, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { categoryApi, uploadApi } from '@/api';
import TemplateSeoSections from '@/components/TemplateSeoSections.vue';

type SectionType =
  | 'hero'
  | 'logos'
  | 'pain'
  | 'features'
  | 'testimonials'
  | 'scarcity'
  | 'form'
  | 'faq'
  | 'cta'
  | 'headline'
  | 'paragraph'
  | 'stats'
  | 'checklist'
  | 'how-it-works'
  | 'use-cases'
  | 'comparison';
type SectionTarget = 'topSections' | 'bottomSections';
type TextAlign = 'left' | 'center' | 'right';

type SectionTextStyle = {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: TextAlign;
  lineHeight?: number;
};

type SectionImageStyle = {
  title?: string;
  alt?: string;
  opacity?: number;
  radius?: number;
};

type SectionButtonStyle = {
  radius?: number;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
};

type SectionBlockStyle = {
  backgroundColor?: string;
  borderRadius?: number;
  padding?: string;
  margin?: string;
  border?: string;
};

type SectionEditorConfig = {
  textStyles?: Record<string, SectionTextStyle>;
  imageStyles?: Record<string, SectionImageStyle>;
  buttonStyles?: Record<string, SectionButtonStyle>;
  blockStyles?: Record<string, SectionBlockStyle>;
};

type BuilderSection = {
  id: string;
  type: SectionType;
  variant: string;
  eyebrow: string;
  title: string;
  text: string;
  align: 'left' | 'center';
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  secondaryImageUrl: string;
  secondaryImageAlt: string;
  secondaryImageCaption: string;
  items: string[];
  stats: Array<{ label: string; value: string; tag?: string; imageUrl?: string; traditional?: string; ours?: string }>;
  faqs: Array<{ question: string; answer: string }>;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  editorConfig: SectionEditorConfig;
};

type SectionVariantOption = {
  label: string;
  value: string;
};

const sectionVariantOptions: Record<SectionType, SectionVariantOption[]> = {
  hero: [
    { label: '左侧英雄', value: 'hero-left' },
    { label: '居中英雄', value: 'hero-center' },
    { label: '图文英雄', value: 'hero-split' },
    { label: '宽幅英雄', value: 'hero-band' }
  ],
  logos: [
    { label: 'Logo 墙', value: 'logos-grid' },
    { label: 'Logo 横排', value: 'logos-strip' }
  ],
  pain: [
    { label: '上下结构', value: 'pain-stack' },
    { label: '左右结构', value: 'pain-split' }
  ],
  features: [
    { label: '三列功能', value: 'features-grid' },
    { label: '横向功能带', value: 'features-strip' }
  ],
  testimonials: [
    { label: '评价矩阵', value: 'testimonials-grid' },
    { label: '案例聚焦', value: 'testimonials-spotlight' }
  ],
  scarcity: [
    { label: '倒计时', value: 'scarcity-counter' },
    { label: '稀缺横幅', value: 'scarcity-banner' }
  ],
  form: [
    { label: '完整表单', value: 'form-full' },
    { label: '紧凑表单', value: 'form-compact' }
  ],
  headline: [
    { label: '搜索 Hero', value: 'hero-left' },
    { label: '居中标题', value: 'hero-center' },
    { label: '图文 Hero', value: 'hero-split' },
    { label: '宽幅标题', value: 'hero-band' }
  ],
  paragraph: [
    { label: '标准段落', value: 'copy-plain' },
    { label: '左图右文', value: 'media-left' },
    { label: '左文右图', value: 'media-right' },
    { label: '双栏文案', value: 'copy-columns' },
    { label: '左图步骤', value: 'media-steps-left' },
    { label: '右图步骤', value: 'media-steps-right' },
    { label: '横幅图文', value: 'media-band' },
    { label: '左偏移图文', value: 'media-offset-left' },
    { label: '右偏移图文', value: 'media-offset-right' },
    { label: '双图对比', value: 'media-compare-dual' },
    { label: '双图画廊', value: 'media-gallery-dual' }
  ],
  'how-it-works': [
    { label: '步骤网格', value: 'steps-grid' }
  ],
  'use-cases': [
    { label: '卡片网格', value: 'cases-grid' }
  ],
  comparison: [
    { label: '对比表格', value: 'compare-table' }
  ],
  faq: [
    { label: 'FAQ 列表', value: 'faq-list' }
  ],
  cta: [
    { label: 'CTA 横幅', value: 'cta-band' }
  ],
};

const mediaVariants = new Set([
  'hero-split',
  'media-left',
  'media-right',
  'media-steps-left',
  'media-steps-right',
  'media-band',
  'media-offset-left',
  'media-offset-right',
  'media-compare-dual',
  'media-gallery-dual',
  'cta-split'
]);

const secondaryMediaVariants = new Set(['media-compare-dual', 'media-gallery-dual']);

const getVariantOptions = (type: SectionType) => sectionVariantOptions[type] || [];
const getDefaultVariant = (type: SectionType) => getVariantOptions(type)[0]?.value || '';
const isSectionType = (value: unknown): value is SectionType =>
  value === 'hero'
  || value === 'logos'
  || value === 'pain'
  || value === 'features'
  || value === 'testimonials'
  || value === 'scarcity'
  || value === 'form'
  || value === 'faq'
  || value === 'cta'
  || value === 'headline'
  || value === 'paragraph'
  || value === 'stats'
  || value === 'checklist'
  || value === 'how-it-works'
  || value === 'use-cases'
  || value === 'comparison';

const createDefaultItems = (type: SectionType) => {
  if (type === 'hero') return [];
  if (type === 'logos') return ['Nike', 'adidas', 'PUMA', 'New Balance', 'ASICS', 'On'];
  if (type === 'pain') return ['Low-converting detail pages', 'Slow mockup turnaround', 'Fragmented review workflows'];
  if (type === 'paragraph') return [];
  if (type === 'form') return ['Work email', 'Brand name', 'Monthly volume', 'Primary goal'];
  if (type === 'checklist') return ['First point'];
  return [];
};

const createDefaultStats = (type: SectionType) => {
  if (type === 'features') {
    return [
      { label: 'Fast browser editing', value: 'Users can move from landing copy into the editor immediately.' },
      { label: 'Static page generation', value: 'Published content can feed detail-page output without manual assembly.' },
      { label: 'Reusable SEO sections', value: 'Teams can build and repeat conversion blocks across template pages.' }
    ];
  }

  if (type === 'scarcity') {
    return [
      { label: 'Days', value: '03' },
      { label: 'Hours', value: '12' },
      { label: 'Spots', value: '18' }
    ];
  }

  if (type === 'stats') return [{ label: 'Metric', value: 'Value' }];
  if (type === 'comparison') {
    return [
      { label: 'Online generator', value: 'Fast ecommerce and social mockups\nNeeds good model assets and export quality' },
      { label: 'PSD mockup', value: 'Advanced designers using Photoshop\nRequires software and editing skills' },
      { label: 'Stock photo', value: 'Inspiration or background imagery\nUsually cannot place your own design directly' }
    ];
  }
  return [];
};

const createDefaultFaqs = (type: SectionType) => {
  return [];
};

const defaultPrimaryLabelByType = (type: SectionType) => {
  if (type === 'hero') return 'Get demo';
  if (type === 'pain') return 'See workflow';
  if (type === 'scarcity') return 'Claim offer';
  if (type === 'form') return 'Submit';
  if (type === 'cta') return 'Primary action';
  if (type === 'how-it-works') return '立即开始';
  if (type === 'use-cases') return '查看模板';
  if (type === 'comparison') return '免费试用';
  return '';
};

const defaultSecondaryLabelByType = (type: SectionType) => {
  if (type === 'hero') return 'View templates';
  if (type === 'cta') return '';
  if (type === 'how-it-works') return '了解更多';
  if (type === 'use-cases') return '浏览场景';
  if (type === 'comparison') return '查看详情';
  return '';
};

const defaultEyebrowByType = (type: SectionType) => {
  if (type === 'hero') return 'Launch faster';
  if (type === 'logos') return 'Trusted by';
  if (type === 'pain') return 'Why change';
  if (type === 'features') return 'How it works';
  if (type === 'testimonials') return 'Proof';
  if (type === 'how-it-works') return '操作流程';
  if (type === 'use-cases') return '适用场景';
  if (type === 'comparison') return '功能对比';
  if (type === 'scarcity') return 'Limited window';
  if (type === 'form') return 'Lead capture';
  if (type === 'faq') return 'FAQ';
  if (type === 'cta') return 'Final move';
  if (type === 'headline') return 'SEO Block';
  return '';
};

const defaultTitleByType = (type: SectionType) => {
  if (type === 'hero') return 'Turn template detail pages into pages that rank and convert';
  if (type === 'logos') return 'Show trust immediately with customer brands';
  if (type === 'pain') return 'Surface the friction, then show the answer';
  if (type === 'features') return 'Explain the core workflow in three usable points';
  if (type === 'testimonials') return 'Use customer language as proof';
  if (type === 'how-it-works') return '如何使用';
  if (type === 'use-cases') return '适用场景';
  if (type === 'comparison') return '为什么选择我们';
  if (type === 'scarcity') return 'Use urgency only when the window is real';
  if (type === 'form') return 'Collect qualified leads after the page has done the selling';
  if (type === 'faq') return 'Resolve the final objections';
  if (type === 'cta') return 'Close with one decisive action';
  if (type === 'headline') return 'Section headline';
  if (type === 'paragraph') return 'Section copy';
  if (type === 'stats') return 'Key metrics';
  if (type === 'checklist') return 'Key points';
  return '';
};

const defaultTextByType = (type: SectionType) => {
  if (type === 'hero') return 'Keep the editor on the detail page and use the surrounding content to move users toward the next action.';
  if (type === 'logos') return 'A compact trust section should establish credibility without slowing the page down.';
  if (type === 'pain') return 'Call out what blocks conversion today, then show the simpler path.';
  if (type === 'features') return 'Make the mechanism obvious instead of relying on generic claims.';
  if (type === 'testimonials') return 'Quotes should read like evidence from real operators, not decoration.';
  if (type === 'how-it-works') return '简单四步，快速上手';
  if (type === 'use-cases') return '无论你在什么行业，都能找到合适的用途';
  if (type === 'comparison') return '与传统方式相比，我们的优势明显';
  if (type === 'scarcity') return 'Use this block when there is a genuine window, deadline, or capacity limit.';
  if (type === 'form') return 'Place the full form after the proof sections when the user is ready to convert.';
  if (type === 'faq') return 'Answer operational questions before the final CTA.';
  if (type === 'cta') return 'Keep the finish direct and easy to act on.';
  if (type === 'paragraph') return 'Use this section for supporting detail, structure, or transition copy.';
  return '';
};

const getItemPlaceholder = (type: SectionType) => {
  if (type === 'logos') return 'Logo 名称';
  if (type === 'pain') return '痛点';
  if (type === 'paragraph') return '要点 / 步骤';
  if (type === 'form') return '字段名称';
  if (type === 'hero') return '要点';
  return '清单项';
};

const getAddItemLabel = (type: SectionType) => {
  if (type === 'logos') return '+ 添加 Logo';
  if (type === 'pain') return '+ 添加痛点';
  if (type === 'paragraph') return '+ 添加要点';
  if (type === 'form') return '+ 添加字段';
  if (type === 'hero') return '+ 添加要点';
  return '+ 添加清单项';
};

const getStatLabelPlaceholder = (type: SectionType) => {
  if (type === 'features') return '功能标题';
  if (type === 'scarcity') return '标签';
  if (type === 'comparison') return '选项名称';
  return '标签';
};

const getStatValuePlaceholder = (type: SectionType) => {
  if (type === 'features') return '功能说明';
  if (type === 'scarcity') return '数值';
  if (type === 'comparison') return 'Best For / Limitations（换行分隔）';
  return '值';
};

const getFaqQuestionPlaceholder = (type: SectionType) => {
  if (type === 'testimonials') return '客户身份';
  return '问题';
};

const getFaqAnswerPlaceholder = (type: SectionType) => {
  if (type === 'testimonials') return '客户评价';
  return '答案';
};

const usesItemsEditor = (type: SectionType) => ['logos', 'pain', 'paragraph', 'form', 'checklist'].includes(type);
const usesStatsEditor = (type: SectionType) => ['features', 'scarcity', 'stats', 'how-it-works', 'use-cases', 'comparison'].includes(type);
const usesFaqEditor = (type: SectionType) => ['testimonials', 'faq'].includes(type);
const usesActionEditor = (type: SectionType) => ['hero', 'pain', 'scarcity', 'form', 'cta'].includes(type);
const usesAlignControl = (type: SectionType) => ['hero', 'headline', 'paragraph', 'cta'].includes(type);

const SectionForm = defineComponent({
  name: 'SectionForm',
  props: {
    section: {
      type: Object as () => BuilderSection,
      required: true
    },
    sectionTypeOptions: {
      type: Array as () => Array<{ label: string; value: SectionType }>,
      required: true
    },
    getVariantOptions: {
      type: Function as () => (type: SectionType) => SectionVariantOption[],
      required: true
    },
    showTextField: {
      type: Function as () => (type: SectionType) => boolean,
      required: true
    },
    showMediaFields: {
      type: Function as () => (section: BuilderSection) => boolean,
      required: true
    },
    showSecondaryMediaFields: {
      type: Function as () => (section: BuilderSection) => boolean,
      required: true
    }
  },
  emits: ['add-checklist-item', 'add-stat-item', 'add-faq-item'],
  setup(props) {
    const ensureSectionState = () => {
      const section = props.section;
      const variants = props.getVariantOptions(section.type);

      if (!variants.some((item) => item.value === section.variant)) {
        section.variant = variants[0]?.value || '';
      }

      if (!Array.isArray(section.items)) section.items = [];
      if (!Array.isArray(section.stats)) section.stats = [];
      if (!Array.isArray(section.faqs)) section.faqs = [];

      if (usesItemsEditor(section.type) && section.items.length === 0) {
        section.items = [...createDefaultItems(section.type)];
      }

      if (usesStatsEditor(section.type) && section.stats.length === 0) {
        section.stats = createDefaultStats(section.type).map((item) => ({ ...item }));
      }

      if (usesFaqEditor(section.type) && section.faqs.length === 0) {
        section.faqs = createDefaultFaqs(section.type).map((item) => ({ ...item }));
      }

      if (usesActionEditor(section.type) && !section.primaryLabel && !section.secondaryLabel) {
        section.primaryLabel = defaultPrimaryLabelByType(section.type);
        section.primaryUrl = '/mockups';
      }
    };

    watch(() => props.section.type, ensureSectionState, { immediate: true });
    return {
      usesAlignControl,
      usesItemsEditor,
      usesStatsEditor,
      usesFaqEditor,
      usesActionEditor,
      getItemPlaceholder,
      getAddItemLabel,
      getStatLabelPlaceholder,
      getStatValuePlaceholder,
      getFaqQuestionPlaceholder,
      getFaqAnswerPlaceholder
    };
  },
  template: `
    <div class="section-form">
      <div class="form-group">
        <label class="form-label">模块类型</label>
        <select v-model="section.type" class="form-select">
          <option v-for="type in sectionTypeOptions" :key="type.value" :value="type.value">{{ type.label }}</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">样式</label>
        <select v-model="section.variant" class="form-select">
          <option v-for="variant in getVariantOptions(section.type)" :key="variant.value" :value="variant.value">{{ variant.label }}</option>
        </select>
      </div>

      <div v-if="section.type === 'hero' || section.type === 'headline'" class="form-group">
        <label class="form-label">Eyebrow</label>
        <input v-model="section.eyebrow" class="form-input" />
      </div>

      <div class="form-group">
        <label class="form-label">标题</label>
        <input v-model="section.title" class="form-input" />
      </div>

      <div v-if="showTextField(section.type)" class="form-group">
        <label class="form-label">文案</label>
        <textarea v-model="section.text" class="form-textarea" rows="4"></textarea>
      </div>

      <div v-if="usesAlignControl(section.type)" class="form-group">
        <label class="form-label">对齐</label>
        <div class="form-radio-group">
          <label class="form-radio">
            <input type="radio" v-model="section.align" value="left" />
            <span>左对齐</span>
          </label>
          <label class="form-radio">
            <input type="radio" v-model="section.align" value="center" />
            <span>居中</span>
          </label>
        </div>
      </div>

      <template v-if="showMediaFields(section)">
        <div class="form-group">
          <label class="form-label">图片链接</label>
          <input v-model="section.imageUrl" class="form-input" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <input v-model="section.imageAlt" class="form-input" placeholder="图片 Alt" />
          </div>
          <div class="form-group">
            <input v-model="section.imageCaption" class="form-input" placeholder="图片说明" />
          </div>
        </div>
      </template>

      <template v-if="showSecondaryMediaFields(section)">
        <div class="form-group">
          <label class="form-label">第二张图片链接</label>
          <input v-model="section.secondaryImageUrl" class="form-input" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <input v-model="section.secondaryImageAlt" class="form-input" placeholder="第二张图片 Alt" />
          </div>
          <div class="form-group">
            <input v-model="section.secondaryImageCaption" class="form-input" placeholder="第二张图片说明" />
          </div>
        </div>
      </template>

      <div v-if="usesItemsEditor(section.type)" class="form-block">
        <label class="form-label">{{ getAddItemLabel(section.type) }}</label>
        <div v-for="(item, itemIndex) in section.items" :key="\`\${section.id}-item-\${itemIndex}\`" class="form-row">
          <input v-model="section.items[itemIndex]" :placeholder="getItemPlaceholder(section.type)" class="form-input" />
          <button class="btn btn-text btn-danger" @click="section.items.splice(itemIndex, 1)">删除</button>
        </div>
        <button class="btn btn-text" @click="$emit('add-checklist-item')">+ 添加</button>
      </div>

      <div v-if="usesStatsEditor(section.type)" class="form-block">
        <label class="form-label">数据项</label>
        <div v-for="(item, itemIndex) in section.stats" :key="\`\${section.id}-stat-\${itemIndex}\`" class="form-row" :style="section.type === 'use-cases' ? 'flex-wrap: wrap;' : ''">
          <template v-if="section.type === 'use-cases'">
            <input v-model="item.imageUrl" placeholder="图片链接" class="form-input" style="flex: 1 1 100%; margin-bottom: 8px;" />
          </template>
          <input v-model="item.label" :placeholder="getStatLabelPlaceholder(section.type)" class="form-input" />
          <input v-model="item.value" :placeholder="getStatValuePlaceholder(section.type)" class="form-input" />
          <button class="btn btn-text btn-danger" @click="section.stats.splice(itemIndex, 1)">删除</button>
        </div>
        </div>
        <button class="btn btn-text" @click="$emit('add-stat-item')">+ 添加数据项</button>
      </div>

      <div v-if="usesFaqEditor(section.type)" class="form-block">
        <label class="form-label">FAQ</label>
        <div v-for="(item, itemIndex) in section.faqs" :key="\`\${section.id}-faq-\${itemIndex}\`" class="faq-editor-row">
          <input v-model="item.question" :placeholder="getFaqQuestionPlaceholder(section.type)" class="form-input" />
          <textarea v-model="item.answer" :placeholder="getFaqAnswerPlaceholder(section.type)" class="form-textarea" rows="3"></textarea>
          <button class="btn btn-text btn-danger" @click="section.faqs.splice(itemIndex, 1)">删除</button>
        </div>
        <button class="btn btn-text" @click="$emit('add-faq-item')">+ 添加 FAQ</button>
      </div>

      <div v-if="usesActionEditor(section.type)" class="form-block">
        <label class="form-label">按钮设置</label>
        <div class="form-row">
          <input v-model="section.primaryLabel" placeholder="主按钮文案" class="form-input" />
          <input v-model="section.primaryUrl" placeholder="主按钮链接" class="form-input" />
        </div>
        <div class="form-row">
          <input v-model="section.secondaryLabel" placeholder="次按钮文案" class="form-input" />
          <input v-model="section.secondaryUrl" placeholder="次按钮链接" class="form-input" />
        </div>
      </div>
    </div>
  `
});

const route = useRoute();
const loading = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const categoryName = ref('');
const categoryThumbnail = ref('');
const activeSectionId = ref<string | null>(null);

const activeSection = computed(() => {
  const all = [...form.topSections, ...form.bottomSections];
  return all.find((s) => s.id === activeSectionId.value) || null;
});

const selectSection = (section: BuilderSection) => {
  activeSectionId.value = section.id;
};

const removeSection = (index: number) => {
  form.bottomSections.splice(index, 1);
  activeSectionId.value = null;
};

const addSection = (type: SectionType) => {
  let section: BuilderSection;
  if (type === 'how-it-works') section = createDefaultHowItWorks();
  else if (type === 'use-cases') section = createDefaultUseCases();
  else if (type === 'comparison') section = createDefaultComparison();
  else if (type === 'faq') section = createDefaultFaq();
  else if (type === 'cta') section = createDefaultBottomCta();
  else section = createDefaultHowItWorks();
  form.bottomSections.push(section);
};

const handleUploadImage = async (file: File) => {
  const res: any = await uploadApi.single(file, 'images');
  return { url: res.url || res.data?.url || '' };
};

const handleUpdateImage = (payload: { sectionId: string; field: string; url: string }) => {
  const section = form.bottomSections.find((s) => s.id === payload.sectionId);
  if (!section) return;
  if (payload.field.startsWith('stats-')) {
    const match = payload.field.match(/^stats-(\d+)-imageUrl$/);
    if (match) {
      const idx = parseInt(match[1], 10);
      if (section.stats?.[idx]) section.stats[idx].imageUrl = payload.url;
    }
  } else {
    (section as any)[payload.field] = payload.url;
  }
};

const sectionTypeLabel = (type: SectionType) => {
  const map: Record<string, string> = {
    hero: 'Hero',
    logos: 'Logo墙',
    pain: '痛点',
    features: '功能展示',
    testimonials: '用户评价',
    scarcity: '稀缺提示',
    form: '表单',
    faq: 'FAQ',
    cta: 'CTA',
    headline: '标题',
    paragraph: '图文',
    stats: '数据',
    checklist: '清单',
    'how-it-works': '操作流程',
    'use-cases': '使用场景',
    comparison: '对比表格'
  };
  return map[type] || type;
};


const form = reactive<{
  version: number;
  topSections: BuilderSection[];
  bottomSections: BuilderSection[];
}>({
  version: 1,
  topSections: [],
  bottomSections: []
});

const sectionTypeOptions: Array<{ label: string; value: SectionType }> = [
  { label: '英雄区（含简短表单）', value: 'hero' },
  { label: '客户Logo墙', value: 'logos' },
  { label: '痛点+解决方案', value: 'pain' },
  { label: '核心功能展示（3点）', value: 'features' },
  { label: '用户评价/成功案例', value: 'testimonials' },
  { label: '倒计时+稀缺提示', value: 'scarcity' },
  { label: '表单（完整版）', value: 'form' },
  { label: 'FAQ', value: 'faq' },
  { label: '底部CTA', value: 'cta' },
  { label: '旧标题区', value: 'headline' },
  { label: '图文结构', value: 'paragraph' },
  { label: '旧数据区', value: 'stats' },
  { label: '旧清单区', value: 'checklist' },
  { label: '操作流程 (How It Works)', value: 'how-it-works' },
  { label: '使用场景 (Use Cases)', value: 'use-cases' },
  { label: '对比表格 (Comparison)', value: 'comparison' }
];


const createDefaultHowItWorks = (): BuilderSection => ({
  id: uid(),
  type: 'how-it-works',
  variant: 'steps-grid',
  eyebrow: 'How It Works',
  title: 'How to create a mockup',
  text: 'Choose a template, upload your design, adjust the placement, and download your finished mockup.',
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [
    { label: 'Choose a template', value: 'Browse model, flat lay, and garment mockup templates across categories.' },
    { label: 'Upload your design', value: 'Import your artwork, logo, or graphic. The editor places it on the garment automatically.' },
    { label: 'Adjust placement', value: 'Scale, position, and rotate your design. Change color and background to match your brand.' },
    { label: 'Download', value: 'Export a high-resolution mockup in PNG or JPG. Ready for Shopify, Etsy, Instagram, or ads.' }
  ],
  faqs: [],
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const createDefaultUseCases = (): BuilderSection => ({
  id: uid(),
  type: 'use-cases',
  variant: 'cases-grid',
  eyebrow: 'Use Cases',
  title: 'Mockups for stores, ads, and design approvals',
  text: 'Use your finished mockups for ecommerce listings, Shopify product pages, print-on-demand stores, Instagram posts, ad creatives, lookbooks, and client presentations.',
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [
    { label: 'Ecommerce product pages', value: 'Replace flat graphics with realistic product shots that help buyers visualize fit and style.', tag: 'Ecommerce', imageUrl: '/images/t-shirt-mockup-01.png' },
    { label: 'Etsy and Shopify listings', value: 'Create listing images that meet platform guidelines and increase click-through rates.', tag: 'Marketplace', imageUrl: '/images/t-shirt-mockup-02.png' },
    { label: 'Print-on-demand stores', value: 'Generate mockups for each SKU without ordering samples or scheduling photo shoots.', tag: 'Print on demand', imageUrl: '/images/half-sleeved-oversized-tshirt.png' },
    { label: 'Instagram and ad creatives', value: 'Build lifestyle visuals for organic posts, story ads, and paid campaigns.', tag: 'Social', imageUrl: '/images/t-shirt-mockup-01.png' },
    { label: 'Brand launches', value: 'Preview fits, silhouettes, and fabric drape before cutting production samples.', tag: 'Brand', imageUrl: '/images/t-shirt-mockup-02.png' },
    { label: 'Client design approvals', value: 'Send realistic previews to clients so they can approve placement, scale, and color.', tag: 'Client', imageUrl: '/images/half-sleeved-oversized-tshirt.png' }
  ],
  faqs: [],
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const createDefaultComparison = (): BuilderSection => ({
  id: uid(),
  type: 'comparison',
  variant: 'compare-table',
  eyebrow: 'Compare',
  title: 'Generator vs PSD vs Stock Photo',
  text: '',
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [
    { label: 'Online generator', value: 'Fast ecommerce and social mockups\nNeeds good model assets and export quality' },
    { label: 'PSD mockup', value: 'Advanced designers using Photoshop\nRequires software and editing skills' },
    { label: 'Stock photo', value: 'Inspiration or background imagery\nUsually cannot place your own design directly' }
  ],
  faqs: [],
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const createDefaultFaq = (): BuilderSection => ({
  id: uid(),
  type: 'faq',
  variant: 'faq-list',
  eyebrow: 'FAQ',
  title: 'Common questions about mockups',
  text: '',
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [],
  faqs: [
    { question: 'What is a garment mockup?', answer: 'A garment mockup is a realistic preview of your design placed on a blank garment, model photo, or flat lay scene.' },
    { question: 'Is this mockup generator free?', answer: 'Yes, you can create and preview mockups for free. Some high-resolution exports and premium templates may require a subscription.' },
    { question: 'Do I need Photoshop?', answer: 'No. You can create mockups directly in the browser by uploading a design and choosing a template.' },
    { question: 'Can I use the mockups for commercial projects?', answer: 'Yes. Mockups generated on Cloz Design can be used for ecommerce product pages, print-on-demand listings, ads, and social media.' },
    { question: 'Can I change the garment color?', answer: 'Yes. Most templates support color adjustments so you can match brand colors or preview neutral and custom options.' },
    { question: 'What file formats can I download?', answer: 'You can export mockups in PNG and JPG formats. High-resolution exports are available for Pro and Business plans.' }
  ],
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const createDefaultBottomCta = (): BuilderSection => ({
  id: uid(),
  type: 'cta',
  variant: 'cta-band',
  eyebrow: '',
  title: 'Start with a mockup today',
  text: 'Upload your design and preview it on a realistic garment in seconds. No Photoshop required.',
  align: 'center',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [],
  faqs: [],
  primaryLabel: 'Create a Mockup',
  primaryUrl: '/editor',
  secondaryLabel: 'Browse All Templates',
  secondaryUrl: '/mockups',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const createDefaultBottomSections = (): BuilderSection[] => [
  createDefaultHowItWorks(),
  createDefaultUseCases(),
  createDefaultComparison(),
  createDefaultFaq(),
  createDefaultBottomCta()
];

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const normalizeEditorConfig = (value: any): SectionEditorConfig => ({
  textStyles: value?.textStyles && typeof value.textStyles === 'object'
    ? Object.fromEntries(
        Object.entries(value.textStyles).map(([key, style]: [string, any]) => [
          key,
          {
            fontFamily: typeof style?.fontFamily === 'string' ? style.fontFamily : '',
            fontSize: typeof style?.fontSize === 'number' ? style.fontSize : undefined,
            color: typeof style?.color === 'string' ? style.color : '',
            textAlign: style?.textAlign === 'left' || style?.textAlign === 'center' || style?.textAlign === 'right'
              ? style.textAlign
              : undefined,
            lineHeight: typeof style?.lineHeight === 'number' ? style.lineHeight : undefined
          }
        ])
      )
    : {},
  imageStyles: value?.imageStyles && typeof value.imageStyles === 'object'
    ? Object.fromEntries(
        Object.entries(value.imageStyles).map(([key, style]: [string, any]) => [
          key,
          {
            title: typeof style?.title === 'string' ? style.title : '',
            opacity: typeof style?.opacity === 'number' ? style.opacity : undefined,
            radius: typeof style?.radius === 'number' ? style.radius : undefined
          }
        ])
      )
    : {},
  buttonStyles: value?.buttonStyles && typeof value.buttonStyles === 'object'
    ? Object.fromEntries(
        Object.entries(value.buttonStyles).map(([key, style]: [string, any]) => [
          key,
          {
            radius: typeof style?.radius === 'number' ? style.radius : undefined,
            backgroundColor: typeof style?.backgroundColor === 'string' ? style.backgroundColor : '',
            textColor: typeof style?.textColor === 'string' ? style.textColor : '',
            icon: typeof style?.icon === 'string' ? style.icon : ''
          }
        ])
      )
    : {}
});

const cloneEditorConfig = (value?: SectionEditorConfig): SectionEditorConfig =>
  normalizeEditorConfig(value || {});

const createSection = (type: SectionType): BuilderSection => ({
  id: uid(),
  type,
  variant: getDefaultVariant(type),
  eyebrow: defaultEyebrowByType(type),
  title: defaultTitleByType(type),
  text: defaultTextByType(type),
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [...createDefaultItems(type)],
  stats: createDefaultStats(type).map((item) => ({ ...item })),
  faqs: createDefaultFaqs(type).map((item) => ({ ...item })),
  primaryLabel: defaultPrimaryLabelByType(type),
  primaryUrl: usesActionEditor(type) ? '/mockups' : '',
  secondaryLabel: defaultSecondaryLabelByType(type),
  secondaryUrl: '',
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {}, blockStyles: {} }
});

const normalizeSection = (section: any): BuilderSection => ({
  id: section.id || uid(),
  type: isSectionType(section.type) ? section.type : 'hero',
  variant: section.variant || '',
  eyebrow: section.eyebrow || '',
  title: section.title || '',
  text: section.text || '',
  align: section.align === 'center' ? 'center' : 'left',
  imageUrl: section.imageUrl || '',
  imageAlt: section.imageAlt || '',
  imageCaption: section.imageCaption || '',
  secondaryImageUrl: section.secondaryImageUrl || '',
  secondaryImageAlt: section.secondaryImageAlt || '',
  secondaryImageCaption: section.secondaryImageCaption || '',
  items: Array.isArray(section.items) ? section.items : [],
  stats: Array.isArray(section.stats)
    ? section.stats.map((s: any) => ({
        label: s.label || '',
        value: s.value || '',
        tag: s.tag || '',
        imageUrl: s.imageUrl || '',
        traditional: s.traditional || '',
        ours: s.ours || ''
      }))
    : [],
  faqs: Array.isArray(section.faqs)
    ? section.faqs.map((f: any) => ({ question: f.question || '', answer: f.answer || '' }))
    : [],
  primaryLabel: section.primaryLabel || '',
  primaryUrl: section.primaryUrl || '',
  secondaryLabel: section.secondaryLabel || '',
  secondaryUrl: section.secondaryUrl || '',
  editorConfig: normalizeEditorConfig(section.editorConfig)
});

const buildSeoBuilderPayload = (status: 'draft' | 'published') => ({
  version: form.version,
  status,
  topSections: form.topSections,
  bottomSections: form.bottomSections
});

const showTextField = (type: SectionType) => !['logos', 'stats', 'checklist'].includes(type);

const showMediaFields = (section: BuilderSection) => mediaVariants.has(section.variant);
const showSecondaryMediaFields = (section: BuilderSection) => secondaryMediaVariants.has(section.variant);

const addChecklistItem = (section: BuilderSection) => {
  section.items.push('');
};

const addStatItem = (section: BuilderSection) => {
  section.stats.push({ label: '', value: '' });
};

const addFaqItem = (section: BuilderSection) => {
  section.faqs.push({ question: '', answer: '' });
};

const loadCategory = async () => {
  loading.value = true;
  try {
    const response: any = await categoryApi.getById(route.params.id as string);
    const category = response.category || {};
    categoryName.value = category.name || '';
    categoryThumbnail.value = category.thumbnail || '';
    form.version = category.seoBuilder?.version || 1;
    form.topSections = [];
    const savedBottom = category.seoBuilder?.bottomSections;
    if (Array.isArray(savedBottom) && savedBottom.length > 0) {
      form.bottomSections = savedBottom.map(normalizeSection);
    } else {
      form.bottomSections = createDefaultBottomSections();
    }
  } catch {
    ElMessage.error('加载分类失败');
  } finally {
    loading.value = false;
  }
};


const handleSaveDraft = async () => {
  savingDraft.value = true;
  try {
    await categoryApi.update(route.params.id as string, {
      seoBuilder: buildSeoBuilderPayload('draft')
    });
    ElMessage.success('分类 SEO 草稿已保存');
  } catch {
    ElMessage.error('保存失败');
  } finally {
    savingDraft.value = false;
  }
};

const handlePublish = async () => {
  publishing.value = true;
  try {
    const response: any = await categoryApi.update(route.params.id as string, {
      seoBuilder: buildSeoBuilderPayload('published')
    });
    if (response?.rebuild?.triggered) {
      ElMessage.success('分类 SEO 内容已发布');
    } else {
      ElMessage.success('分类 SEO 内容已发布');
    }
  } catch {
    ElMessage.error('发布失败');
  } finally {
    publishing.value = false;
  }
};

watch(() => route.params.id, loadCategory, { immediate: true });
</script>

<style scoped>
/* ── Design Tokens ── */
.seo-builder-page {
  --bg: #ffffff;
  --bg-canvas: #f7f7f5;
  --bg-soft: #fafafa;
  --text: #0a0a0a;
  --text-secondary: #737373;
  --text-muted: #a3a3a3;
  --accent: #c9a96e;
  --accent-hover: #b8985d;
  --accent-light: rgba(201, 169, 110, 0.08);
  --border: #e5e5e5;
  --border-strong: #d4d4d4;
  --danger: #dc2626;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 2px rgba(10, 10, 10, 0.04);
  --shadow-md: 0 4px 12px rgba(10, 10, 10, 0.06);
  --shadow-lg: 0 12px 32px rgba(10, 10, 10, 0.08);
  --font-body: 'Instrument Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: 'Playfair Display', Georgia, serif;
  --font-mono: 'JetBrains Mono', monospace;

  min-height: 100vh;
  background: var(--bg-canvas);
  color: var(--text);
  font-family: var(--font-body);
}

/* ── Topbar ── */
.builder-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 64px;
  padding: 0 28px;
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(16px);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.15s ease;
}

.back-link:hover {
  border-color: var(--accent);
  color: var(--text);
}

.topbar-title h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
}

.builder-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* ── Buttons ── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-ghost {
  background: transparent;
  border-color: var(--border);
  color: var(--text-secondary);
}

.btn-ghost:hover:not(:disabled) {
  border-color: var(--text);
  color: var(--text);
}

.btn-primary {
  background: var(--text);
  border-color: var(--text);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--text);
}

/* ── Canvas ── */
.builder-canvas {
  padding: 32px;
  min-height: calc(100vh - 64px);
}

.canvas-paper {
  max-width: 860px;
  margin: 0 auto;
}

.zone-header {
  margin-bottom: 24px;
}

.zone-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.zone-desc {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.zone-body {
  display: grid;
  gap: 16px;
}

/* ── Builder Section ── */
.builder-section {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.builder-section:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.builder-section.is-active {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(201, 169, 110, 0.12);
}

.section-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-soft);
}

.section-type-badge {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.section-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.action-btn {
  height: 32px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
  color: var(--text-muted);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.action-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.action-btn.danger {
  border-color: var(--danger);
  color: var(--danger);
}

.action-btn.danger:hover {
  background: var(--danger);
  border-color: var(--danger);
  color: #fff;
}

.section-preview {
  padding: 24px;
}

.add-section-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: var(--bg);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-lg);
}

.add-section-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-muted);
  white-space: nowrap;
}

.add-section-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.section-editor {
  padding: 20px 24px 24px;
  border-top: 1px solid var(--border);
  background: var(--bg-soft);
}

/* ── Loading overlay ── */
:deep(.el-loading-mask) {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(4px);
}

/* ── Responsive ── */
@media (max-width: 900px) {
  .builder-canvas {
    padding: 20px;
  }
}
</style>