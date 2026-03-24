import mongoose, { Schema, Document } from 'mongoose';

export interface IMaterial extends Document {
  name: string;
  type: 'cotton' | 'silk' | 'denim' | 'knit' | 'leather' | 'linen' | 'polyester' | 'wool' | 'synthetic' | 'other';
  description?: string;
  thumbnail: string;
  pbrMaps: {
    albedo: string;
    normal: string;
    roughness: string;
    metallic?: string;
    ao?: string;
    displacement?: string;
  };
  properties: {
    drape: number;
    sheen: number;
    thickness: number;
    stretch: number;
    transparency: number;
  };
  colors: string[];
  tags: string[];
  isPro: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const MaterialSchema = new Schema<IMaterial>({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['cotton', 'silk', 'denim', 'knit', 'leather', 'linen', 'polyester', 'wool', 'synthetic', 'other'],
    required: true
  },
  description: { type: String },
  thumbnail: { type: String, required: true },
  pbrMaps: {
    albedo: { type: String, required: true },
    normal: { type: String, required: true },
    roughness: { type: String, required: true },
    metallic: { type: String },
    ao: { type: String },
    displacement: { type: String }
  },
  properties: {
    drape: { type: Number, default: 0.5, min: 0, max: 1 },
    sheen: { type: Number, default: 0.5, min: 0, max: 1 },
    thickness: { type: Number, default: 0.5, min: 0, max: 1 },
    stretch: { type: Number, default: 0, min: 0, max: 1 },
    transparency: { type: Number, default: 0, min: 0, max: 1 }
  },
  colors: { type: [String], default: [] },
  tags: { type: [String], default: [] },
  isPro: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true
});

MaterialSchema.index({ type: 1 });
MaterialSchema.index({ isPro: 1 });
MaterialSchema.index({ isActive: 1 });
MaterialSchema.index({ tags: 1 });

export const Material = mongoose.model<IMaterial>('Material', MaterialSchema);
