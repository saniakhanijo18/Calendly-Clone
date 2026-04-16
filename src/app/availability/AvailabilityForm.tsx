"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type ScheduleItem = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  active: boolean; // Virtual property for UI
};

export default function AvailabilityForm({ initialSchedule }: { initialSchedule: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Map initial schedule to a full 0-6 array with active flags
  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    return DAYS.map((_, index) => {
      const existing = initialSchedule.find(s => s.dayOfWeek === index);
      return existing
        ? { ...existing, active: true }
        : { dayOfWeek: index, startTime: '09:00', endTime: '17:00', active: false };
    });
  });

  const toggleDay = (index: number) => {
    const newSchedule = [...schedule];
    newSchedule[index].active = !newSchedule[index].active;
    setSchedule(newSchedule);
  };

  const updateTime = (index: number, field: 'startTime' | 'endTime', value: string) => {
    const newSchedule = [...schedule];
    newSchedule[index][field] = value;
    setSchedule(newSchedule);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Filter only active days
      const activeSchedule = schedule.filter(s => s.active).map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime }));

      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule: activeSchedule }),
      });

      if (!res.ok) throw new Error('Failed to save availability');
      
      setMessage('Availability saved successfully!');
      router.refresh();
    } catch (err: any) {
      setMessage(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {message && (
        <div style={{ padding: '1rem', marginBottom: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: message.includes('success') ? 'rgba(40,167,69,0.1)' : 'rgba(220,53,69,0.1)', color: message.includes('success') ? 'var(--success)' : 'var(--danger)' }}>
          {message}
        </div>
      )}

      {schedule.map((item, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '150px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="checkbox" 
              checked={item.active} 
              onChange={() => toggleDay(index)} 
              id={`day-${index}`}
            />
            <label htmlFor={`day-${index}`} style={{ fontWeight: item.active ? 600 : 400 }}>{DAYS[index]}</label>
          </div>

          {item.active ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="time" 
                className="form-input" 
                style={{ width: '130px', padding: '0.5rem' }}
                value={item.startTime}
                onChange={(e) => updateTime(index, 'startTime', e.target.value)}
              />
              <span>-</span>
              <input 
                type="time" 
                className="form-input" 
                style={{ width: '130px', padding: '0.5rem' }}
                value={item.endTime}
                onChange={(e) => updateTime(index, 'endTime', e.target.value)}
              />
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>Unavailable</div>
          )}
        </div>
      ))}

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
