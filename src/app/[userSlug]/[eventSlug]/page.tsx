import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import EventType from '@/models/EventType';
import BookingFlow from '@/components/BookingFlow';
import { notFound } from 'next/navigation';

export const revalidate = 0;

export default async function BookingPage({ params }: { params: Promise<{ userSlug: string, eventSlug: string }> }) {
  const { userSlug, eventSlug } = await params;
  await dbConnect();
  
  const user = await User.findOne();
  if (!user) return notFound();

  const eventType = await EventType.findOne({ userId: user._id, slug: eventSlug });
  if (!eventType) return notFound();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--surface-hover)', padding: '2rem 1rem' }}>
      <div className="card" style={{ maxWidth: '1000px', width: '100%', padding: 0, overflow: 'hidden', display: 'flex', minHeight: '500px' }}>
        
        {/* Left Sidebar */}
        <div style={{ width: '30%', minWidth: '250px', padding: '2rem', borderRight: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{user.name}</h2>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>{eventType.title}</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <span style={{ display: 'inline-block', width: '20px', textAlign: 'center' }}>⏱</span>
            {eventType.duration} min
          </div>
          
          {eventType.description && (
            <p style={{ marginTop: '1.5rem', color: 'var(--text-muted)', lineHeight: 1.5, fontSize: '0.95rem' }}>
              {eventType.description}
            </p>
          )}
        </div>

        {/* Right Content Area */}
        <div style={{ flex: 1, padding: '2rem' }}>
          <BookingFlow 
            eventTypeId={eventType._id.toString()} 
            duration={eventType.duration}
            hostId={user._id.toString()}
            successUrl={`/${userSlug}/${eventType.slug}/success`}
          />
        </div>

      </div>
    </div>
  );
}
