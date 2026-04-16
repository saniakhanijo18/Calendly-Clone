import dbConnect from '@/lib/mongodb';
import Meeting from '@/models/Meeting';
import User from '@/models/User';
import EventType from '@/models/EventType';
import styles from './page.module.css';

export const revalidate = 0; // Disable static caching

export default async function Dashboard() {
  await dbConnect();
  
  // We assume a single user for this assignment
  const user = await User.findOne();
  let upcomingMeetings: any[] = [];
  let pastMeetings: any[] = [];
  
  if (user) {
    const now = new Date();
    upcomingMeetings = await Meeting.find({ hostId: user._id, startTime: { $gte: now } })
      .populate('eventTypeId')
      .sort({ startTime: 1 });
      
    pastMeetings = await Meeting.find({ hostId: user._id, startTime: { $lt: now } })
      .populate('eventTypeId')
      .sort({ startTime: -1 });
  }

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">View your upcoming and past meetings.</p>

      {!user && (
        <div className="card text-center">
            <p>No user found. Please visit <b>/api/seed</b> to seed the database.</p>
        </div>
      )}

      {user && (
        <div className={styles.grid}>
          <div className={styles.column}>
            <h2>Upcoming Meetings</h2>
            {upcomingMeetings.length === 0 ? (
              <p className={styles.empty}>No upcoming meetings.</p>
            ) : (
               upcomingMeetings.map((m) => (
                 <div key={m._id.toString()} className="card" style={{ marginBottom: '1rem' }}>
                   <h3>{m.inviteeName} - {m.eventTypeId?.title}</h3>
                   <p className="text-muted">{m.inviteeEmail}</p>
                   <p><b>Starts:</b> {new Date(m.startTime).toLocaleString()}</p>
                   <p><b>Status:</b> {m.status}</p>
                 </div>
               ))
            )}
          </div>
          
          <div className={styles.column}>
            <h2>Past Meetings</h2>
            {pastMeetings.length === 0 ? (
              <p className={styles.empty}>No past meetings.</p>
            ) : (
               pastMeetings.map((m) => (
                 <div key={m._id.toString()} className="card" style={{ marginBottom: '1rem', opacity: 0.7 }}>
                   <h3>{m.inviteeName} - {m.eventTypeId?.title}</h3>
                   <p><b>Starts:</b> {new Date(m.startTime).toLocaleString()}</p>
                   <p><b>Status:</b> {m.status}</p>
                 </div>
               ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
