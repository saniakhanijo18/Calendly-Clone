import { NextResponse } from 'next/server';
import { addMinutes } from 'date-fns';
import dbConnect from '@/lib/mongodb';
import Meeting from '@/models/Meeting';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();

    const startTime = new Date(body.startTime);
    const endTime = addMinutes(startTime, body.duration);

    // Double booking check
    const overlap = await Meeting.findOne({
      hostId: body.hostId,
      status: 'SCHEDULED',
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });

    if (overlap) {
      return NextResponse.json({ error: 'This time slot is already booked.' }, { status: 409 });
    }

    const meeting = await Meeting.create({
      eventTypeId: body.eventTypeId,
      hostId: body.hostId,
      inviteeName: body.inviteeName,
      inviteeEmail: body.inviteeEmail,
      startTime,
      endTime,
      status: 'SCHEDULED'
    });

    return NextResponse.json(meeting, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
