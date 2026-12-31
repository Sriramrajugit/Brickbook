'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface DashboardData {
  tasksSummary: { total: number; completed: number; pending: number; overdue: number };
  todayTasks: any[];
  upcomingReminders: any[];
  recentNotes: any[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [weekStart, setWeekStart] = useState<string>('');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    setWeekStart(monday.toISOString().split('T')[0]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!weekStart || !user) return;

    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/my-work/tasks?limit=5');
        if (!res.ok) throw new Error('Failed to fetch tasks');
        const result = await res.json();
        const tasks = result.data || [];
        const completed = tasks.filter((t: any) => t.status === 'COMPLETED').length;
        const overdue = tasks.filter((t: any) => t.priority === 'HIGH' && new Date(t.dueDate) < new Date()).length;
        
        setData({
          tasksSummary: {
            total: tasks.length,
            completed: completed,
            pending: tasks.length - completed,
            overdue: overdue,
          },
          todayTasks: tasks.slice(0, 3),
          upcomingReminders: [],
          recentNotes: [],
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading dashboard');
      }
    };

    fetchDashboard();
  }, [weekStart, user]);

  if (loading) {
    return (
      <>
        <MobileNav />
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </>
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
          {error && (
            <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
              {error}
            </div>
          )}

          <h2 className="text-2xl font-bold mb-6">Weekly Dashboard</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{data?.tasksSummary.total || 0}</div>
              <div className="text-sm text-gray-600">Total Tasks</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{data?.tasksSummary.completed || 0}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{data?.tasksSummary.pending || 0}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{data?.tasksSummary.overdue || 0}</div>
              <div className="text-sm text-gray-600">Overdue</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h3 className="text-xl font-bold mb-4">Today's Tasks</h3>
            {data?.todayTasks && data.todayTasks.length > 0 ? (
              <ul className="space-y-2">
                {data.todayTasks.map((task: any) => (
                  <li key={task.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                    <input type="checkbox" defaultChecked={task.status === 'COMPLETED'} />
                    <span>{task.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-600">No tasks today</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">Upcoming Reminders</h3>
            {data?.upcomingReminders && data.upcomingReminders.length > 0 ? (
              <ul className="space-y-2">
                {data.upcomingReminders.map((reminder: any) => (
                  <li key={reminder.id} className="p-2 border-l-4 border-orange-400 pl-4 hover:bg-gray-50 rounded">
                    <div className="font-medium">{reminder.title}</div>
                    <div className="text-sm text-gray-600">{reminder.reminderAt}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-600">No upcoming reminders</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
