<template>
  <div class="seo-builder-page" v-loading="loading">
    <header class="builder-topbar">
      <div class="builder-actions">
        <el-button :loading="savingDraft" @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" :loading="publishing" @click="handlePublish">保存并发布</el-button>
      </div>
    </header>

    <div class="builder-layout">
      <aside class="component-sidebar">
        <section class="sidebar-rail">
          <div class="library-groups">
            <section
              v-for="group in libraryGroups"
              :key="group.key"
              class="library-group"
            >
              <h2 class="library-group-title">{{ group.title }}</h2>

              <div class="library-list">
                <section
                  v-for="component in group.items"
                  :key="component.key"
                  class="library-item"
                  :class="`is-${component.type}`"
                  :style="{ '--library-accent': component.accent, '--library-scale': String(component.scale ?? 0.74) }"
                  draggable="true"
                  @dragstart="handleLibraryDragStart(component.key)"
                  @dragend="handleDragEnd"
                >
                  <div class="library-item-main">
                    <div class="library-preview-frame">
                      <TemplateSeoSections
                        class="library-render"
                        :sections="[getLibraryPreviewSection(component)]"
                        variant="library"
                      />
                    </div>
                  </div>
                </section>
              </div>
            </section>
          </div>
        </section>
      </aside>

      <main class="builder-canvas">
        <div class="canvas-flow">
          <section class="canvas-zone">
            <div
              class="drop-slot"
              :class="{ active: isDropTarget('topSections', 0) }"
              @dragover.prevent="handleDragOver('topSections', 0)"
              @drop.prevent="handleDrop('topSections', 0)"
            />

            <template v-for="(section, index) in form.topSections" :key="section.id">
              <section
                class="builder-section"
                :class="[`type-${section.type}`, { dragging: dragState.sourceId === section.id }]"
                draggable="true"
                @dragstart="handleExistingDragStart('topSections', index)"
                @dragend="handleDragEnd"
              >
                <div class="builder-section-head">
                  <div class="builder-section-meta">
                    <button class="drag-handle" type="button">
                      <span></span>
                      <span></span>
                      <span></span>
                    </button>
                  </div>
                  <div class="builder-section-actions">
                    <el-button text size="small" @click="duplicateSection('topSections', index)">复制</el-button>
                    <el-button text size="small" type="danger" @click="removeSection('topSections', index)">删除</el-button>
                  </div>
                </div>

		                <div class="builder-section-body">
		                  <TemplateSeoSections :sections="[section]" variant="top" :editable="true" />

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

              <div
                class="drop-slot slim"
                :class="{ active: isDropTarget('topSections', index + 1) }"
                @dragover.prevent="handleDragOver('topSections', index + 1)"
                @drop.prevent="handleDrop('topSections', index + 1)"
              />
            </template>
          </section>

          <section class="editor-divider">
            <strong>编辑器固定区域</strong>
            <p>上方内容会出现在编辑器上面，下方内容会出现在编辑器下面。</p>
          </section>

          <section class="canvas-zone">
            <div
              class="drop-slot"
              :class="{ active: isDropTarget('bottomSections', 0) }"
              @dragover.prevent="handleDragOver('bottomSections', 0)"
              @drop.prevent="handleDrop('bottomSections', 0)"
            />

            <template v-for="(section, index) in form.bottomSections" :key="section.id">
              <section
                class="builder-section"
                :class="[`type-${section.type}`, { dragging: dragState.sourceId === section.id }]"
                draggable="true"
                @dragstart="handleExistingDragStart('bottomSections', index)"
                @dragend="handleDragEnd"
              >
                <div class="builder-section-head">
                  <div class="builder-section-meta">
                    <button class="drag-handle" type="button">
                      <span></span>
                      <span></span>
                      <span></span>
                    </button>
                  </div>
                  <div class="builder-section-actions">
                    <el-button text size="small" @click="duplicateSection('bottomSections', index)">复制</el-button>
                    <el-button text size="small" type="danger" @click="removeSection('bottomSections', index)">删除</el-button>
                  </div>
                </div>

	                <div class="builder-section-body">
	                  <TemplateSeoSections :sections="[section]" variant="bottom" :editable="true" />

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

              <div
                class="drop-slot slim"
                :class="{ active: isDropTarget('bottomSections', index + 1) }"
                @dragover.prevent="handleDragOver('bottomSections', index + 1)"
                @drop.prevent="handleDrop('bottomSections', index + 1)"
              />
            </template>
          </section>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { templateApi } from '@/api';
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
  | 'checklist';
type SectionTarget = 'topSections' | 'bottomSections';
type TextAlign = 'left' | 'center' | 'right';

type SectionTextStyle = {
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  textAlign?: TextAlign;
  lineHeight?: number;
};

type SectionImageStyle = {
  title?: string;
  opacity?: number;
  radius?: number;
};

type SectionButtonStyle = {
  radius?: number;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
};

