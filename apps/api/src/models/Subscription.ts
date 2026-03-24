import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  plan: 'free' | 'pro' | 'business';
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'paused';
  stripeCustomerId: string;
  stripeSubscriptionId?: string;
  stripePriceId?: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;
  paymentMethod?: {
    type: string;
    last4: string;
    brand: string;
    expMonth: number;
    expYear: number;
  };
  usage: {
    projects: { used: number; limit: number };
    exports: { used: number; limit: number };
    storage: { used: number; limit: number };
    aiGenerations: { used: number; limit: number };
  };
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  plan: { type: String, enum: ['free', 'pro', 'business'], default: 'free' },
  status: { type: String, enum: ['active', 'canceled', 'past_due', 'unpaid', 'paused'], default: 'active' },
  stripeCustomerId: { type: String },
  stripeSubscriptionId: { type: String },
  stripePriceId: { type: String },
  currentPeriodStart: { type: Date },
  currentPeriodEnd: { type: Date },
  cancelAtPeriodEnd: { type: Boolean, default: false },
  canceledAt: { type: Date },
  paymentMethod: {
    type: { type: String },
    last4: { type: String },
    brand: { type: String },
    expMonth: { type: Number },
    expYear: { type: Number }
  },
  usage: {
    projects: { used: { type: Number, default: 0 }, limit: { type: Number, default: 3 } },
    exports: { used: { type: Number, default: 0 }, limit: { type: Number, default: 10 } },
    storage: { used: { type: Number, default: 0 }, limit: { type: Number, default: 100 } },
    aiGenerations: { used: { type: Number, default: 0 }, limit: { type: Number, default: 0 } }
  }
}, {
  timestamps: true
});

SubscriptionSchema.index({ userId: 1 });
SubscriptionSchema.index({ stripeCustomerId: 1 });
SubscriptionSchema.index({ stripeSubscriptionId: 1 });
SubscriptionSchema.index({ status: 1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
