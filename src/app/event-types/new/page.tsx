"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewEventTypePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    duration: 30,
    description: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/event-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, duration: Number(formData.duration) }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }

      router.push('/event-types');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/event-types" style={{ color: 'var(--text-muted)' }}>&larr; Back to Event Types</Link>
      </div>

      <h1 className="page-title">Add One-on-One Event Type</h1>
      <p className="page-subtitle">Create a new event type for people to book with you.</p>

      <div className="card">
        {error && <div className="form-error" style={{ marginBottom: '1rem' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="title">Event Name *</label>
            <input
              type="text"
              id="title"
              name="title"
              className="form-input"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. 15 Minute Meeting"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="slug">Event Link / URL *</label>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ padding: '0.75rem', background: 'var(--surface-hover)', border: '1px solid var(--border)', borderRight: 'none', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)', color: 'var(--text-muted)' }}>
                calendlyclone.com/your-name/
              </span>
              <input
                type="text"
                id="slug"
                name="slug"
                className="form-input"
                style={{ borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}
                required
                value={formData.slug}
                onChange={handleChange}
                placeholder="15min"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="duration">Duration (minutes) *</label>
            <select
              id="duration"
              name="duration"
              className="form-input"
              value={formData.duration}
              onChange={handleChange}
            >
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description / Instructions</label>
            <textarea
              id="description"
              name="description"
              className="form-input"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Write a summary and any details your invitee should know about the meeting."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <Link href="/event-types" className="btn btn-outline">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
