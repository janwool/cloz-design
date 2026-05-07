import mongoose, { Schema, Document } from 'mongoose';

export interface IModelProjectTextureMaps {
  baseColor?: string;
  normal?: string;
  roughness?: string;
  metalness?: string;
  ao?: string;
  displacement?: string;
  bump?: string;
  alpha?: string;
}

export interface IModelProjectMaterialProperties {
  baseColor: string;
  roughness: number;
  metalness: number;
  specularIntensity: number;
  normalScale: number;
  bumpScale: number;
  displacementScale: number;
  aoIntensity: number;
  opacity: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenRoughness: number;
  transmission: number;
  envMapIntensity: number;
}

export interface IModelProjectTextureTransform {
  repeatX: number;
  repeatY: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

export interface IModelProjectStudioConfig {
  backgroundType: 'solid' | 'transparent';
  backgroundColor: string;
  preset: string;
}

export interface IModelProjectDesign2DLayer {
  id: string;
  name: string;
  type: 'image' | 'text' | 'shape';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  data: Record<string, any>;
}

export interface IModelProjectDesign2D {
  width: number;
  height: number;
  background: string;
  textureUrl?: string;
  textureSignature?: string;
  layers: IModelProjectDesign2DLayer[];
}

export interface IModelProject extends Document {
  name: string;
  slug: string;
  templateId: mongoose.Types.ObjectId;
  materialId?: mongoose.Types.ObjectId;
  description?: string;
  thumbnail?: string;
  previewImages: string[];
  fbrMaterial: {
    materialName: string;
    baseProperties: IModelProjectMaterialProperties;
    overrideProperties: Partial<IModelProjectMaterialProperties>;
    properties: IModelProjectMaterialProperties;
    baseTextureMaps: IModelProjectTextureMaps;
    overrideTextureMaps: IModelProjectTextureMaps;
    textureMaps: IModelProjectTextureMaps;
    textureTransform: IModelProjectTextureTransform;
  };
  studio: IModelProjectStudioConfig;
  design2D: IModelProjectDesign2D;
  tags: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TextureMapsSchema = new Schema<IModelProjectTextureMaps>({
  baseColor: { type: String, default: '' },
  normal: { type: String, default: '' },
  roughness: { type: String, default: '' },
  metalness: { type: String, default: '' },
  ao: { type: String, default: '' },
  displacement: { type: String, default: '' },
  bump: { type: String, default: '' },
  alpha: { type: String, default: '' }
}, { _id: false });

const MaterialPropertiesSchema = new Schema<IModelProjectMaterialProperties>({
  baseColor: { type: String, default: '#ffffff' },
  roughness: { type: Number, default: 0.55, min: 0, max: 1 },
  metalness: { type: Number, default: 0, min: 0, max: 1 },
  specularIntensity: { type: Number, default: 0.22, min: 0, max: 1 },
  normalScale: { type: Number, default: 1, min: 0, max: 3 },
  bumpScale: { type: Number, default: 0.08, min: 0, max: 3 },
  displacementScale: { type: Number, default: 0, min: 0, max: 3 },
  aoIntensity: { type: Number, default: 1, min: 0, max: 3 },
  opacity: { type: Number, default: 1, min: 0, max: 1 },
  clearcoat: { type: Number, default: 0, min: 0, max: 1 },
  clearcoatRoughness: { type: Number, default: 0.25, min: 0, max: 1 },
  sheen: { type: Number, default: 0, min: 0, max: 1 },
  sheenRoughness: { type: Number, default: 0.72, min: 0, max: 1 },
  transmission: { type: Number, default: 0, min: 0, max: 1 },
  envMapIntensity: { type: Number, default: 1, min: 0, max: 3 }
}, { _id: false });

const MaterialPropertyOverridesSchema = new Schema<Partial<IModelProjectMaterialProperties>>({
  baseColor: { type: String },
  roughness: { type: Number, min: 0, max: 1 },
  metalness: { type: Number, min: 0, max: 1 },
  specularIntensity: { type: Number, min: 0, max: 1 },
  normalScale: { type: Number, min: 0, max: 3 },
  bumpScale: { type: Number, min: 0, max: 3 },
  displacementScale: { type: Number, min: 0, max: 3 },
  aoIntensity: { type: Number, min: 0, max: 3 },
  opacity: { type: Number, min: 0, max: 1 },
  clearcoat: { type: Number, min: 0, max: 1 },
  clearcoatRoughness: { type: Number, min: 0, max: 1 },
  sheen: { type: Number, min: 0, max: 1 },
  sheenRoughness: { type: Number, min: 0, max: 1 },
  transmission: { type: Number, min: 0, max: 1 },
  envMapIntensity: { type: Number, min: 0, max: 3 }
}, { _id: false });

const TextureTransformSchema = new Schema<IModelProjectTextureTransform>({
  repeatX: { type: Number, default: 1, min: 0.01, max: 100 },
  repeatY: { type: Number, default: 1, min: 0.01, max: 100 },
  offsetX: { type: Number, default: 0, min: -100, max: 100 },
  offsetY: { type: Number, default: 0, min: -100, max: 100 },
  rotation: { type: Number, default: 0, min: -360, max: 360 }
}, { _id: false });

const StudioConfigSchema = new Schema<IModelProjectStudioConfig>({
  backgroundType: {
    type: String,
    enum: ['solid', 'transparent'],
    default: 'solid'
  },
  backgroundColor: { type: String, default: '#f5f5f5' },
  preset: { type: String, default: 'ecommerce-light-gray' }
}, { _id: false });

const Design2DLayerSchema = new Schema<IModelProjectDesign2DLayer>({
  id: { type: String, required: true },
  name: { type: String, default: '' },
  type: {
    type: String,
    enum: ['image', 'text', 'shape'],
    required: true
  },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, default: 120 },
  height: { type: Number, default: 120 },
  rotation: { type: Number, default: 0 },
  opacity: { type: Number, default: 1, min: 0, max: 1 },
  visible: { type: Boolean, default: true },
  color: { type: String, default: '' },
  fontSize: { type: Number, default: 34 },
  fontFamily: { type: String, default: '' },
  data: { type: Schema.Types.Mixed, default: () => ({}) }
}, { _id: false });

const Design2DSchema = new Schema<IModelProjectDesign2D>({
  width: { type: Number, default: 1024, min: 128, max: 4096 },
  height: { type: Number, default: 1024, min: 128, max: 4096 },
  background: { type: String, default: '#ffffff' },
  textureUrl: { type: String, default: '' },
  textureSignature: { type: String, default: '' },
  layers: { type: [Design2DLayerSchema], default: [] }
}, { _id: false });

const ModelProjectSchema = new Schema<IModelProject>({
  name: { type: String, required: true, trim: true },
  slug: { type: String, default: '', trim: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
  materialId: { type: Schema.Types.ObjectId, ref: 'Material' },
  description: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  previewImages: { type: [String], default: [] },
  fbrMaterial: {
    materialName: { type: String, default: '' },
    baseProperties: { type: MaterialPropertiesSchema, default: () => ({}) },
    overrideProperties: { type: MaterialPropertyOverridesSchema, default: () => ({}) },
    properties: { type: MaterialPropertiesSchema, default: () => ({}) },
    baseTextureMaps: { type: TextureMapsSchema, default: () => ({}) },
    overrideTextureMaps: { type: TextureMapsSchema, default: () => ({}) },
    textureMaps: { type: TextureMapsSchema, default: () => ({}) },
    textureTransform: { type: TextureTransformSchema, default: () => ({}) }
  },
  studio: { type: StudioConfigSchema, default: () => ({}) },
  design2D: { type: Design2DSchema, default: () => ({}) },
  tags: { type: [String], default: [] },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true
});

ModelProjectSchema.index({ templateId: 1 });
ModelProjectSchema.index({ slug: 1 }, { unique: true, sparse: true });
ModelProjectSchema.index({ materialId: 1 });
ModelProjectSchema.index({ isActive: 1 });
ModelProjectSchema.index({ tags: 1 });
ModelProjectSchema.index({ sortOrder: 1 });
ModelProjectSchema.index({ updatedAt: -1 });

export const ModelProject = mongoose.model<IModelProject>('ModelProject', ModelProjectSchema);
