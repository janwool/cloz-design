import mongoose, { Schema, Document } from 'mongoose';

export interface ILayer {
  id: string;
  name: string;
  type: 'pattern' | 'color' | 'text' | 'image';
  visible: boolean;
  opacity: number;
  blendMode: string;
  data: any;
}

export interface IVersion {
  id: string;
  name: string;
  thumbnail?: string;
  design: any;
  createdAt: Date;
}

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  templateId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  thumbnail?: string;
  design: {
    colors: {
      primary?: string;
      secondary?: string;
      accent?: string;
    };
    patterns: any[];
    textElements: any[];
    layers: ILayer[];
    materialAssignments: Map<string, string>;
  };
  versions: IVersion[];
  isArchived: boolean;
  folderId?: string;
  tags: string[];
  lastEditedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LayerSchema = new Schema<ILayer>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['pattern', 'color', 'text', 'image'], required: true },
  visible: { type: Boolean, default: true },
  opacity: { type: Number, default: 1, min: 0, max: 1 },
  blendMode: { type: String, default: 'normal' },
  data: { type: Schema.Types.Mixed }
});

const VersionSchema = new Schema<IVersion>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  thumbnail: { type: String },
  design: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

const ProjectSchema = new Schema<IProject>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
  name: { type: String, required: true },
  description: { type: String },
  thumbnail: { type: String },
  design: {
    colors: {
      primary: { type: String },
      secondary: { type: String },
      accent: { type: String }
    },
    patterns: { type: [Schema.Types.Mixed], default: [] },
    textElements: { type: [Schema.Types.Mixed], default: [] },
    layers: { type: [LayerSchema], default: [] },
    materialAssignments: { type: Map, of: String, default: {} }
  },
  versions: { type: [VersionSchema], default: [] },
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
