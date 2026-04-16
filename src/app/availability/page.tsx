import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Availability from '@/models/Availability';
import AvailabilityForm from './AvailabilityForm';

export const revalidate = 0;

export default async function AvailabilityPage() {
  await dbConnect();
  const user = await User.findOne();
  
  if (!user) {
    return (
      <div className="card text-center">
        <p>No user found. Please seed the database first.</p>
      </div>
    );
  }

  const availability = await Availability.findOne({ userId: user._id });
  
  const schedule = availability?.schedule || [
    { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
    { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
    { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
    { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
    { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
  ];

  // Convert to plain JS objects for Client Component
  const initialData = JSON.parse(JSON.stringify(schedule));

  return (
    <div>
      <h1 className="page-title">Availability</h1>
      <p className="page-subtitle">Set your weekly hours to automatically manage your calendar.</p>
      
      <div className="card" style={{ maxWidth: '800px' }}>
        <AvailabilityForm initialSchedule={initialData} />
      </div>
    </div>
  );
}
