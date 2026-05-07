import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';

type SeoBuilderSection = {
  id: string;
  type: 'hero' | 'logos' | 'pain' | 'features' | 'testimonials' | 'scarcity' | 'form' | 'faq' | 'cta' | 'headline' | 'paragraph' | 'stats' | 'checklist';
  variant?: string;
  eyebrow?: string;
  title?: string;
  text?: string;
  align?: 'left' | 'center';
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  secondaryImageUrl?: string;
  secondaryImageAlt?: string;
  secondaryImageCaption?: string;
  items?: string[];
  stats?: Array<{ label: string; value: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  primaryLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  editorConfig?: {
    textStyles?: Record<string, {
      fontFamily?: string;
      fontSize?: number;
      color?: string;
      textAlign?: 'left' | 'center' | 'right';
      lineHeight?: number;
    }>;
    imageStyles?: Record<string, {
      title?: string;
      opacity?: number;
      radius?: number;
    }>;
    buttonStyles?: Record<string, {
      radius?: number;
      backgroundColor?: string;
      textColor?: string;
      icon?: string;
    }>;
  };
};

const normalizeEditorConfig = (value: any) => ({
  textStyles: value?.textStyles && typeof value.textStyles === 'object' ? value.textStyles : {},
  imageStyles: value?.imageStyles && typeof value.imageStyles === 'object' ? value.imageStyles : {},
  buttonStyles: value?.buttonStyles && typeof value.buttonStyles === 'object' ? value.buttonStyles : {}
});

export interface Template {
  _id: string;
  name: string;
  slug: string;
  description: string;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  seoBuilder?: {
    version?: number;
    status?: 'draft' | 'published';
    publishedAt?: string | null;
    lastBuildStatus?: 'idle' | 'success' | 'failed';
    lastBuildAt?: string | null;
    lastBuildMessage?: string;
    topSections?: SeoBuilderSection[];
    bottomSections?: SeoBuilderSection[];
  };
  category: string;
  subcategory: string;
  thumbnail: string;
  images: string[];
  tags: string[];
  isPro: boolean;
  isNew: boolean;
  isNewTemplate?: boolean;
  rating: number;
  ratingCount: number;
  downloads: number;
  mdContent?: string;
  featureList?: string[];
  specifications?: Array<{ label: string; value: string }>;
  pattern2D?: {
    svg?: string;
    pieces?: Array<{ id: string; name: string; path: string; uvCoordinates: number[][] }>;
    width?: number;
    height?: number;
  };
  model3D?: {
    obj?: string;
    glb?: string;
    mtl?: string;
    textures?: string[];
  };
}

const normalizeSeoBuilderSection = (section: any): SeoBuilderSection => ({
  id: section?.id || `${Math.random()}`,
  type: section?.type || 'paragraph',
  variant: section?.variant || '',
  eyebrow: section?.eyebrow || '',
  title: section?.title || '',
  text: section?.text || '',
  align: section?.align === 'center' ? 'center' : 'left',
  imageUrl: resolveMediaUrl(section?.imageUrl || ''),
  imageAlt: section?.imageAlt || '',
  imageCaption: section?.imageCaption || '',
  secondaryImageUrl: resolveMediaUrl(section?.secondaryImageUrl || ''),
  secondaryImageAlt: section?.secondaryImageAlt || '',
  secondaryImageCaption: section?.secondaryImageCaption || '',
  items: Array.isArray(section?.items) ? section.items.filter((item: unknown) => typeof item === 'string') : [],
  stats: Array.isArray(section?.stats)
    ? section.stats
        .filter((item: any) => item && typeof item.label === 'string' && typeof item.value === 'string')
        .map((item: { label: string; value: string }) => ({ label: item.label, value: item.value }))
    : [],
  faqs: Array.isArray(section?.faqs)
    ? section.faqs
        .filter((item: any) => item && typeof item.question === 'string' && typeof item.answer === 'string')
        .map((item: { question: string; answer: string }) => ({ question: item.question, answer: item.answer }))
    : [],
  primaryLabel: section?.primaryLabel || '',
  primaryUrl: section?.primaryUrl || '',
  secondaryLabel: section?.secondaryLabel || '',
  secondaryUrl: section?.secondaryUrl || '',
  editorConfig: normalizeEditorConfig(section?.editorConfig)
});

const normalizeTemplate = (template: any): Template => ({
  ...template,
  seo: template.seo
    ? {
        title: template.seo.title || '',
        description: template.seo.description || '',
        keywords: Array.isArray(template.seo.keywords) ? template.seo.keywords : []
      }
    : undefined,
  seoBuilder: template.seoBuilder
    ? {
        version: typeof template.seoBuilder.version === 'number' ? template.seoBuilder.version : 1,
        status: template.seoBuilder.status === 'published' ? 'published' : 'draft',
        publishedAt: template.seoBuilder.publishedAt || null,
        lastBuildStatus: template.seoBuilder.lastBuildStatus === 'failed'
          ? 'failed'
          : template.seoBuilder.lastBuildStatus === 'success'
            ? 'success'
            : 'idle',
        lastBuildAt: template.seoBuilder.lastBuildAt || null,
        lastBuildMessage: template.seoBuilder.lastBuildMessage || '',
        topSections: Array.isArray(template.seoBuilder.topSections)
          ? template.seoBuilder.topSections.map(normalizeSeoBuilderSection)
          : [],
        bottomSections: Array.isArray(template.seoBuilder.bottomSections)
          ? template.seoBuilder.bottomSections.map(normalizeSeoBuilderSection)
          : []
      }
    : undefined,
  thumbnail: resolveMediaUrl(template.thumbnail),
  images: Array.isArray(template.images) ? template.images.map((image: string) => resolveMediaUrl(image)) : [],
  tags: Array.isArray(template.tags) ? template.tags : [],
  ratingCount: typeof template.ratingCount === 'number' ? template.ratingCount : 0,
  mdContent: template.mdContent ? resolveMediaUrl(template.mdContent) : '',
  featureList: Array.isArray(template.featureList) ? template.featureList.filter((item: unknown) => typeof item === 'string') : [],
  specifications: Array.isArray(template.specifications)
    ? template.specifications
        .filter((item: any) => item && typeof item.label === 'string' && typeof item.value === 'string')
        .map((item: { label: string; value: string }) => ({ label: item.label, value: item.value }))
    : [],
  pattern2D: template.pattern2D
    ? {
        ...template.pattern2D,
        svg: template.pattern2D.svg || ''
      }
    : undefined,
  model3D: template.model3D
    ? {
        ...template.model3D,
        obj: resolveMediaUrl(template.model3D.obj),
        glb: resolveMediaUrl(template.model3D.glb),
        mtl: resolveMediaUrl(template.model3D.mtl),
        textures: Array.isArray(template.model3D.textures)
          ? template.model3D.textures.map((texture: string) => resolveMediaUrl(texture))
          : []
      }
    : undefined
});

export const useTemplateStore = defineStore('template', () => {
  const templates = ref<Template[]>([]);
  const currentTemplate = ref<Template | null>(null);
  const relatedTemplates = ref<Template[]>([]);
  const categories = ref<string[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const filters = ref({
    category: '',
    search: '',
    isPro: undefined as boolean | undefined
  });

  const fetchTemplates = async (params?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get('/templates', { params });
      templates.value = (response.data.templates || []).map(normalizeTemplate);
      pagination.value = response.data.pagination;
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch templates';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchTemplate = async (slug: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/templates/${slug}`);
      currentTemplate.value = normalizeTemplate(response.data.template);
      return currentTemplate.value;
    } catch (err: any) {
      currentTemplate.value = null;
      error.value = err.response?.data?.error || 'Failed to fetch template';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchRelatedTemplates = async (slug: string, limit = 4) => {
    try {
      const response = await api.get(`/templates/${slug}/related`, { params: { limit } });
      relatedTemplates.value = (response.data.templates || []).map(normalizeTemplate);
      return relatedTemplates.value;
    } catch (err: any) {
      relatedTemplates.value = [];
      throw err;
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/templates/categories');
      categories.value = response.data.categories;
      return response.data;
    } catch (err: any) {
      throw err;
    }
  };

  const setFilters = (newFilters: Partial<typeof filters.value>) => {
    filters.value = { ...filters.value, ...newFilters };
  };

  return {
    templates,
    currentTemplate,
    relatedTemplates,
    categories,
    loading,
    error,
    pagination,
    filters,
    fetchTemplates,
    fetchTemplate,
    fetchRelatedTemplates,
    fetchCategories,
    setFilters
  };
});
