import mongoose, { Document, Schema } from 'mongoose';

export type TryOnCategory = 'top' | 'bottom' | 'dress' | 'outerwear';
export type TryOnFit = 'slim' | 'regular' | 'oversized';
export type TryOnStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface ITryOnJob extends Document {
  userId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  sourceRenderId: string;
  garmentImageUrl: string;
  modelImageUrl: string;
  resultImageUrl?: string;
  resultThumbnailUrl?: string;
  category: TryOnCategory;
  fit?: TryOnFit;
  status: TryOnStatus;
  provider: string;
  providerJobId?: string;
  prompt?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TryOnJobSchema = new Schema<ITryOnJob>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  sourceRenderId: { type: String, required: true },
  garmentImageUrl: { type: String, required: true },
  modelImageUrl: { type: String, required: true },
  resultImageUrl: { type: String },
  resultThumbnailUrl: { type: String },
  category: {
    type: String,
    enum: ['top', 'bottom', 'dress', 'outerwear'],
    required: true
  },
  fit: {
    type: String,
    enum: ['slim', 'regular', 'oversized']
  },
  status: {
    type: String,
    enum: ['queued', 'processing', 'completed', 'failed'],
    default: 'queued',
    index: true
  },
  provider: { type: String, default: 'manual-placeholder' },
  providerJobId: { type: String },
  prompt: { type: String },
  errorMessage: { type: String }
}, {
  timestamps: true
});

TryOnJobSchema.index({ userId: 1, createdAt: -1 });
TryOnJobSchema.index({ projectId: 1, createdAt: -1 });

export const TryOnJob = mongoose.model<ITryOnJob>('TryOnJob', TryOnJobSchema);
