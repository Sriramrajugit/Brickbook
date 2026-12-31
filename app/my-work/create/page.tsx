'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface Account {
  id: number;
  name: string;
}

export default function CreatePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [formData, setFormData] = useState({
    itemType: 'TASK',
    title: '',
    description: '',
    accountId: '',
    priority: 'MEDIUM',
    dueAt: '',
    reminderAt: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await fetch('/api/accounts');
        if (res.ok) {
          const result = await res.json();
          const accountList = result.data || result;
          setAccounts(accountList);
          if (accountList.length > 0) {
            setFormData((prev) => ({ ...prev, accountId: accountList[0].id.toString() }));
          }
        }
      } catch (err) {
        console.error('Error fetching accounts:', err);
      } finally {
        setAccountsLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setMessage('');

      let endpoint = '';
      const payload: any = {};

      if (formData.itemType === 'TASK') {
        endpoint = '/api/my-work/tasks';
        payload.title = formData.title;
        payload.description = formData.description;
        payload.priority = formData.priority;
        payload.accountId = parseInt(formData.accountId);
        payload.dueAt = formData.dueAt;
        payload.scope = 'PROJECT';
      } else if (formData.itemType === 'REMINDER') {
        endpoint = '/api/my-work/reminders';
        payload.title = formData.title;
        payload.description = formData.description;
        payload.reminderAt = formData.reminderAt;
      } else if (formData.itemType === 'MEMO') {
        endpoint = '/api/my-work/memos';
        payload.title = formData.title;
        payload.memoText = formData.description; // MEMOs use 'memoText' field
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create entry');
      }

      setMessage('✅ Entry created successfully!');
      setTimeout(() => {
        // Redirect based on item type
        if (formData.itemType === 'MEMO') {
          router.push('/my-work/memos');
        } else if (formData.itemType === 'REMINDER') {
          router.push('/my-work/reminders');
        } else {
          router.push('/my-work/tasks');
        }
      }, 1500);
    } catch (error) {
      setMessage(`❌ ${error instanceof Error ? error.message : 'Error creating entry'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex">
      <MobileNav />
      
      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="flex justify-end items-center p-4 lg:p-6 border-b border-gray-200">
          <ProfileMenu />
        </div>

        <div className="max-w-2xl mx-auto p-4 sm:p-6">
          <h2 className="text-2xl font-bold mb-6">Create New Entry</h2>

          {message && (
            <div className={`mb-4 p-4 rounded ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <div className="flex gap-4">
                {['TASK', 'REMINDER', 'MEMO'].map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="itemType"
                      value={type}
                      checked={formData.itemType === type}
                      onChange={handleChange}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.itemType === 'TASK' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project/Account *</label>
                <select
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleChange}
                  required={formData.itemType === 'TASK'}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  disabled={accountsLoading}
                >
                  {accountsLoading ? (
                    <option>Loading accounts...</option>
                  ) : accounts.length === 0 ? (
                    <option>No accounts available</option>
                  ) : (
                    <>
                      <option value="">Select an account</option>
                      {accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Enter title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {formData.itemType === 'MEMO' ? 'Memo Text *' : 'Description'}
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required={formData.itemType === 'MEMO'}
                rows={4}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder={formData.itemType === 'MEMO' ? 'Enter memo text' : 'Enter description'}
              />
            </div>

            {formData.itemType === 'TASK' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                  <input
                    type="datetime-local"
                    name="dueAt"
                    value={formData.dueAt}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
              </>
            )}

            {formData.itemType === 'REMINDER' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reminder Time</label>
                <input
                  type="datetime-local"
                  name="reminderAt"
                  value={formData.reminderAt}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Entry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

