import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import EventType from '@/models/EventType';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const revalidate = 0;

export default async function BookingSuccessPage({ params }: { params: Promise<{ userSlug: string, eventSlug: string }> }) {
  const { eventSlug } = await params;
  await dbConnect();
  
  const user = await User.findOne();
  if (!user) return notFound();

  const eventType = await EventType.findOne({ userId: user._id, slug: eventSlug });
  if (!eventType) return notFound();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--surface-hover)', padding: '2rem 1rem' }}>
      <div className="card text-center" style={{ maxWidth: '600px', width: '100%', padding: '3rem 2rem' }}>
        <div style={{ width: '64px', height: '64px', background: 'var(--success)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 1.5rem' }}>
          ✓
        </div>
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>You are scheduled</h1>
        <p className="page-subtitle">A calendar invitation has been sent to your email address.</p>
        
        <div style={{ borderTop: '1px solid var(--border)', margin: '2rem 0', paddingTop: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{eventType.title}</h3>
          <p style={{ color: 'var(--text-muted)' }}>with {user.name}</p>
        </div>

        <Link href="/" className="btn btn-outline">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
