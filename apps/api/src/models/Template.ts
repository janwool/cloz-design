import mongoose, { Schema, Document } from 'mongoose';

export interface IPatternPiece {
  id: string;
  name: string;
  path: string;
  uvCoordinates: number[][];
}

export interface ITemplateSpecification {
  label: string;
  value: string;
}

export interface ISeoBuilderStatItem {
  label: string;
  value: string;
}

export interface ISeoBuilderFaqItem {
  question: string;
  answer: string;
}

export interface ISeoBuilderSection {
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
  stats?: ISeoBuilderStatItem[];
  faqs?: ISeoBuilderFaqItem[];
  primaryLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  editorConfig?: Record<string, any>;
}

export interface ISeoBuilderConfig {
  version: number;
  status: 'draft' | 'published';
  publishedAt?: Date | null;
  lastBuildStatus?: 'idle' | 'success' | 'failed';
  lastBuildAt?: Date | null;
  lastBuildMessage?: string;
  topSections: ISeoBuilderSection[];
  bottomSections: ISeoBuilderSection[];
}

export interface ITemplate extends Document {
  name: string;
  slug: string;
  description: string;
  category: string;
  subcategory: string;
  thumbnail: string;
  images: string[];
  model3D: {
    obj?: string;
    glb?: string;
    mtl?: string;
    textures: string[];
  };
  pattern2D: {
    svg: string;
    pieces: IPatternPiece[];
    width: number;
    height: number;
  };
  mdContent: string;
  featureList: string[];
  specifications: ITemplateSpecification[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  seoBuilder: ISeoBuilderConfig;
  defaultMaterials: string[];
  tags: string[];
  isPro: boolean;
  isNewTemplate: boolean;
  isActive: boolean;
  downloads: number;
  rating: number;
  ratingCount: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PatternPieceSchema = new Schema<IPatternPiece>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  path: { type: String, required: true },
  uvCoordinates: { type: [[Number]], default: [] }
});

const TemplateSpecificationSchema = new Schema<ITemplateSpecification>({
  label: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const SeoBuilderStatItemSchema = new Schema<ISeoBuilderStatItem>({
  label: { type: String, default: '' },
  value: { type: String, default: '' }
}, { _id: false });

const SeoBuilderFaqItemSchema = new Schema<ISeoBuilderFaqItem>({
  question: { type: String, default: '' },
  answer: { type: String, default: '' }
}, { _id: false });

const SeoBuilderSectionSchema = new Schema<ISeoBuilderSection>({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['hero', 'logos', 'pain', 'features', 'testimonials', 'scarcity', 'form', 'faq', 'cta', 'headline', 'paragraph', 'stats', 'checklist'],
    required: true
  },
  variant: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  align: {
    type: String,
    enum: ['left', 'center'],
    default: 'left'
  },
  imageUrl: { type: String, default: '' },
  imageAlt: { type: String, default: '' },
  imageCaption: { type: String, default: '' },
  secondaryImageUrl: { type: String, default: '' },
  secondaryImageAlt: { type: String, default: '' },
  secondaryImageCaption: { type: String, default: '' },
  items: { type: [String], default: [] },
  stats: { type: [SeoBuilderStatItemSchema], default: [] },
  faqs: { type: [SeoBuilderFaqItemSchema], default: [] },
  primaryLabel: { type: String, default: '' },
  primaryUrl: { type: String, default: '' },
  secondaryLabel: { type: String, default: '' },
  secondaryUrl: { type: String, default: '' },
  editorConfig: { type: Schema.Types.Mixed, default: {} }
}, { _id: false });

const TemplateSchema = new Schema<ITemplate>({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  description: { type: String, default: '' },
  category: { type: String, required: true },
  subcategory: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  images: { type: [String], default: [] },
  model3D: {
    obj: { type: String },
    glb: { type: String },
    mtl: { type: String },
    textures: { type: [String], default: [] }
  },
  pattern2D: {
    svg: { type: String, default: '' },
    pieces: { type: [PatternPieceSchema], default: [] },
    width: { type: Number, default: 1000 },
    height: { type: Number, default: 1000 }
  },
  mdContent: { type: String, default: '' },
  featureList: { type: [String], default: [] },
  specifications: { type: [TemplateSpecificationSchema], default: [] },
  seo: {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    keywords: { type: [String], default: [] }
  },
  seoBuilder: {
    version: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft'
    },
    publishedAt: { type: Date, default: null },
    lastBuildStatus: {
      type: String,
      enum: ['idle', 'success', 'failed'],
      default: 'idle'
    },
    lastBuildAt: { type: Date, default: null },
    lastBuildMessage: { type: String, default: '' },
    topSections: { type: [SeoBuilderSectionSchema], default: [] },
    bottomSections: { type: [SeoBuilderSectionSchema], default: [] }
  },
  defaultMaterials: { type: [String], default: [] },
  tags: { type: [String], default: [] },
  isPro: { type: Boolean, default: false },
  isNewTemplate: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  downloads: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true
});

TemplateSchema.index({ category: 1 });
TemplateSchema.index({ slug: 1 }, { unique: true });
TemplateSchema.index({ isPro: 1 });
TemplateSchema.index({ isActive: 1 });
TemplateSchema.index({ tags: 1 });
TemplateSchema.index({ sortOrder: 1 });

export const Template = mongoose.model<ITemplate>('Template', TemplateSchema);
