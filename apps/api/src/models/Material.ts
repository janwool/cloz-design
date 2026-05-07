import mongoose, { Schema, Document } from 'mongoose';

export interface IMaterial extends Document {
  name: string;
  type: 'cotton' | 'silk' | 'denim' | 'knit' | 'leather' | 'linen' | 'polyester' | 'wool' | 'synthetic' | 'other';
  description?: string;
  thumbnail: string;
  textureMaps: {
    DIFF?: string;
    BUMP?: string;
    NM?: string;
    SPEC?: string;
  };
  pbrMaps: {
    albedo?: string;
    normal?: string;
    roughness?: string;
    metallic?: string;
    ao?: string;
    displacement?: string;
  };
  properties: {
    baseColor: string;
    roughness: number;
    metalness: number;
    specularIntensity: number;
    drape: number;
    sheen: number;
    sheenRoughness: number;
    thickness: number;
    stretch: number;
    transparency: number;
    opacity: number;
    clearcoat: number;
    clearcoatRoughness: number;
    normalScale: number;
    bumpScale: number;
    displacementScale: number;
    aoIntensity: number;
    transmission: number;
    envMapIntensity: number;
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
  textureMaps: {
    DIFF: { type: String, default: '' },
    BUMP: { type: String, default: '' },
    NM: { type: String, default: '' },
    SPEC: { type: String, default: '' }
  },
  pbrMaps: {
    albedo: { type: String },
    normal: { type: String },
    roughness: { type: String },
    metallic: { type: String },
    ao: { type: String },
    displacement: { type: String }
  },
  properties: {
    baseColor: { type: String, default: '#ffffff' },
    roughness: { type: Number, default: 0.82, min: 0, max: 1 },
    metalness: { type: Number, default: 0, min: 0, max: 1 },
    specularIntensity: { type: Number, default: 0.22, min: 0, max: 1 },
    drape: { type: Number, default: 0.5, min: 0, max: 1 },
    sheen: { type: Number, default: 0.5, min: 0, max: 1 },
    sheenRoughness: { type: Number, default: 0.72, min: 0, max: 1 },
    thickness: { type: Number, default: 0.5, min: 0, max: 1 },
    stretch: { type: Number, default: 0, min: 0, max: 1 },
    transparency: { type: Number, default: 0, min: 0, max: 1 },
    opacity: { type: Number, default: 1, min: 0, max: 1 },
    clearcoat: { type: Number, default: 0, min: 0, max: 1 },
    clearcoatRoughness: { type: Number, default: 0.45, min: 0, max: 1 },
    normalScale: { type: Number, default: 0.25, min: 0, max: 3 },
    bumpScale: { type: Number, default: 0.025, min: 0, max: 3 },
    displacementScale: { type: Number, default: 0, min: 0, max: 3 },
    aoIntensity: { type: Number, default: 0.55, min: 0, max: 3 },
    transmission: { type: Number, default: 0, min: 0, max: 1 },
    envMapIntensity: { type: Number, default: 1, min: 0, max: 3 }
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
