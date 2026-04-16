import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMeeting extends Document {
  eventTypeId: mongoose.Types.ObjectId;
  hostId: mongoose.Types.ObjectId;
  inviteeName: string;
  inviteeEmail: string;
  startTime: Date;
  endTime: Date;
  status: 'SCHEDULED' | 'CANCELED';
}

const MeetingSchema: Schema<IMeeting> = new Schema({
  eventTypeId: { type: Schema.Types.ObjectId, ref: 'EventType', required: true },
  hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  inviteeName: { type: String, required: true },
  inviteeEmail: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { type: String, enum: ['SCHEDULED', 'CANCELED'], default: 'SCHEDULED' }
}, { timestamps: true });

const Meeting: Model<IMeeting> = mongoose.models.Meeting || mongoose.model<IMeeting>('Meeting', MeetingSchema);

export default Meeting;
