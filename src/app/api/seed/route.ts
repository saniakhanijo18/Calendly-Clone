import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import EventType from '@/models/EventType';
import Availability from '@/models/Availability';
import Meeting from '@/models/Meeting';

export async function GET() {
  try {
    await dbConnect();

    // Clear existing data
    await User.deleteMany({});
    await EventType.deleteMany({});
    await Availability.deleteMany({});
    await Meeting.deleteMany({});

    // Create Dummy User
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      timezone: 'UTC',
    });

    // Create Event Types
    await EventType.create([
      { userId: user._id, title: '15 Minute Meeting', slug: '15min', duration: 15, description: 'Quick chat.' },
      { userId: user._id, title: '30 Minute Meeting', slug: '30min', duration: 30, description: 'Standard meeting.' },
      { userId: user._id, title: '1 Hour Meeting', slug: '60min', duration: 60, description: 'Deep dive discussion.' },
    ]);

    // Create Availability (Mon-Fri 09:00 - 17:00)
    const schedule = [];
    for (let i = 1; i <= 5; i++) {
        schedule.push({ dayOfWeek: i, startTime: "09:00", endTime: "17:00" });
    }
    await Availability.create({
      userId: user._id,
      timezone: 'UTC',
      schedule
    });

    return NextResponse.json({ message: 'Database seeded successfully', userId: user._id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
