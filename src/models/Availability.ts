import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDayAvailability {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string; // "09:00"
  endTime: string;   // "17:00"
}

export interface IAvailability extends Document {
  userId: mongoose.Types.ObjectId;
  schedule: IDayAvailability[];
  timezone: string;
}

const DayAvailabilitySchema: Schema<IDayAvailability> = new Schema({
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true }
}, { _id: false });

const AvailabilitySchema: Schema<IAvailability> = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  schedule: [DayAvailabilitySchema],
  timezone: { type: String, required: true, default: 'UTC' }
}, { timestamps: true });

const Availability: Model<IAvailability> = mongoose.models.Availability || mongoose.model<IAvailability>('Availability', AvailabilitySchema);

export default Availability;
