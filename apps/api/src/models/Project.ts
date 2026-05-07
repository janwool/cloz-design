import mongoose, { Schema, Document } from 'mongoose';

export interface IDesignItem {
  uuid: string;
  name: string;
  component: string;
  clip?: any;
  style: Record<string, any>;
  data: any;
}

export interface IVersion {
  id: string;
  name: string;
  thumbnail?: string;
  design: any;
  createdAt: Date;
}

export interface IRenderAsset {
  id: string;
  url: string;
  thumbnail?: string;
  format: string;
  width: number;
  height: number;
  fileSize?: number;
  view?: string;
  background?: string;
  createdAt: Date;
}

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  templateId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  thumbnail?: string;
  design: {
    designs: IDesignItem[];
    colors: {
      primary?: string;
      secondary?: string;
      accent?: string;
    };
    materialAssignments: Map<string, string>;
  };
  versions: IVersion[];
  renders: IRenderAsset[];
  isArchived: boolean;
  folderId?: string;
  tags: string[];
  lastEditedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DesignItemSchema = new Schema<IDesignItem>({
  uuid: { type: String, required: true },
  name: { type: String, required: true },
  component: { type: String, required: true },
  clip: { type: Schema.Types.Mixed },
  style: { type: Schema.Types.Mixed, default: {} },
  data: { type: Schema.Types.Mixed }
});

const VersionSchema = new Schema<IVersion>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  thumbnail: { type: String },
  design: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

const RenderAssetSchema = new Schema<IRenderAsset>({
  id: { type: String, required: true },
  url: { type: String, required: true },
  thumbnail: { type: String },
  format: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  fileSize: { type: Number },
  view: { type: String },
  background: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const ProjectSchema = new Schema<IProject>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
  name: { type: String, required: true },
  description: { type: String },
  thumbnail: { type: String },
  design: {
    designs: { type: [DesignItemSchema], default: [] },
    colors: {
      primary: { type: String },
      secondary: { type: String },
      accent: { type: String }
    },
    materialAssignments: { type: Map, of: String, default: {} }
  },
  versions: { type: [VersionSchema], default: [] },
  renders: { type: [RenderAssetSchema], default: [] },
  isArchived: { type: Boolean, default: false },
  folderId: { type: String },
  tags: { type: [String], default: [] },
  lastEditedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

ProjectSchema.index({ userId: 1 });
ProjectSchema.index({ templateId: 1 });
ProjectSchema.index({ isArchived: 1 });
ProjectSchema.index({ folderId: 1 });
ProjectSchema.index({ lastEditedAt: -1 });

export const Project = mongoose.model<IProject>('Project', ProjectSchema);
