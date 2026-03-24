import mongoose, { Schema, Document } from 'mongoose';

export interface IPatternPiece {
  id: string;
  name: string;
  path: string;
  uvCoordinates: number[][];
}

export interface ITemplate extends Document {
  name: string;
  slug: string;
  description: string;
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'activewear' | 'accessories';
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

const TemplateSchema = new Schema<ITemplate>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  category: {
    type: String,
    enum: ['tops', 'bottoms', 'dresses', 'outerwear', 'activewear', 'accessories'],
    required: true
  },
  subcategory: { type: String, default: '' },
  thumbnail: { type: String, required: true },
  images: { type: [String], default: [] },
  model3D: {
    obj: { type: String },
    glb: { type: String },
    mtl: { type: String },
    textures: { type: [String], default: [] }
  },
  pattern2D: {
    svg: { type: String },
    pieces: { type: [PatternPieceSchema], default: [] },
    width: { type: Number, default: 1000 },
    height: { type: Number, default: 1000 }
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

TemplateSchema.index({ slug: 1 });
TemplateSchema.index({ category: 1 });
TemplateSchema.index({ isPro: 1 });
TemplateSchema.index({ isActive: 1 });
TemplateSchema.index({ tags: 1 });
TemplateSchema.index({ sortOrder: 1 });

export const Template = mongoose.model<ITemplate>('Template', TemplateSchema);
