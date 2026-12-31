'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface Reminder {
  id: number;
  title: string;
  description: string;
  status: string;
  reminderAt: string;
  createdAt: string;
}

export default function RemindersPage() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('UPCOMING');

  useEffect(() => {
    fetchReminders();
  }, [view]);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ view });

      const res = await fetch(`/api/my-work/reminders?${params}`);
      if (!res.ok) throw new Error('Failed to fetch reminders');

      const result = await res.json();
      setReminders(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading reminders');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (reminderId: number) => {
    try {
      const res = await fetch(`/api/my-work/reminders/${reminderId}/complete`, {
        method: 'PATCH',
      });

      if (!res.ok) throw new Error('Failed to mark complete');
      
      await fetchReminders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating reminder');
    }
  };

  const handleSnooze = async (reminderId: number, minutes: number) => {
    try {
      const res = await fetch(`/api/my-work/reminders/${reminderId}/snooze`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snoozeDuration: minutes }),
      });

      if (!res.ok) throw new Error('Failed to snooze');
      
      await fetchReminders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error snoozing reminder');
    }
  };

  const getViewBadgeColor = (view: string) => {
    const colors: Record<string, string> = {
      PAST_DUE: 'bg-red-100 text-red-700',
      TODAY: 'bg-orange-100 text-orange-700',
      UPCOMING: 'bg-blue-100 text-blue-700',
    };
    return colors[view] || 'bg-gray-100 text-gray-700';
  };

  if (loading && reminders.length === 0) {
    return (
      <div className="flex">
        <MobileNav />
        <div className="flex-1 lg:ml-0 pt-16 lg:pt-0 flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <MobileNav />
      
      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="flex justify-end items-center p-4 lg:p-6 border-b border-gray-200">
          <ProfileMenu />
        </div>

        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <h2 className="text-2xl font-bold mb-6">Reminders</h2>

          {error && (
            <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['PAST_DUE', 'TODAY', 'UPCOMING'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
                  view === v
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {v.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {reminders.length > 0 ? (
              reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className={`rounded-lg shadow p-4 hover:shadow-md transition ${getViewBadgeColor(view).split(' ')[0]}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{reminder.title}</h3>
                      {reminder.description && (
                        <p className="text-gray-600 mt-1">{reminder.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3">
                        <span className="text-sm text-gray-600">
                          🕐 {new Date(reminder.reminderAt).toLocaleTimeString()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          reminder.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {reminder.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-col whitespace-nowrap">
                      <button
                        onClick={() => handleComplete(reminder.id)}
                        disabled={reminder.status === 'COMPLETED'}
                        className="px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
                      >
                        ✓ Done
                      </button>
                      <button
                        onClick={() => handleSnooze(reminder.id, 15)}
                        className="px-3 py-2 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
                      >
                        Snooze 15m
                      </button>
                      <button
                        onClick={() => handleSnooze(reminder.id, 60)}
                        className="px-3 py-2 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
                      >
                        Snooze 1h
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-600">
                🎉 No reminders in this category!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
