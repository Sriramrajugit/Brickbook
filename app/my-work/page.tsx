'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MobileNav from '../components/MobileNav';
import ProfileMenu from '../components/ProfileMenu';
import { useAuth } from '../components/AuthProvider';

const navigationItems = [
  { name: 'Create Entry', href: '/my-work/create', icon: '➕' },
  { name: 'My Tasks', href: '/my-work/tasks', icon: '✓' },
  { name: 'Reminders', href: '/my-work/reminders', icon: '🔔' },
];

export default function MyWorkLayout() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    setLoading(false);
  }, [user, router]);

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
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">My Work</h1>
            <p className="text-gray-600 mt-2">Manage your tasks, notes, and reminders</p>
          </div>

          <div className="flex gap-2 sm:gap-4 mb-8 overflow-x-auto pb-2">
            {navigationItems.map((item) => (
              <button
                key={item.name}
                onClick={() => router.push(item.href)}
                className="px-4 sm:px-6 py-3 rounded-lg font-medium whitespace-nowrap transition text-sm sm:text-base bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <span className="mr-2">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-center py-8">
              👆 Click on a tab above to get started
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
