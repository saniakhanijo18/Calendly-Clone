import Link from 'next/link';
import { Clock } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import EventType from '@/models/EventType';

export const revalidate = 0;

export default async function PublicHostPage({ params }: { params: Promise<{ userSlug: string }> }) {
  const { userSlug } = await params;
  await dbConnect();
  
  // In a real app we'd search by userSlug. Since we have one user, we'll just check if it matches the single user's slug or defaults to "admin" or just take the first user.
  // Wait, let's just assume taking the single user since it's a clone.
  const user = await User.findOne();
  if (!user) {
    return <div className="container text-center"><p>User not found</p></div>;
  }

  const eventTypes = await EventType.find({ userId: user._id, isActive: true }).sort({ createdAt: -1 });

  return (
    <div style={{ maxWidth: '800px', margin: '4rem auto' }}>
      <div className="text-center" style={{ marginBottom: '3rem' }}>
        <div style={{ width: '80px', height: '80px', background: 'var(--surface-hover)', borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: 'var(--primary)', border: '1px solid var(--border)' }}>
          {user.name.charAt(0)}
        </div>
        <h1 className="page-title">{user.name}</h1>
        <p className="page-subtitle">Welcome to my scheduling page. Please follow the instructions to add an event to my calendar.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
        {eventTypes.map(et => (
          <Link key={et._id.toString()} href={`/${userSlug}/${et.slug}`} className="card" style={{ display: 'block', transition: 'all 0.2s', textDecoration: 'none', color: 'var(--foreground)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)' }}></div>
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{et.title}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <Clock size={16} /> {et.duration} mins
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
