import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import EventType from '@/models/EventType';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const user = await User.findOne();
    if (!user) throw new Error('User not found. Seed DB.');

    const body = await req.json();
    
    // Check if slug exists
    const existing = await EventType.findOne({ userId: user._id, slug: body.slug });
    if (existing) {
      return NextResponse.json({ error: 'Slug/URL already in use' }, { status: 400 });
    }

    const eventType = await EventType.create({
      userId: user._id,
      ...body
    });

    return NextResponse.json(eventType, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
