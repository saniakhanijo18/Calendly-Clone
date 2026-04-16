import { NextResponse } from 'next/server';
import { parseISO, format, addMinutes, isBefore, startOfDay, endOfDay, isSameDay } from 'date-fns';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Availability from '@/models/Availability';
import Meeting from '@/models/Meeting';
import EventType from '@/models/EventType';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date');
    const eventTypeId = searchParams.get('eventTypeId');

    if (!dateStr || !eventTypeId) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    await dbConnect();
    const eventType = await EventType.findById(eventTypeId);
    if (!eventType) throw new Error('Event Type not found');

    const availability = await Availability.findOne({ userId: eventType.userId });
    if (!availability) throw new Error('Availability not set');

    const targetDate = parseISO(dateStr); // YYYY-MM-DD
    const dayOfWeek = targetDate.getDay();

    // Check if available on this day
    const dayAvail = availability.schedule.find((s: any) => s.dayOfWeek === dayOfWeek);
    if (!dayAvail) {
      return NextResponse.json({ slots: [] }); // Not working this day
    }

    // Get meetings for this date
    const startOfTargetDay = startOfDay(targetDate);
    const endOfTargetDay = endOfDay(targetDate);
    
    const meetings = await Meeting.find({
      hostId: eventType.userId,
      startTime: { $gte: startOfTargetDay },
      endTime: { $lt: endOfTargetDay },
      status: 'SCHEDULED'
    });

    // Generate slots
    const slots = [];
    const [startH, startM] = dayAvail.startTime.split(':').map(Number);
    const [endH, endM] = dayAvail.endTime.split(':').map(Number);
    
    let currentSlotStart = new Date(targetDate);
    currentSlotStart.setHours(startH, startM, 0, 0);
    
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(endH, endM, 0, 0);

    const now = new Date(); // To avoid past times today

    while (currentSlotStart < dayEnd) {
      const currentSlotEnd = addMinutes(currentSlotStart, eventType.duration);
      
      if (currentSlotEnd > dayEnd) break;

      // Check if slot is in the past
      if (isBefore(currentSlotStart, now)) {
        currentSlotStart = addMinutes(currentSlotStart, 15); // Try next increment
        continue;
      }

      // Check for overlap with existing meetings
      let overlap = false;
      for (const m of meetings) {
        // overlap if slot start is before meeting end AND slot end is after meeting start
        if (currentSlotStart < m.endTime && currentSlotEnd > m.startTime) {
          overlap = true;
          break;
        }
      }

      if (!overlap) {
        slots.push(format(currentSlotStart, 'HH:mm'));
      }

      // Increment slot (typically standard intervals like 15m or 30m, Calendly usually increments by 15 or 30, let's use 30 as fixed here for simplicity)
      currentSlotStart = addMinutes(currentSlotStart, 30);
    }

    return NextResponse.json({ slots });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
