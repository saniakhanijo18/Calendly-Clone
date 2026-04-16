import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Availability from '@/models/Availability';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const user = await User.findOne();
    if (!user) throw new Error('User not found. Seed DB.');

    const body = await req.json();

    const availability = await Availability.findOneAndUpdate(
      { userId: user._id },
      { schedule: body.schedule },
      { upsert: true, new: true }
    );

    return NextResponse.json(availability, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