type SectionEditorConfig = {
  textStyles?: Record<string, SectionTextStyle>;
  imageStyles?: Record<string, SectionImageStyle>;
  buttonStyles?: Record<string, SectionButtonStyle>;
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
  stats: Array<{ label: string; value: string }>;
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

type LibraryComponent = {
  key: string;
  type: SectionType;
  accent: string;
  scale?: number;
  defaults: Partial<BuilderSection>;
};

type LibraryGroup = {
  key: string;
  title: string;
  items: LibraryComponent[];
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
  stats: [
    { label: '数据矩阵', value: 'stats-grid' },
    { label: '左右分栏', value: 'stats-split' },
    { label: '横向数据带', value: 'stats-band' }
  ],
  checklist: [
    { label: '纵向清单', value: 'list-plain' },
    { label: '双列清单', value: 'list-grid' },
    { label: '左右分栏', value: 'list-columns' }
  ],
  faq: [
    { label: 'FAQ 列表', value: 'faq-list' },
    { label: 'FAQ 双列', value: 'faq-grid' },
    { label: '左右分栏', value: 'faq-columns' }
  ],
  cta: [
    { label: '行内按钮', value: 'cta-inline' },
    { label: '横幅 CTA', value: 'cta-banner' },
    { label: '图文 CTA', value: 'cta-split' }
  ]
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
  || value === 'checklist';

const createDefaultItems = (type: SectionType) => {
  if (type === 'hero') return ['Free setup', 'Live editor', 'Static SEO page'];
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
  return [];
};

const createDefaultFaqs = (type: SectionType) => {
  if (type === 'testimonials') {
    return [
      { question: 'Founder, streetwear brand', answer: 'We stopped sending traffic into a dead-end detail page. This builder turned the page into a real conversion layer.' },
      { question: 'Creative ops lead', answer: 'The editor staying inside the detail page removed one full step from the workflow and improved qualified inquiries.' }
    ];
  }

  if (type === 'faq') return [{ question: 'Question', answer: 'Answer' }];
  return [];
};

const defaultPrimaryLabelByType = (type: SectionType) => {
  if (type === 'hero') return 'Get demo';
  if (type === 'pain') return 'See workflow';
  if (type === 'scarcity') return 'Claim offer';
  if (type === 'form') return 'Submit';
  if (type === 'cta') return 'Primary action';
  return '';
};

const defaultSecondaryLabelByType = (type: SectionType) => {
  if (type === 'hero') return 'View templates';
  if (type === 'cta') return 'Browse library';
  return '';
};

const defaultEyebrowByType = (type: SectionType) => {
  if (type === 'hero') return 'Launch faster';
  if (type === 'logos') return 'Trusted by';
  if (type === 'pain') return 'Why change';
  if (type === 'features') return 'How it works';
  if (type === 'testimonials') return 'Proof';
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
  return '标签';
};

const getStatValuePlaceholder = (type: SectionType) => {
  if (type === 'features') return '功能说明';
  if (type === 'scarcity') return '数值';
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

const usesItemsEditor = (type: SectionType) => ['hero', 'logos', 'pain', 'paragraph', 'form', 'checklist'].includes(type);
const usesStatsEditor = (type: SectionType) => ['features', 'scarcity', 'stats'].includes(type);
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
    <el-form label-position="top" class="section-form">
      <el-form-item label="模块类型">
        <el-select v-model="section.type">
          <el-option v-for="type in sectionTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="样式">
        <el-select v-model="section.variant">
          <el-option
            v-for="variant in getVariantOptions(section.type)"
            :key="variant.value"
            :label="variant.label"
            :value="variant.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="section.type === 'hero' || section.type === 'headline'" label="Eyebrow">
        <el-input v-model="section.eyebrow" />
      </el-form-item>

      <el-form-item label="标题">
        <el-input v-model="section.title" />
      </el-form-item>

      <el-form-item v-if="showTextField(section.type)" label="文案">
        <el-input v-model="section.text" type="textarea" :rows="4" />
      </el-form-item>

      <el-form-item v-if="usesAlignControl(section.type)" label="对齐">
        <el-radio-group v-model="section.align">
          <el-radio-button label="left">左对齐</el-radio-button>
          <el-radio-button label="center">居中</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <template v-if="showMediaFields(section)">
        <el-form-item label="图片链接">
          <el-input v-model="section.imageUrl" />
        </el-form-item>
        <div class="inline-grid media-grid">
          <el-input v-model="section.imageAlt" placeholder="图片 Alt" />
          <el-input v-model="section.imageCaption" placeholder="图片说明" />
        </div>
      </template>

      <template v-if="showSecondaryMediaFields(section)">
        <el-form-item label="第二张图片链接">
          <el-input v-model="section.secondaryImageUrl" />
        </el-form-item>
        <div class="inline-grid media-grid">
          <el-input v-model="section.secondaryImageAlt" placeholder="第二张图片 Alt" />
          <el-input v-model="section.secondaryImageCaption" placeholder="第二张图片说明" />
        </div>
      </template>

      <div v-if="usesItemsEditor(section.type)" class="editor-block">
        <div v-for="(item, itemIndex) in section.items" :key="\`\${section.id}-item-\${itemIndex}\`" class="inline-row">
          <el-input v-model="section.items[itemIndex]" :placeholder="getItemPlaceholder(section.type)" />
          <el-button text type="danger" @click="section.items.splice(itemIndex, 1)">删除</el-button>
        </div>
        <el-button text type="primary" @click="$emit('add-checklist-item')">{{ getAddItemLabel(section.type) }}</el-button>
      </div>

      <div v-if="usesStatsEditor(section.type)" class="editor-block">
        <div v-for="(item, itemIndex) in section.stats" :key="\`\${section.id}-stat-\${itemIndex}\`" class="inline-grid">
          <el-input v-model="item.label" :placeholder="getStatLabelPlaceholder(section.type)" />
          <el-input v-model="item.value" :placeholder="getStatValuePlaceholder(section.type)" />
          <el-button text type="danger" @click="section.stats.splice(itemIndex, 1)">删除</el-button>
        </div>
        <el-button text type="primary" @click="$emit('add-stat-item')">+ 添加数据项</el-button>
      </div>

      <div v-if="usesFaqEditor(section.type)" class="editor-block">
        <div v-for="(item, itemIndex) in section.faqs" :key="\`\${section.id}-faq-\${itemIndex}\`" class="faq-editor-row">
          <el-input v-model="item.question" :placeholder="getFaqQuestionPlaceholder(section.type)" />
          <el-input v-model="item.answer" type="textarea" :rows="3" :placeholder="getFaqAnswerPlaceholder(section.type)" />
          <el-button text type="danger" @click="section.faqs.splice(itemIndex, 1)">删除</el-button>
        </div>
        <el-button text type="primary" @click="$emit('add-faq-item')">+ 添加 FAQ</el-button>
      </div>

      <div v-if="usesActionEditor(section.type)" class="editor-block">
        <div class="inline-grid cta-grid">
          <el-input v-model="section.primaryLabel" placeholder="主按钮文案" />
          <el-input v-model="section.primaryUrl" placeholder="主按钮链接" />
        </div>
        <div class="inline-grid cta-grid">
          <el-input v-model="section.secondaryLabel" placeholder="次按钮文案" />
          <el-input v-model="section.secondaryUrl" placeholder="次按钮链接" />
        </div>
      </div>
    </el-form>
  `
});

const route = useRoute();
const loading = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const templateName = ref('');
const templateThumbnail = ref('');

const dragState = reactive<{
  sourceKind: 'library' | 'existing' | null;
  sourceList: SectionTarget | null;
  sourceIndex: number;
  sourceId: string;
  sourceComponentKey: string;
  sourceType: SectionType | null;
  targetList: SectionTarget | null;
  targetIndex: number;
}>({
  sourceKind: null,
  sourceList: null,
  sourceIndex: -1,
  sourceId: '',
  sourceComponentKey: '',
  sourceType: null,
  targetList: null,
  targetIndex: -1
});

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
  { label: '旧清单区', value: 'checklist' }
];

const createLibraryComponent = (
  key: string,
  type: SectionType,
  accent: string,
  defaults: Partial<BuilderSection>,
  scale?: number
): LibraryComponent => ({
  key,
  type,
  accent,
  scale,
  defaults
});

const createLibraryGroup = (
  key: string,
  title: string,
  items: LibraryComponent[]
): LibraryGroup => ({
  key,
  title,
  items
});

const libraryGroups: LibraryGroup[] = [
  createLibraryGroup('hero', '英雄区（含简短表单）', [
    createLibraryComponent('hero-lead-capture', 'hero', '#8f1d2c', {
      variant: 'hero-left',
      eyebrow: 'New template launch',
      title: 'Turn template detail pages into high-intent landing pages with editor access built in',
      text: 'Use the first screen to explain the offer, set the frame, and collect the next action without forcing users through a dead-end page.',
      items: ['Fast setup', 'Live browser editor', 'Static SEO output'],
      primaryLabel: 'Get demo',
      primaryUrl: '/mockups',
      secondaryLabel: 'View templates',
      secondaryUrl: '/templates'
    }, 0.67),
    createLibraryComponent('hero-visual-form', 'hero', '#0f766e', {
      variant: 'hero-split',
      eyebrow: 'Visual entry',
      title: 'Lead with the mockup visual and keep a compact form next to the pitch',
      text: 'This works when the image should do the selling and the copy should close the qualification.',
      items: ['Brand-ready visuals', 'Embedded editor', 'Reusable content'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Template preview',
      primaryLabel: 'Request access',
      primaryUrl: '/mockups',
      secondaryLabel: 'See pricing',
      secondaryUrl: '/pricing'
    }, 0.63)
  ]),
  createLibraryGroup('logos', '客户Logo墙', [
    createLibraryComponent('logos-proof-wall', 'logos', '#334155', {
      variant: 'logos-grid',
      eyebrow: 'Trusted by',
      title: 'Show recognizable brands early so the page feels credible before the user reads deeply',
      text: 'Use a compact logo wall right after the opening section to establish trust fast.',
      items: ['Nike', 'adidas', 'PUMA', 'H&M', 'ZARA', 'Uniqlo']
    }, 0.76),
    createLibraryComponent('logos-running-strip', 'logos', '#1e3a8a', {
      variant: 'logos-strip',
      eyebrow: 'Used by',
      title: 'A denser horizontal logo strip for quick trust transfer',
      text: 'Good for pages that need proof without adding much vertical space.',
      items: ['Champion', 'ASICS', 'On', 'New Balance', 'FILA', 'Reebok']
    }, 0.81)
  ]),
  createLibraryGroup('pain', '痛点+解决方案', [
    createLibraryComponent('pain-stack-solution', 'pain', '#0f766e', {
      variant: 'pain-stack',
      eyebrow: 'Why change',
      title: 'Call out the friction first, then show exactly how this builder fixes it',
      text: 'This section should feel like recognition followed by relief, not generic product copy.',
      items: ['Traffic lands but does not convert', 'The editor sits on a separate route', 'Teams rebuild the same SEO content manually'],
      primaryLabel: 'See workflow',
      primaryUrl: '/mockups'
    }, 0.72),
    createLibraryComponent('pain-split-solution', 'pain', '#14532d', {
      variant: 'pain-split',
      eyebrow: 'Problem / answer',
      title: 'Use a split structure when the pain list needs more visual separation from the solution copy',
      text: 'A good fit for more direct B2B pages where the problem statement must land hard.',
      items: ['Weak first-screen clarity', 'Slow mockup approval loops', 'No static page generation after publishing'],
      primaryLabel: 'Book preview',
      primaryUrl: '/mockups'
    }, 0.7)
  ]),
  createLibraryGroup('media', '图文结构', [
    createLibraryComponent('media-workflow-right', 'paragraph', '#0f766e', {
      variant: 'media-right',
      eyebrow: 'Workflow',
      title: 'Explain the editing flow with the product image visible beside the copy',
      text: 'Use this for process-heavy sections where users need to understand what they get, how quickly they can start, and what changes after publishing.',
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Editing workflow preview'
    }, 0.63),
    createLibraryComponent('media-steps-right-funnel', 'paragraph', '#1d4ed8', {
      variant: 'media-steps-right',
      eyebrow: 'Process',
      title: 'Break the workflow into clear steps while the product visual stays visible on the right',
      text: 'Use this when the section needs to teach the flow instead of only describing it.',
      items: ['Choose the template and open the detail page', 'Adjust the editor content in place without leaving the page', 'Publish the builder output into the static detail page'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Right-side workflow visual'
    }, 0.61),
    createLibraryComponent('media-steps-left-onboarding', 'paragraph', '#0f766e', {
      variant: 'media-steps-left',
      eyebrow: 'Onboarding',
      title: 'Lead with the visual first and use the copy column for a numbered setup sequence',
      text: 'This works for implementation, onboarding, and guided product flows where order matters.',
      items: ['Pick the module mix for the detail page', 'Edit copy and media blocks in the builder area', 'Save draft or publish the final page output'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Left-side setup visual'
    }, 0.61),
    createLibraryComponent('media-proof-left', 'paragraph', '#1d4ed8', {
      variant: 'media-left',
      eyebrow: 'Use case',
      title: 'Let the visual lead while the copy explains the business outcome',
      text: 'This version works for before-and-after style messaging, conversion use cases, or sections where the screenshot should establish confidence first.',
      items: ['Keep browsing and editing on one route', 'Use the visual to anchor the promise immediately', 'Explain the workflow without pushing users elsewhere'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Template detail output'
    }, 0.63),
    createLibraryComponent('media-editorial-columns', 'paragraph', '#7c3aed', {
      variant: 'copy-columns',
      eyebrow: 'Deep dive',
      title: 'Use a wider editorial split when the page needs richer explanation without becoming dense',
      text: 'Break the message into a clearer reading rhythm: one side frames the promise, the other side gives the operational detail users need before they commit.',
      items: ['Frame the business case with a sharper opening', 'Use the second column for specifics that remove hesitation', 'Keep the section readable without collapsing into a wall of text'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__'
    }, 0.7),
    createLibraryComponent('media-band-story', 'paragraph', '#1f2937', {
      variant: 'media-band',
      eyebrow: 'Story block',
      title: 'Use a wide top image when the preview itself needs to carry the section before the copy lands',
      text: 'This layout works well for editor walkthroughs, mockup showcases, and high-visual product sections where the image should dominate the first read.',
      items: ['Wide visual first impression', 'Supporting points directly below the image', 'Better pacing for long-form SEO detail pages'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Wide visual story'
    }, 0.61),
    createLibraryComponent('media-offset-left-case', 'paragraph', '#0f766e', {
      variant: 'media-offset-left',
      eyebrow: 'Case detail',
      title: 'Offset the visual on the left when the copy needs to feel more editorial and less like a standard split section',
      text: 'This version gives the image more physical weight while the copy sits in a cleaner reading column, which is useful for case studies and detailed product explanations.',
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Editorial case layout'
    }, 0.59),
    createLibraryComponent('media-offset-right-showcase', 'paragraph', '#9a3412', {
      variant: 'media-offset-right',
      eyebrow: 'Showcase detail',
      title: 'Offset the visual on the right when you want the copy to lead and the preview to reinforce it with more presence',
      text: 'This is a stronger product-detail layout for sections that need clearer narrative structure without collapsing into a plain two-column split.',
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Offset visual showcase'
    }, 0.59),
    createLibraryComponent('media-compare-dual-proof', 'paragraph', '#334155', {
      variant: 'media-compare-dual',
      eyebrow: 'Compare',
      title: 'Use two visuals side by side when the section needs a real before-and-after or option comparison',
      text: 'This is for sections where one image is not enough and the decision depends on visual contrast.',
      items: ['Show two states without forcing the user to imagine the gap', 'Keep the explanation in one copy column', 'Use captions to make the comparison legible at a glance'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Before state',
      secondaryImageUrl: '__template_thumbnail__',
      secondaryImageAlt: '__template_name__',
      secondaryImageCaption: 'After state'
    }, 0.56),
    createLibraryComponent('media-gallery-dual-story', 'paragraph', '#5b21b6', {
      variant: 'media-gallery-dual',
      eyebrow: 'Gallery pair',
      title: 'Use a two-image gallery when the section needs more visual coverage without turning into a slider',
      text: 'Good for product detail pages that need two complementary views under one block of copy.',
      items: ['Top copy introduces the visual context', 'Two supporting images carry the proof', 'Use short bullets to keep the section tight'],
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Primary visual',
      secondaryImageUrl: '__template_thumbnail__',
      secondaryImageAlt: '__template_name__',
      secondaryImageCaption: 'Secondary visual'
    }, 0.55),
    createLibraryComponent('media-showcase-right', 'paragraph', '#9a3412', {
      variant: 'media-right',
      eyebrow: 'Showcase',
      title: 'Pair a large visual with supporting copy for pages that sell through the template preview itself',
      text: 'A stronger visual-first block for fashion, packaging, and mockup pages where the rendered asset is doing most of the persuasion.',
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Visual showcase'
    }, 0.61)
  ]),
  createLibraryGroup('features', '核心功能展示（3点）', [
    createLibraryComponent('features-three-up', 'features', '#1d4ed8', {
      variant: 'features-grid',
      eyebrow: 'How it works',
      title: 'Explain the core capabilities in three hard, usable points',
      text: 'Keep this section concrete. Users should understand the mechanism, not just the promise.',
      stats: [
        { label: 'Visual page builder', value: 'Assemble SEO content above and below the fixed editor area without hand coding every detail page.' },
        { label: 'Embedded editing flow', value: 'Keep browsing, previewing, and editing in one place instead of sending users into a second route.' },
        { label: 'Publishable static output', value: 'Save and publish content that can feed the actual detail-page output and prerender pipeline.' }
      ]
    }, 0.73),
    createLibraryComponent('features-strip', 'features', '#0f766e', {
      variant: 'features-strip',
      eyebrow: 'Capability strip',
      title: 'A narrower feature band for pages that need a lighter functional summary',
      text: 'This version spends less height and still tells users how the system delivers value.',
      stats: [
        { label: 'Drag components', value: 'Move ready-made SEO sections into place.' },
        { label: 'Edit in context', value: 'Change content while seeing the real output.' },
        { label: 'Ship static pages', value: 'Publish content into detail-page generation.' }
      ]
    }, 0.79)
  ]),
  createLibraryGroup('testimonials', '用户评价/成功案例', [
    createLibraryComponent('testimonials-grid', 'testimonials', '#5b21b6', {
      variant: 'testimonials-grid',
      eyebrow: 'What changed',
      title: 'Use direct customer language to prove the workflow actually moves metrics',
      text: 'Keep the quotes tight and specific so they read like evidence, not decoration.',
      faqs: [
        { question: 'Founder, streetwear label', answer: 'We stopped losing qualified traffic between the template page and the editor. The new flow gave us a page that actually converts.' },
        { question: 'Creative operations lead', answer: 'The builder let us reuse high-performing SEO blocks instead of rewriting every detail page from scratch.' }
      ]
    }, 0.69),
    createLibraryComponent('testimonials-spotlight', 'testimonials', '#7c3aed', {
      variant: 'testimonials-spotlight',
      eyebrow: 'Success story',
      title: 'A spotlight format for one stronger case and one supporting proof point',
      text: 'Use this when one customer story is carrying the section.',
      faqs: [
        { question: 'Growth manager, apparel SaaS', answer: 'Embedding the editor on the detail page removed a step, improved session depth, and gave sales a cleaner inbound conversation.' },
        { question: 'Design director', answer: 'We now treat the page as both a ranking asset and a conversion asset.' }
      ]
    }, 0.67)
  ]),
  createLibraryGroup('scarcity', '倒计时+稀缺提示', [
    createLibraryComponent('scarcity-countdown', 'scarcity', '#9a3412', {
      variant: 'scarcity-counter',
      eyebrow: 'Limited window',
      title: 'Use scarcity only when the page needs a real push into immediate action',
      text: 'This block should feel like a deadline, not a gimmick.',
      items: ['Early access closes soon', 'Review queue is capped'],
      stats: [
        { label: 'Days', value: '03' },
        { label: 'Hours', value: '12' },
        { label: 'Spots', value: '18' }
      ],
      primaryLabel: 'Claim access',
      primaryUrl: '/mockups'
    }, 0.76),
    createLibraryComponent('scarcity-banner', 'scarcity', '#7c2d12', {
      variant: 'scarcity-banner',
      eyebrow: 'Last call',
      title: 'A tighter horizontal scarcity band for lower-page urgency',
      text: 'Best after proof sections or pricing-sensitive copy.',
      items: ['Priority onboarding this week', 'Limited implementation slots'],
      stats: [
        { label: 'Launch slots', value: '08' },
        { label: 'Days left', value: '02' },
        { label: 'Responses', value: 'Fast' }
      ],
      primaryLabel: 'Reserve now',
      primaryUrl: '/pricing'
    }, 0.79)
  ]),
  createLibraryGroup('form', '表单（完整版）', [
    createLibraryComponent('form-full-capture', 'form', '#0f172a', {
      variant: 'form-full',
      eyebrow: 'Lead capture',
      title: 'Put the full form near the bottom when the page has already done the persuasion',
      text: 'This is the final collection block for qualified visitors.',
      items: ['Work email', 'Brand name', 'Monthly orders', 'Primary goal'],
      primaryLabel: 'Submit',
      primaryUrl: '/mockups'
    }, 0.78),
    createLibraryComponent('form-compact-capture', 'form', '#334155', {
      variant: 'form-compact',
      eyebrow: 'Quick inquiry',
      title: 'Use the compact version when the page needs a cleaner intake block',
      text: 'A lighter form for pages that still need conversion without ending on a heavy layout.',
      items: ['Email', 'Brand', 'Goal'],
      primaryLabel: 'Send request',
      primaryUrl: '/mockups'
    }, 0.8)
  ]),
  createLibraryGroup('faq', 'FAQ', [
    createLibraryComponent('faq-resolution-stack', 'faq', '#4338ca', {
      variant: 'faq-list',
      eyebrow: 'Last objections',
      title: 'Resolve the final questions before the user bounces or hesitates',
      text: 'Use FAQs to remove friction, not to pad the page.',
      faqs: [
        { question: 'Can the page render before any project is created?', answer: 'Yes. Browse mode can show the page and editor area before the user starts editing.' },
        { question: 'Can published content feed static pages?', answer: 'Yes. Saved builder content can be used in generated detail-page output.' }
      ]
    }, 0.69),
    createLibraryComponent('faq-grid-resolution', 'faq', '#0f766e', {
      variant: 'faq-grid',
      eyebrow: 'Quick answers',
      title: 'Use the grid when you need several short operational answers',
      text: 'This is the denser version for compatibility, workflow, and publishing questions.',
      faqs: [
        { question: 'Draft + publish?', answer: 'Both are supported.' },
        { question: 'Static output?', answer: 'Yes, after publish.' },
        { question: 'Embedded editor?', answer: 'Yes, inside the detail page.' },
        { question: 'Reusable blocks?', answer: 'Yes, via the builder.' }
      ]
    }, 0.71)
  ]),
  createLibraryGroup('cta', '底部CTA', [
    createLibraryComponent('cta-inline-close', 'cta', '#111827', {
      variant: 'cta-inline',
      eyebrow: 'Final move',
      title: 'Close with one decisive action and one fallback path',
      text: 'This is the cleanest finish when the page has already done enough selling.',
      primaryLabel: 'Open editor',
      primaryUrl: '/mockups',
      secondaryLabel: 'Browse library',
      secondaryUrl: '/templates'
    }, 0.81),
    createLibraryComponent('cta-visual-finish', 'cta', '#0f766e', {
      variant: 'cta-split',
      eyebrow: 'Visual close',
      title: 'End with the action and the product visual in the same section',
      text: 'Use this when the image should still be helping at the end of the page.',
      primaryLabel: 'Use this template',
      primaryUrl: '/mockups',
      secondaryLabel: 'See all mockups',
      secondaryUrl: '/mockups',
      imageUrl: '__template_thumbnail__',
      imageAlt: '__template_name__',
      imageCaption: 'Selected template'
    }, 0.64)
  ])
];

const libraryComponents: LibraryComponent[] = libraryGroups.flatMap((group) => group.items);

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
  editorConfig: { textStyles: {}, imageStyles: {}, buttonStyles: {} }
});

const normalizeSection = (section: any): BuilderSection => {
  const type = isSectionType(section?.type) ? section.type : 'paragraph';
  const fallback = createSection(type);
  const variant = getVariantOptions(type).some((item) => item.value === section?.variant)
    ? section.variant
    : getDefaultVariant(type);

  return {
    id: section?.id || uid(),
    type,
    variant,
    eyebrow: section?.eyebrow || fallback.eyebrow,
    title: section?.title || '',
    text: section?.text || fallback.text,
    align: section?.align === 'center' ? 'center' : 'left',
    imageUrl: section?.imageUrl || '',
    imageAlt: section?.imageAlt || '',
    imageCaption: section?.imageCaption || '',
    secondaryImageUrl: section?.secondaryImageUrl || '',
    secondaryImageAlt: section?.secondaryImageAlt || '',
    secondaryImageCaption: section?.secondaryImageCaption || '',
    items: Array.isArray(section?.items) ? section.items.map((item: unknown) => String(item || '')) : [...fallback.items],
    stats: Array.isArray(section?.stats)
      ? section.stats.map((item: any) => ({ label: item?.label || '', value: item?.value || '' }))
      : fallback.stats.map((item) => ({ ...item })),
    faqs: Array.isArray(section?.faqs)
      ? section.faqs.map((item: any) => ({ question: item?.question || '', answer: item?.answer || '' }))
      : fallback.faqs.map((item) => ({ ...item })),
    primaryLabel: section?.primaryLabel || fallback.primaryLabel,
    primaryUrl: section?.primaryUrl || fallback.primaryUrl,
    secondaryLabel: section?.secondaryLabel || '',
    secondaryUrl: section?.secondaryUrl || '',
    editorConfig: normalizeEditorConfig(section?.editorConfig)
  };
};

const resolveLibraryString = (value?: string) => {
  if (value === '__template_thumbnail__') return templateThumbnail.value;
  if (value === '__template_name__') return templateName.value;
  return value || '';
};

const buildSectionFromDefaults = (
  type: SectionType,
  defaults: Partial<BuilderSection>,
  id: string
): BuilderSection => {
  const base = createSection(type);
  return normalizeSection({
    ...base,
    ...defaults,
    id,
    imageUrl: resolveLibraryString(defaults.imageUrl),
    imageAlt: resolveLibraryString(defaults.imageAlt),
    imageCaption: resolveLibraryString(defaults.imageCaption),
    secondaryImageUrl: resolveLibraryString(defaults.secondaryImageUrl),
    secondaryImageAlt: resolveLibraryString(defaults.secondaryImageAlt),
    secondaryImageCaption: resolveLibraryString(defaults.secondaryImageCaption),
    items: Array.isArray(defaults.items) ? [...defaults.items] : [...base.items],
    stats: Array.isArray(defaults.stats)
      ? defaults.stats.map((item) => ({ ...item }))
      : base.stats.map((item) => ({ ...item })),
    faqs: Array.isArray(defaults.faqs)
      ? defaults.faqs.map((item) => ({ ...item }))
      : base.faqs.map((item) => ({ ...item }))
  });
};

const getLibraryPreviewSection = (component: LibraryComponent) =>
  buildSectionFromDefaults(component.type, component.defaults, component.key);

const createSectionFromLibrary = (componentKey: string): BuilderSection | null => {
  const component = libraryComponents.find((item) => item.key === componentKey);
  if (!component) return null;

  return buildSectionFromDefaults(component.type, component.defaults, uid());
};

const showTextField = (_type: SectionType) => true;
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

const duplicateSection = (target: SectionTarget, index: number) => {
  const source = form[target][index];
  if (!source) return;
  form[target].splice(index + 1, 0, {
    ...source,
    id: uid(),
    items: [...source.items],
    stats: source.stats.map((item) => ({ ...item })),
    faqs: source.faqs.map((item) => ({ ...item })),
    editorConfig: cloneEditorConfig(source.editorConfig)
  });
};

const removeSection = (target: SectionTarget, index: number) => {
  form[target].splice(index, 1);
};

const resetDragState = () => {
  dragState.sourceKind = null;
  dragState.sourceList = null;
  dragState.sourceIndex = -1;
  dragState.sourceId = '';
  dragState.sourceComponentKey = '';
  dragState.sourceType = null;
  dragState.targetList = null;
  dragState.targetIndex = -1;
};

const handleLibraryDragStart = (componentKey: string) => {
  const component = libraryComponents.find((item) => item.key === componentKey);
  if (!component) return;
  dragState.sourceKind = 'library';
  dragState.sourceComponentKey = componentKey;
  dragState.sourceType = component.type;
  dragState.sourceId = `library-${componentKey}`;
};

const handleExistingDragStart = (target: SectionTarget, index: number) => {
  const source = form[target][index];
  if (!source) return;
  dragState.sourceKind = 'existing';
  dragState.sourceList = target;
  dragState.sourceIndex = index;
  dragState.sourceId = source.id;
  dragState.targetList = target;
  dragState.targetIndex = index;
};

const handleDragOver = (target: SectionTarget, index: number) => {
  dragState.targetList = target;
  dragState.targetIndex = index;
};

const handleDrop = (target: SectionTarget, index: number) => {
  if (!dragState.sourceKind) return;

  if (dragState.sourceKind === 'library' && dragState.sourceComponentKey) {
    const section = createSectionFromLibrary(dragState.sourceComponentKey);
    if (section) form[target].splice(index, 0, section);
    resetDragState();
    return;
  }

  if (dragState.sourceKind === 'existing' && dragState.sourceList) {
    const sourceList = dragState.sourceList;
    const sourceIndex = dragState.sourceIndex;
    const [item] = form[sourceList].splice(sourceIndex, 1);
    if (!item) {
      resetDragState();
      return;
    }

    let insertIndex = index;
    if (sourceList === target && sourceIndex < index) insertIndex -= 1;
    form[target].splice(Math.max(insertIndex, 0), 0, item);
  }

  resetDragState();
};

const handleDragEnd = () => {
  resetDragState();
};

const isDropTarget = (target: SectionTarget, index: number) =>
  dragState.targetList === target && dragState.targetIndex === index;

const buildSectionPayload = (section: BuilderSection) => ({
  id: section.id,
  type: section.type,
  variant: section.variant.trim(),
  eyebrow: section.eyebrow.trim(),
  title: section.title.trim(),
  text: section.text.trim(),
  align: section.align,
  imageUrl: section.imageUrl.trim(),
  imageAlt: section.imageAlt.trim(),
  imageCaption: section.imageCaption.trim(),
  secondaryImageUrl: section.secondaryImageUrl.trim(),
  secondaryImageAlt: section.secondaryImageAlt.trim(),
  secondaryImageCaption: section.secondaryImageCaption.trim(),
  items: section.items.map((item) => item.trim()).filter(Boolean),
  stats: section.stats
    .map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
    .filter((item) => item.label || item.value),
  faqs: section.faqs
    .map((item) => ({ question: item.question.trim(), answer: item.answer.trim() }))
    .filter((item) => item.question || item.answer),
  primaryLabel: section.primaryLabel.trim(),
  primaryUrl: section.primaryUrl.trim(),
  secondaryLabel: section.secondaryLabel.trim(),
  secondaryUrl: section.secondaryUrl.trim(),
  editorConfig: cloneEditorConfig(section.editorConfig)
});

const buildSeoBuilderPayload = (status: 'draft' | 'published') => ({
  version: form.version || 1,
  status,
  publishedAt: status === 'published' ? new Date().toISOString() : null,
  topSections: form.topSections.map(buildSectionPayload),
  bottomSections: form.bottomSections.map(buildSectionPayload)
});

const loadTemplate = async () => {
  loading.value = true;
  try {
    const response: any = await templateApi.getById(route.params.id as string);
    const template = response.template || {};
    templateName.value = template.name || '';
    templateThumbnail.value = template.thumbnail || '';
    form.version = template.seoBuilder?.version || 1;
    form.topSections = Array.isArray(template.seoBuilder?.topSections)
      ? template.seoBuilder.topSections.map(normalizeSection)
      : [];
    form.bottomSections = Array.isArray(template.seoBuilder?.bottomSections)
      ? template.seoBuilder.bottomSections.map(normalizeSection)
      : [];
  } catch {
    ElMessage.error('加载模板失败');
  } finally {
    loading.value = false;
  }
};

const handleSaveDraft = async () => {
  savingDraft.value = true;
  try {
    await templateApi.update(route.params.id as string, {
      seoBuilder: buildSeoBuilderPayload('draft')
    });
    ElMessage.success('SEO 草稿已保存');
  } catch {
    ElMessage.error('保存失败');
  } finally {
    savingDraft.value = false;
  }
};

const handlePublish = async () => {
  publishing.value = true;
  try {
    const response: any = await templateApi.update(route.params.id as string, {
      seoBuilder: buildSeoBuilderPayload('published')
    });
    if (response?.rebuild?.triggered) {
      ElMessage.success('SEO 内容已发布，已触发静态重建');
    } else {
      ElMessage.success('SEO 内容已发布');
    }
  } catch {
    ElMessage.error('发布失败');
  } finally {
    publishing.value = false;
  }
};

watch(() => route.params.id, loadTemplate, { immediate: true });
</script>

<style scoped>
.seo-builder-page {
  --builder-paper: #f6f9fc;
  --builder-paper-2: #e8eff7;
  --builder-ink: #0f172a;
  --builder-muted: #526071;
  --builder-line: rgba(15, 23, 42, 0.14);
  --builder-line-strong: rgba(15, 23, 42, 0.28);
  --builder-accent: #0f172a;
  min-height: 100vh;
  padding: 0 20px 20px;
  background:
    linear-gradient(rgba(15, 23, 42, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(15, 23, 42, 0.035) 1px, transparent 1px),
    linear-gradient(180deg, var(--builder-paper) 0%, var(--builder-paper-2) 100%);
  background-size: 28px 28px, 28px 28px, auto;
  color: var(--builder-ink);
  font-family: "Avenir Next", "PingFang SC", sans-serif;
}

.builder-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  min-height: 80px;
  padding: 14px 0;
  border-bottom: 1px solid var(--builder-line-strong);
  background:
    linear-gradient(180deg, rgba(246, 249, 252, 0.96), rgba(238, 244, 250, 0.9));
  backdrop-filter: blur(14px);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.topbar-title {
  display: grid;
  gap: 2px;
}

.topbar-title h1 {
  margin: 0;
  font: 700 32px/0.96 "Iowan Old Style", "Songti SC", "Noto Serif SC", serif;
  letter-spacing: -0.04em;
  color: var(--builder-ink);
}

.topbar-title span {
  font-size: 13px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--builder-muted);
}

.builder-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.builder-actions :deep(.el-button),
.back-link {
  height: 42px;
  padding-inline: 16px;
  border-radius: 0;
  letter-spacing: 0.04em;
}

.builder-actions :deep(.el-button--primary) {
  border-color: var(--builder-ink);
  background: var(--builder-ink);
}

.builder-layout {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 34px;
  align-items: start;
  padding-top: 24px;
}

.component-sidebar {
  position: sticky;
  top: 88px;
  max-height: calc(100vh - 108px);
  overflow: auto;
}

.sidebar-rail {
  display: grid;
  gap: 20px;
  padding-right: 18px;
  border-right: 1px solid var(--builder-line);
}

.library-groups {
  display: grid;
  gap: 26px;
}

.library-group {
  display: grid;
  gap: 10px;
}

.library-group-title {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--builder-muted);
}

.panel-head,
.zone-head,
.canvas-header-copy {
  display: grid;
  gap: 4px;
}

.panel-head span,
.zone-head span,
.editor-divider span,
.canvas-header-copy span {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--builder-muted);
}

.panel-head strong,
.zone-head strong,
.editor-divider strong,
.canvas-header-copy strong {
  font: 700 26px/1.02 "Iowan Old Style", "Songti SC", "Noto Serif SC", serif;
  letter-spacing: -0.03em;
  color: var(--builder-ink);
}

.panel-copy,
.editor-divider p,
.canvas-header-copy p {
  margin: 0;
  color: var(--builder-muted);
  line-height: 1.7;
}

.library-list {
  display: grid;
  gap: 0;
}

.library-item {
  display: block;
  padding: 18px 0;
  border-bottom: 1px solid var(--builder-line);
  cursor: grab;
  transition: transform 0.18s ease, background-color 0.18s ease;
}

.library-item:hover {
  transform: translateX(4px);
  background: linear-gradient(90deg, rgba(14, 116, 144, 0.06), transparent 60%);
}

.library-item-main {
  display: grid;
  gap: 0;
  min-width: 0;
  padding-left: 16px;
  border-left: 3px solid var(--library-accent);
  overflow: hidden;
}

.library-preview-frame {
  --library-scale: 0.76;
  min-width: 0;
  overflow: hidden;
}

.library-item.is-headline .library-preview-frame,
.library-item.is-paragraph .library-preview-frame,
.library-item.is-faq .library-preview-frame {
  --library-scale: 0.72;
}

.library-item.is-stats .library-preview-frame,
.library-item.is-checklist .library-preview-frame,
.library-item.is-cta .library-preview-frame {
  --library-scale: 0.8;
}

.library-render {
  pointer-events: none;
  zoom: var(--library-scale);
}

@supports not (zoom: 1) {
  .library-render {
    width: calc(100% / var(--library-scale));
    transform: scale(var(--library-scale));
    transform-origin: top left;
    margin-bottom: -80px;
  }
}

.library-render :deep(.seo-sections) {
  gap: 0;
}

.library-render :deep(.seo-section) {
  min-width: 0;
  padding: 10px 0 8px;
  border-top-color: color-mix(in srgb, var(--library-accent) 26%, transparent);
}

.library-render :deep(.section-title) {
  min-width: 0;
  max-width: none;
  font-size: clamp(16px, 1.6vw, 20px);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.library-render :deep(.section-text),
.library-render :deep(.section-media-caption),
.library-render :deep(.paragraph-point p),
.library-render :deep(.faq-item p),
.library-render :deep(.checklist-item span),
.library-render :deep(.faq-item h3) {
  font-size: 12px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.library-render :deep(.section-text),
.library-render :deep(.paragraph-point p),
.library-render :deep(.faq-item p),
.library-render :deep(.checklist-item span) {
  -webkit-line-clamp: 2;
}

.library-render :deep(.faq-item h3) {
  -webkit-line-clamp: 1;
}

.library-render :deep(.section-media-caption) {
  -webkit-line-clamp: 1;
}

.library-render :deep(.section-shell) {
  min-width: 0;
  gap: 12px;
}

.library-render :deep(.section-copy),
.library-render :deep(.section-aux),
.library-render :deep(.section-media),
.library-render :deep(.hero-shell),
.library-render :deep(.logos-shell),
.library-render :deep(.pain-shell),
.library-render :deep(.features-shell),
.library-render :deep(.testimonials-shell),
.library-render :deep(.scarcity-shell),
.library-render :deep(.form-shell),
.library-render :deep(.faq-shell),
.library-render :deep(.cta-shell),
.library-render :deep(.legacy-shell) {
  min-width: 0;
  gap: 10px;
}

.library-render :deep(.hero-points) {
  gap: 8px;
}

.library-render :deep(.hero-point) {
  font-size: 11px;
}

.library-render :deep(.field-shell span),
.library-render :deep(.logo-wordmark),
.library-render :deep(.testimonial-item strong),
.library-render :deep(.paragraph-step-index),
.library-render :deep(.countdown-item span) {
  font-size: 10px;
}

.library-render :deep(.field-shell input) {
  min-height: 34px;
}

.library-render :deep(.variant-copy-columns .section-copy),
.library-render :deep(.variant-hero-split .section-shell),
.library-render :deep(.variant-media-steps-left .section-shell),
.library-render :deep(.variant-media-steps-right .section-shell),
.library-render :deep(.variant-media-band .section-shell),
.library-render :deep(.variant-media-left .section-shell),
.library-render :deep(.variant-media-right .section-shell),
.library-render :deep(.variant-stats-split .section-shell),
.library-render :deep(.variant-list-columns .section-shell),
.library-render :deep(.variant-faq-columns .section-shell),
.library-render :deep(.variant-cta-split .section-shell),
.library-render :deep(.hero-shell),
.library-render :deep(.cta-shell),
.library-render :deep(.features-list),
.library-render :deep(.testimonials-list),
.library-render :deep(.lead-form-grid),
.library-render :deep(.logos-list),
.library-render :deep(.faq-list),
.library-render :deep(.scarcity-countdown),
.library-render :deep(.section-stats),
.library-render :deep(.variant-pain-split .pain-body),
.library-render :deep(.variant-scarcity-banner .scarcity-body),
.library-render :deep(.variant-media-band .legacy-shell),
.library-render :deep(.variant-media-steps-left .legacy-shell),
.library-render :deep(.variant-media-steps-right .legacy-shell),
.library-render :deep(.variant-media-offset-left .legacy-shell),
.library-render :deep(.variant-media-offset-right .legacy-shell),
.library-render :deep(.variant-media-compare-dual .legacy-shell),
.library-render :deep(.variant-media-gallery-dual .legacy-shell),
.library-render :deep(.variant-media-left .legacy-shell),
.library-render :deep(.variant-media-right .legacy-shell),
.library-render :deep(.variant-stats-split .legacy-shell),
.library-render :deep(.variant-list-columns .legacy-shell),
.library-render :deep(.variant-copy-columns .legacy-shell) {
  grid-template-columns: 1fr;
  gap: 12px;
}

.library-render :deep(.variant-hero-split .hero-copy),
.library-render :deep(.variant-hero-split .hero-form),
.library-render :deep(.variant-hero-split .hero-media) {
  grid-column: auto;
  grid-row: auto;
}

.library-render :deep(.variant-media-offset-right .legacy-shell .section-copy),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-copy) {
  padding-top: 0;
}

.library-render :deep(.variant-media-right .legacy-shell .section-copy),
.library-render :deep(.variant-media-right .legacy-shell .section-aux),
.library-render :deep(.variant-media-right .legacy-shell .section-media),
.library-render :deep(.variant-media-steps-right .legacy-shell .section-copy),
.library-render :deep(.variant-media-steps-right .legacy-shell .section-aux),
.library-render :deep(.variant-media-steps-right .legacy-shell .section-media),
.library-render :deep(.variant-media-left .legacy-shell .section-copy),
.library-render :deep(.variant-media-left .legacy-shell .section-aux),
.library-render :deep(.variant-media-left .legacy-shell .section-media),
.library-render :deep(.variant-media-steps-left .legacy-shell .section-copy),
.library-render :deep(.variant-media-steps-left .legacy-shell .section-aux),
.library-render :deep(.variant-media-steps-left .legacy-shell .section-media),
.library-render :deep(.variant-media-compare-dual .legacy-shell .section-copy),
.library-render :deep(.variant-media-compare-dual .legacy-shell .section-aux),
.library-render :deep(.variant-media-compare-dual .legacy-shell .section-media-pair),
.library-render :deep(.variant-media-gallery-dual .legacy-shell .section-media-pair),
.library-render :deep(.variant-media-offset-right .legacy-shell .section-copy),
.library-render :deep(.variant-media-offset-right .legacy-shell .section-aux),
.library-render :deep(.variant-media-offset-right .legacy-shell .section-media),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-copy),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-aux),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-media) {
  grid-column: auto;
  grid-row: auto;
}

.library-render :deep(.variant-media-offset-right .legacy-shell .section-media),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-media) {
  margin-top: 0;
}

.library-render :deep(.variant-media-band .legacy-shell .section-media),
.library-render :deep(.variant-media-left .legacy-shell .section-media),
.library-render :deep(.variant-media-steps-left .legacy-shell .section-media),
.library-render :deep(.variant-media-compare-dual .legacy-shell .section-media-pair),
.library-render :deep(.variant-media-gallery-dual .legacy-shell .section-media-pair),
.library-render :deep(.variant-media-offset-left .legacy-shell .section-media) {
  order: 0;
}

.library-render :deep(.section-media-pair) {
  min-width: 0;
  grid-template-columns: 1fr;
  gap: 10px;
}

.library-render :deep(.section-stats),
.library-render :deep(.scarcity-countdown) {
  gap: 8px;
}

.library-render :deep(.stat-item strong),
.library-render :deep(.countdown-item strong) {
  font-size: 20px;
}

.library-render :deep(.checklist-item),
.library-render :deep(.paragraph-point),
.library-render :deep(.faq-item),
.library-render :deep(.stat-item),
.library-render :deep(.feature-item),
.library-render :deep(.testimonial-item),
.library-render :deep(.countdown-item),
.library-render :deep(.pain-item),
.library-render :deep(.logo-wordmark) {
  padding-top: 10px;
}

.library-render :deep(.section-media img),
.library-render :deep(.section-media-fill) {
  aspect-ratio: 16 / 8;
  max-height: 112px;
}

.builder-canvas {
  min-width: 0;
}

.canvas-flow {
  display: grid;
  gap: 28px;
}

.canvas-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px;
  align-items: end;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--builder-line-strong);
}

.canvas-header-meter {
  display: grid;
  justify-items: end;
  gap: 2px;
}

.canvas-header-meter strong {
  font: 700 42px/0.9 "Iowan Old Style", "Songti SC", "Noto Serif SC", serif;
  color: var(--builder-ink);
}

.canvas-header-meter span {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--builder-muted);
}

.canvas-zone {
  display: grid;
  gap: 16px;
}

.drop-slot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 58px;
  border-top: 1px dashed var(--builder-line-strong);
  border-bottom: 1px dashed var(--builder-line-strong);
  color: var(--builder-muted);
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.56), rgba(232, 239, 247, 0.2));
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.drop-slot::after {
  content: "";
  display: block;
  width: 64px;
  height: 2px;
  background: var(--builder-line-strong);
}

.drop-slot.slim {
  min-height: 40px;
}

.drop-slot.slim::after {
  width: 42px;
  height: 1px;
}

.drop-slot.active {
  border-color: #0f172a;
  background: rgba(14, 116, 144, 0.1);
  color: var(--builder-ink);
}

.drop-slot.active::after {
  background: var(--builder-ink);
}

.builder-section {
  --section-accent: var(--builder-accent);
  display: grid;
  gap: 18px;
  padding: 18px 0 22px;
  border-bottom: 1px solid var(--builder-line-strong);
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--section-accent) 5%, rgba(248, 251, 255, 0.6)), transparent 44%);
  transition: opacity 0.2s ease;
}

.builder-section.type-headline {
  --section-accent: #ef4444;
}

.builder-section.type-paragraph {
  --section-accent: #0ea5e9;
}

.builder-section.type-stats {
  --section-accent: #22c55e;
}

.builder-section.type-checklist {
  --section-accent: #0f766e;
}

.builder-section.type-faq {
  --section-accent: #6366f1;
}

.builder-section.type-cta {
  --section-accent: #111827;
}

.builder-section.dragging {
  opacity: 0.55;
}

.builder-section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-left: 18px;
  border-left: 4px solid var(--section-accent);
}

.builder-section-meta,
.builder-section-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.drag-handle {
  display: inline-grid;
  gap: 3px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: grab;
}

.drag-handle span {
  display: block;
  width: 14px;
  height: 2px;
  background: var(--builder-muted);
}

.builder-section-body {
  display: block;
  gap: 22px;
}

.builder-section-body > :first-child {
  display: block;
  width: 100%;
  min-width: 0;
}

.builder-section-body > :deep(.section-form) {
  display: block;
  width: 100%;
  min-width: 0;
  margin-top: 22px;
}

.section-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.section-form :deep(.el-input__wrapper),
.section-form :deep(.el-textarea__inner),
.section-form :deep(.el-select__wrapper) {
  border-radius: 0;
  box-shadow: none;
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid var(--builder-line);
}

.section-form :deep(.el-input__wrapper.is-focus),
.section-form :deep(.el-select__wrapper.is-focused) {
  border-color: var(--builder-ink);
}

.section-form :deep(.el-radio-group) {
  display: flex;
  gap: 8px;
}

.section-form :deep(.el-radio-button__inner) {
  border-radius: 0;
  box-shadow: none;
}

.section-form :deep(.el-tag) {
  border-radius: 0;
}

.editor-block {
  display: grid;
  gap: 10px;
}

.inline-row,
.inline-grid {
  display: grid;
  gap: 10px;
}

.inline-row {
  grid-template-columns: minmax(0, 1fr) auto;
}

.inline-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
}

.media-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.cta-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.faq-editor-row {
  display: grid;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--builder-line);
}

.editor-divider {
  display: grid;
  gap: 10px;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  padding: 26px 0;
  border-top: 2px solid var(--builder-line-strong);
  border-bottom: 2px solid var(--builder-line-strong);
  background:
    linear-gradient(90deg, rgba(15, 23, 42, 0.02), rgba(14, 116, 144, 0.08), rgba(15, 23, 42, 0.02));
}

.editor-divider::before,
.editor-divider::after {
  content: "";
  height: 1px;
  background: var(--builder-line-strong);
}

@media (max-width: 1280px) {
  .builder-layout {
    grid-template-columns: 1fr;
  }

  .component-sidebar {
    position: static;
    max-height: none;
  }

  .sidebar-rail {
    padding-right: 0;
    border-right: none;
  }

  .builder-section-body > :first-child {
    width: 100%;
    min-width: 0;
  }

  .builder-section-body > :deep(.section-form) {
    width: 100%;
    min-width: 0;
  }
}

@media (max-width: 768px) {
  .seo-builder-page {
    padding: 0 12px 12px;
  }

  .builder-topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .topbar-left {
    flex-direction: column;
    align-items: flex-start;
  }

  .builder-layout {
    gap: 24px;
  }

  .canvas-header {
    grid-template-columns: 1fr;
  }

  .canvas-header-meter {
    justify-items: start;
  }

  .inline-row,
  .inline-grid,
  .cta-grid {
    grid-template-columns: 1fr;
  }

  .section-stats {
    grid-template-columns: 1fr 1fr;
  }

  .editor-divider {
    grid-template-columns: 1fr;
    justify-items: start;
    text-align: left;
  }

  .editor-divider::before,
  .editor-divider::after {
    display: none;
  }
}
</style>
