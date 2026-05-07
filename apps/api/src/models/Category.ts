import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  icon: string;
  thumbnail: string;
  seo: {
    title: string;
    description: string;
    image: string;
    keywords: string[];
  };
  seoBuilder?: {
    version?: number;
    status?: 'draft' | 'published';
    publishedAt?: Date | null;
    lastBuildStatus?: 'idle' | 'success' | 'failed';
    lastBuildAt?: Date | null;
    lastBuildMessage?: string;
    topSections?: any[];
    bottomSections?: any[];
  };
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SeoBuilderSectionSchema = new Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  variant: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  align: { type: String, default: 'left' },
  imageUrl: { type: String, default: '' },
  imageAlt: { type: String, default: '' },
  imageCaption: { type: String, default: '' },
  secondaryImageUrl: { type: String, default: '' },
  secondaryImageAlt: { type: String, default: '' },
  secondaryImageCaption: { type: String, default: '' },
  items: { type: [String], default: [] },
  stats: [{ label: String, value: String }],
  faqs: [{ question: String, answer: String }],
  primaryLabel: { type: String, default: '' },
  primaryUrl: { type: String, default: '' },
  secondaryLabel: { type: String, default: '' },
  secondaryUrl: { type: String, default: '' },
  editorConfig: { type: Schema.Types.Mixed, default: {} }
}, { _id: false });

const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  seo: {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    keywords: { type: [String], default: [] }
  },
  seoBuilder: {
    version: { type: Number, default: 1 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: { type: Date, default: null },
    lastBuildStatus: { type: String, enum: ['idle', 'success', 'failed'], default: 'idle' },
    lastBuildAt: { type: Date, default: null },
    lastBuildMessage: { type: String, default: '' },
    topSections: { type: [SeoBuilderSectionSchema], default: [] },
    bottomSections: { type: [SeoBuilderSectionSchema], default: [] }
  },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ sortOrder: 1 });

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
