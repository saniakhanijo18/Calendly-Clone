import Link from 'next/link';
import { Clock, Link as LinkIcon, MoreVertical } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import EventType from '@/models/EventType';
import User from '@/models/User';
import styles from './page.module.css';

export const revalidate = 0;

export default async function EventTypesPage() {
  await dbConnect();
  const user = await User.findOne();
  
  let eventTypes: any[] = [];
  if (user) {
    eventTypes = await EventType.find({ userId: user._id }).sort({ createdAt: -1 });
  }

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">Event Types</h1>
          <p className="page-subtitle">Create and manage your event types.</p>
        </div>
        <Link href="/event-types/new" className="btn btn-primary">
          + New Event Type
        </Link>
      </div>

      <div className={styles.grid}>
        {eventTypes.length === 0 ? (
          <div className="card text-center" style={{ gridColumn: '1 / -1' }}>
            <p>You haven't created any event types yet.</p>
          </div>
        ) : (
          eventTypes.map((et) => (
            <div key={et._id.toString()} className="card">
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>{et.title}</h3>
                <button className={styles.iconBtn} aria-label="Options">
                  <MoreVertical size={20} />
                </button>
              </div>
              
              <div className={styles.cardDetails}>
                <span className={styles.detailItem}>
                  <Clock size={16} /> {et.duration} mins
                </span>
                <span className={styles.detailItem}>
                  <LinkIcon size={16} /> /admin/{et.slug}
                </span>
              </div>
              
              <hr className={styles.divider} />
              
              <div className={styles.cardActions}>
                <Link href={`/admin/${et.slug}`} target="_blank" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                  View booking page
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
