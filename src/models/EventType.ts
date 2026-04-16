import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEventType extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description?: string;
  duration: number; // in minutes
  isActive: boolean;
}

const EventTypeSchema: Schema<IEventType> = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  slug: { type: String, required: true },
  description: { type: String },
  duration: { type: Number, required: true, default: 30 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Ensure unique slugs per user
EventTypeSchema.index({ userId: 1, slug: 1 }, { unique: true });

const EventType: Model<IEventType> = mongoose.models.EventType || mongoose.model<IEventType>('EventType', EventTypeSchema);

export default EventType;
