import mongoose, { Schema, Document } from 'mongoose';

export interface IExport extends Document {
  userId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  type: 'image' | 'video' | '3dviewer';
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  options: {
    resolution?: string;
    quality?: string;
    background?: string;
    angle?: string;
    duration?: number;
  };
  url?: string;
  thumbnail?: string;
  fileSize?: number;
  errorMessage?: string;
  completedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ExportSchema = new Schema<IExport>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  type: { type: String, enum: ['image', 'video', '3dviewer'], required: true },
  format: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  options: {
    resolution: { type: String },
    quality: { type: String },
    background: { type: String },
    angle: { type: String },
    duration: { type: Number }
  },
  url: { type: String },
  thumbnail: { type: String },
  fileSize: { type: Number },
  errorMessage: { type: String },
  completedAt: { type: Date },
  expiresAt: { type: Date }
}, {
  timestamps: true
});

ExportSchema.index({ userId: 1 });
ExportSchema.index({ projectId: 1 });
ExportSchema.index({ status: 1 });
ExportSchema.index({ createdAt: -1 });

export const Export = mongoose.model<IExport>('Export', ExportSchema);
