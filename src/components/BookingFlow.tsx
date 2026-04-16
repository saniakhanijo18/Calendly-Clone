"use client";

import { useState, useEffect } from 'react';
import { format, addDays, startOfToday } from 'date-fns';
import { useRouter } from 'next/navigation';

export default function BookingFlow({ eventTypeId, duration, hostId, successUrl }: { eventTypeId: string, duration: number, hostId: string, successUrl: string }) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [step, setStep] = useState(1); // 1: Date/Time, 2: Form
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', email: '' });

  // In a real app, we'd use a real calendar. Here we'll generate the next 14 days for simplicity.
  const today = startOfToday();
  const dates = Array.from({ length: 14 }).map((_, i) => addDays(today, i));

  useEffect(() => {
    if (selectedDate) {
      setLoadingSlots(true);
      fetch(`/api/available-slots?date=${format(selectedDate, 'yyyy-MM-dd')}&eventTypeId=${eventTypeId}`)
        .then(r => r.json())
        .then(data => {
          setAvailableSlots(data.slots || []);
        })
        .finally(() => setLoadingSlots(false));
    }
  }, [selectedDate, eventTypeId]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    setSubmitting(true);

    try {
      // Create exact datetime
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const startTime = new Date(`${dateStr}T${selectedTime}:00`);

      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventTypeId,
          hostId,
          inviteeName: formData.name,
          inviteeEmail: formData.email,
          startTime: startTime.toISOString(),
          duration
        })
      });

      if (!res.ok) throw new Error('Booking failed. The slot may have been taken.');

      router.push(successUrl);
    } catch (err) {
      alert('Error: ' + (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 2) {
    return (
      <div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Enter Details</h2>
        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-md)' }}>
          <div><strong>Date:</strong> {selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}</div>
          <div><strong>Time:</strong> {selectedTime}</div>
        </div>

        <form onSubmit={handleBook}>
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input 
              type="text" 
              className="form-input" 
              required 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input 
              type="email" 
              className="form-input" 
              required 
              value={formData.email} 
              onChange={e => setFormData({...formData, email: e.target.value})} 
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Confirming...' : 'Schedule Event'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Select a Date & Time</h2>
      
      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Simple Date Picker */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
            {['S','M','T','W','T','F','S'].map((d, i) => <div key={i} style={{color: 'var(--text-muted)', fontSize: '0.8rem'}}>{d}</div>)}
            {dates.map((d, i) => {
              const isSelected = selectedDate && d.getTime() === selectedDate.getTime();
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setSelectedDate(d); setSelectedTime(null); }}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    background: isSelected ? 'var(--primary)' : 'transparent',
                    color: isSelected ? 'white' : 'var(--foreground)',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontWeight: isSelected ? 'bold' : 'normal',
                  }}
                >
                  {format(d, 'd')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        {selectedDate && (
          <div style={{ width: '200px', height: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
            <div style={{ marginBottom: '1rem', fontWeight: 600 }}>
              {format(selectedDate, 'EEEE, MMM d')}
            </div>
            
            {loadingSlots ? (
              <div>Loading times...</div>
            ) : availableSlots.length === 0 ? (
              <div style={{ color: 'var(--text-muted)' }}>No times available</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {availableSlots.map(time => (
                  <div key={time} style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-outline"
                      style={{ 
                        flex: 1, 
                        background: selectedTime === time ? 'var(--foreground)' : 'transparent',
                        color: selectedTime === time ? 'white' : 'var(--primary)',
                        borderColor: selectedTime === time ? 'var(--foreground)' : 'var(--primary)',
                      }}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                    {selectedTime === time && (
                      <button className="btn btn-primary" style={{ padding: '0 1rem' }} onClick={() => setStep(2)}>
                        Next
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
