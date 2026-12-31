'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueAt: string;
  scope: string;
  createdAt: string;
  itemType: 'TASK';
}

interface Memo {
  id: number;
  title: string;
  content: string;
  status: string;
  createdAt: string;
  itemType: 'MEMO';
}

type WorkItem = Task | Memo;

export default function TasksPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('MY');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchItems();
  }, [view, currentPage]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        view,
        page: currentPage.toString(),
        limit: '10',
      });

      const [tasksRes, memosRes] = await Promise.all([
        fetch(`/api/my-work/tasks?${params}`),
        fetch(`/api/my-work/memos?${params}`),
      ]);

      if (!tasksRes.ok || !memosRes.ok) {
        throw new Error('Failed to fetch items');
      }

      const tasksResult = await tasksRes.json();
      const memosResult = await memosRes.json();

      const tasks = (tasksResult.data || []).map((t: Task) => ({ ...t, itemType: 'TASK' as const }));
      const memos = (memosResult.data || []).map((m: Memo) => ({ ...m, itemType: 'MEMO' as const }));

      // Merge and sort by creation date (newest first)
      const allItems = [...tasks, ...memos].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setItems(allItems);
      // Use max of both totalPages for pagination
      setTotalPages(Math.max(tasksResult.pagination?.totalPages || 1, memosResult.pagination?.totalPages || 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading items');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (itemType: 'TASK' | 'MEMO', itemId: number, newStatus: string) => {
    try {
      const endpoint = itemType === 'TASK' ? `/api/my-work/tasks/${itemId}` : `/api/my-work/memos/${itemId}`;
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error('Failed to update status');
      
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating item');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      OPEN: 'bg-gray-100 text-gray-700',
      IN_PROGRESS: 'bg-blue-100 text-blue-700',
      COMPLETED: 'bg-green-100 text-green-700',
      OVERDUE: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      HIGH: 'text-red-600',
      MEDIUM: 'text-yellow-600',
      LOW: 'text-green-600',
    };
    return colors[priority] || 'text-gray-600';
  };

  if (loading && items.length === 0) {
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
          <h2 className="text-2xl font-bold mb-6">My Tasks & Memos</h2>

          {error && (
            <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['MY', 'ALL', 'COMPLETED', 'OVERDUE'].map((v) => (
              <button
                key={v}
                onClick={() => { setView(v); setCurrentPage(1); }}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
                  view === v
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {items.length > 0 ? (
              items.map((item) => (
                <div key={`${item.itemType}-${item.id}`} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={item.status === 'COMPLETED'}
                          onChange={(e) => handleStatusChange(item.itemType, item.id, e.target.checked ? 'COMPLETED' : 'OPEN')}
                          className="w-5 h-5"
                        />
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                            item.itemType === 'TASK'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {item.itemType === 'TASK' ? '✓ TASK' : '📝 MEMO'}
                          </span>
                          <h3 className={`text-lg font-medium ${item.status === 'COMPLETED' ? 'line-through text-gray-500' : ''}`}>
                            {item.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-gray-600 mt-1 ml-8">
                        {item.itemType === 'TASK' ? (item as Task).description : (item as Memo).content}
                      </p>
                      <div className="flex gap-3 mt-3 ml-8 text-sm">
                        {item.itemType === 'TASK' && (
                          <>
                            <span className={`font-medium ${getPriorityColor((item as Task).priority)}`}>
                              {(item as Task).priority}
                            </span>
                            <span className="text-gray-600">Due: {new Date((item as Task).dueAt).toLocaleDateString()}</span>
                            <span className="text-gray-600 capitalize">{(item as Task).scope}</span>
                          </>
                        )}
                        {item.itemType === 'MEMO' && (
                          <span className="text-gray-600">{new Date(item.createdAt).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getStatusColor(item.status)}`}>
                      {item.status}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-600">
                No tasks or memos found
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
