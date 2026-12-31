'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface Memo {
  id: number;
  title: string;
  memoText: string;
  createdAt: string;
  scope: string;
  tags?: string;
}

export default function MemosPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [limit] = useState(10);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchMemos();
  }, [user, currentPage]);

  const fetchMemos = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/my-work/memos?page=${currentPage}&limit=${limit}`);
      
      if (res.status === 401) {
        logout();
        router.push('/login');
        return;
      }

      if (res.ok) {
        const result = await res.json();
        setMemos(result.data || []);
        if (result.pagination) {
          setTotalPages(result.pagination.totalPages);
          setTotalRecords(result.pagination.total);
        }
      }
    } catch (error) {
      console.error('Error fetching memos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this memo?')) return;

    try {
      setDeleting(id);
      const res = await fetch(`/api/my-work/memos/${id}`, { method: 'DELETE' });

      if (res.ok) {
        setMemos(memos.filter((m) => m.id !== id));
        if (memos.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        } else {
          fetchMemos();
        }
      } else {
        alert('Failed to delete memo');
      }
    } catch (error) {
      console.error('Error deleting memo:', error);
      alert('Error deleting memo');
    } finally {
      setDeleting(null);
    }
  };

  const handleEdit = (id: number) => {
    router.push(`/my-work/memos/${id}`);
  };

  return (
    <div className="flex">
      <MobileNav />

      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="flex justify-between items-center p-4 lg:p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold">Memos</h1>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/my-work/create')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
            >
              + New Memo
            </button>
            <ProfileMenu />
          </div>
        </div>

        <div className="p-4 lg:p-6">
          {loading ? (
            <div className="text-center py-8">Loading memos...</div>
          ) : memos.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No memos yet</p>
              <button
                onClick={() => router.push('/my-work/create')}
                className="text-blue-600 hover:underline mt-2"
              >
                Create your first memo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {memos.map((memo) => (
                <div key={memo.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{memo.title || 'Untitled'}</h3>
                      <p className="text-gray-600 mt-2 line-clamp-2">{memo.memoText}</p>
                      <div className="flex gap-3 mt-3 text-sm text-gray-500">
                        <span>{new Date(memo.createdAt).toLocaleDateString()}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">
                          {memo.scope || 'PERSONAL'}
                        </span>
                        {memo.tags && <span>{memo.tags}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(memo.id)}
                        className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(memo.id)}
                        disabled={deleting === memo.id}
                        className="px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                      >
                        {deleting === memo.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded font-medium ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 text-sm text-gray-500 text-center">
            {totalRecords > 0 && (
              <p>
                Showing {(currentPage - 1) * limit + 1} to{' '}
                {Math.min(currentPage * limit, totalRecords)} of {totalRecords} memos
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
