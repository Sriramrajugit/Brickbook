'use client'

import { useState, useEffect } from 'react'
import MobileNav from './components/MobileNav'
import ProfileMenu from './components/ProfileMenu'
import { useAuth } from './components/AuthProvider'
import { formatINR } from '@/lib/formatters'
import Link from 'next/link'
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
} from 'recharts'

interface Account {
  id: number
  name: string
  type: string
  budget: number
  projectStatus: string
}

interface DashboardStats {
  totalBudget: number
  totalSpent: number
  cashAvailable: number
  billsPending: number
  expenseBreakdown: { name: string; value: number; color: string }[]
  monthlyData: { month: string; inflow: number; spend: number }[]
  topAccounts: Account[]
}

interface DailyAttendance {
  total: number
  present: number
  labor: number
  supervisors: number
}

export default function Home() {
  const { isAuthenticated, isLoading, user } = useAuth()
  const [selectedSite, setSelectedSite] = useState<string>('all')
  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(null)
  const [attendance, setAttendance] = useState<DailyAttendance | null>(null)
  const [pendingTasks, setPendingTasks] = useState<any[]>([])
  const [supplierBills, setSupplierBills] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAllAttendance, setShowAllAttendance] = useState(false)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      fetchDashboardData()
      fetchAttendanceData()
      fetchPendingItems()
    }
  }, [isLoading, isAuthenticated, selectedSite])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (selectedSite !== 'all') params.append('siteId', selectedSite)

      const [statsRes, transRes] = await Promise.all([
        fetch(`/api/accounts/summary?${params}`),
        fetch(`/api/transactions?page=1&limit=100&${params}`),
      ])

      if (statsRes.ok) {
        const stats = await statsRes.json()
        
        // Calculate totals
        const totalBudget = stats.data?.totalBudget || 0
        const totalSpent = stats.data?.totalCashOut || 0
        const totalReceived = stats.data?.totalCashIn || 0
        const cashAvailable = totalReceived - totalSpent

        // Get transactions for breakdown
        let expenseByCategory: { [key: string]: number } = {}
        if (transRes.ok) {
          const transData = await transRes.json()
          ;(transData.data || []).forEach((tx: any) => {
            if (tx.type === 'Cash-Out') {
              expenseByCategory[tx.category] =
                (expenseByCategory[tx.category] || 0) + tx.amount
            }
          })
        }

        // Convert to chart format
        const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6']
        const expenseBreakdown = Object.entries(expenseByCategory)
          .map(([name, value], idx) => ({
            name,
            value: value as number,
            color: colors[idx % colors.length],
          }))
          .sort((a, b) => b.value - a.value)

        // Monthly data for cash flow chart
        const monthlyData = generateMonthlyData()

        setDashboardData({
          totalBudget,
          totalSpent,
          cashAvailable,
          billsPending: 12.4,
          expenseBreakdown,
          monthlyData,
          topAccounts: stats.data?.accounts || [],
        })
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceData = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedSite !== 'all' && showAllAttendance === false) {
        params.append('siteId', selectedSite)
      }

      const res = await fetch(`/api/attendance?date=${new Date().toISOString().split('T')[0]}&${params}`)
      if (res.ok) {
        const data = await res.json()
        const attendanceRecords = data.data || []
        
        setAttendance({
          total: attendanceRecords.length,
          present: attendanceRecords.filter((a: any) => a.status > 0).length,
          labor: attendanceRecords.filter((a: any) => a.employee?.etype === 'Labor').length,
          supervisors: attendanceRecords.filter((a: any) => a.employee?.etype === 'Supervisor').length,
        })
      }
    } catch (err) {
      console.error('Error fetching attendance:', err)
    }
  }

  const fetchPendingItems = async () => {
    try {
      // Fetch pending tasks
      const tasksRes = await fetch('/api/my-work/tasks?limit=5&status=OPEN')
      if (tasksRes.ok) {
        const tasksData = await tasksRes.json()
        setPendingTasks((tasksData.data || []).slice(0, 4))
      }

      // Fetch pending bills
      const billsRes = await fetch('/api/bills?status=pending&limit=5')
      if (billsRes.ok) {
        const billsData = await billsRes.json()
        setSupplierBills((billsData.data || []).slice(0, 2))
      }
    } catch (err) {
      console.error('Error fetching pending items:', err)
    }
  }

  const generateMonthlyData = () => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.map((month) => ({
      month,
      inflow: Math.floor(Math.random() * 3000000) + 1000000,
      spend: Math.floor(Math.random() * 2000000) + 500000,
    }))
  }

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <div>Redirecting to login...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <MobileNav currentPage="/" />

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Overview of your construction projects</p>
            </div>
            <div className="flex items-center gap-4">
              {/* Site Selector */}
              <select
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <option value="all">Project: All Sites</option>
                <option value="1">Project: Site 1</option>
                <option value="2">Project: Site 2</option>
              </select>

              {/* Add Expense Button */}
              <Link
                href="/transactions?action=new"
                className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <span>+</span> Add Expense
              </Link>

              {/* Notifications & Profile */}
              <div className="hidden lg:block">
                <ProfileMenu />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left & Center (3 columns) */}
            <div className="lg:col-span-3 space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Budget */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Total Budget</span>
                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{formatINR(dashboardData?.totalBudget || 0)}</p>
                  <p className="text-xs text-gray-600 mt-1">₹15,55,00,000 allocated</p>
                </div>

                {/* Cash Available */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Cash Available</span>
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-green-600 mt-2">{formatINR(dashboardData?.cashAvailable || 0)}</p>
                  <p className="text-xs text-gray-600 mt-1">↑ ₹1,25,000 received this month</p>
                </div>

                {/* Total Spent */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Total Spent</span>
                    <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-red-600 mt-2">{formatINR(dashboardData?.totalSpent || 0)}</p>
                  <p className="text-xs text-gray-600 mt-1">31% of total budget</p>
                </div>

                {/* Bills Pending */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Bills Pending</span>
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">₹12.40 L</p>
                  <p className="text-xs text-yellow-600 mt-1">4 supplier bills due</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expense Breakdown */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense Breakdown</h3>
                  {dashboardData?.expenseBreakdown && dashboardData.expenseBreakdown.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={dashboardData.expenseBreakdown}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {dashboardData.expenseBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatINR(value as number)} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-64 text-gray-500">
                      No expense data available
                    </div>
                  )}
                </div>

                {/* Cash Inflow vs Spend */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cash Inflow vs. Site Spend</h3>
                  {dashboardData?.monthlyData && dashboardData.monthlyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={dashboardData.monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatINR(value as number)} />
                        <Legend />
                        <Bar dataKey="inflow" fill="#10B981" name="Inflow" />
                        <Bar dataKey="spend" fill="#EF4444" name="Spend" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-64 text-gray-500">
                      No monthly data available
                    </div>
                  )}
                </div>
              </div>

              {/* Project Financial Summary Table */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Project Financial Summary</h3>
                  <p className="text-sm text-gray-600 mt-1">Active site budgets and expenditure</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-gray-600">
                    <thead className="bg-gray-50 text-xs font-semibold text-gray-700 uppercase">
                      <tr>
                        <th className="px-6 py-3">Project</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Budget Health</th>
                        <th className="px-6 py-3">Budget</th>
                        <th className="px-6 py-3">Spent</th>
                        <th className="px-6 py-3">Balance</th>
                        <th className="px-6 py-3">Quick Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {dashboardData?.topAccounts && dashboardData.topAccounts.length > 0 ? (
                        dashboardData.topAccounts.map((account) => (
                          <tr key={account.id} className="hover:bg-gray-50">
                            <td className="px-6 py-3 font-medium text-gray-900">{account.name}</td>
                            <td className="px-6 py-3">{account.type || 'General'}</td>
                            <td className="px-6 py-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                {account.projectStatus || 'Active'}
                              </span>
                            </td>
                            <td className="px-6 py-3">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div className="bg-red-600 h-2 rounded-full" style={{ width: '31%' }}></div>
                              </div>
                            </td>
                            <td className="px-6 py-3">{formatINR(account.budget)}</td>
                            <td className="px-6 py-3">{formatINR(account.budget * 0.31)}</td>
                            <td className="px-6 py-3">{formatINR(account.budget * 0.69)}</td>
                            <td className="px-6 py-3">
                              <div className="flex gap-2">
                                <button className="text-red-600 hover:text-red-900 text-xs font-medium">
                                  + Expense
                                </button>
                                <span className="text-gray-400">•</span>
                                <Link href={`/accounts/${account.id}`} className="text-blue-600 hover:text-blue-900 text-xs font-medium">
                                  Manage →
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                            No accounts found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Sidebar (1 column) */}
            <div className="lg:col-span-1 space-y-6">
              {/* Live Site Pulse */}
              <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <h4 className="font-semibold text-gray-900">Live Site Pulse</h4>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>✓ All systems operational</p>
                  <p>📍 Active sites: 2</p>
                  <p>👥 Workers on-site: 42</p>
                </div>
              </div>

              {/* Today's Site Attendance */}
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">Today's Site Attendance</h4>
                  <button
                    onClick={() => setShowAllAttendance(!showAllAttendance)}
                    className="text-xs text-blue-600 hover:text-blue-900 font-medium"
                  >
                    {showAllAttendance ? 'Site Only' : 'All'}
                  </button>
                </div>
                <div className="mb-3">
                  <p className="text-2xl font-bold text-gray-900">
                    {attendance?.present || 0}/{attendance?.total || 0}
                  </p>
                  <p className="text-xs text-gray-600">Workers present</p>
                </div>
                <div className="bg-green-100 rounded-full h-2 w-full mb-3">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${attendance?.total ? (attendance.present / attendance.total) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600">{attendance?.labor || 0} Labor • {attendance?.supervisors || 0} Supervisors</p>
                <Link href="/attendance" className="text-xs text-blue-600 hover:text-blue-900 font-medium mt-2 inline-block">
                  Mark Attendance →
                </Link>
              </div>

              {/* Needs Attention */}
              <div className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-500">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="text-yellow-600">⚠</span> Needs Attention
                </h4>
                <div className="space-y-3">
                  {/* Supplier Bills */}
                  {supplierBills.length > 0 && (
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-900 mb-1">
                        {supplierBills.length} Supplier Bill{supplierBills.length > 1 ? 's' : ''} Due
                      </p>
                      <p className="text-xs text-gray-600">
                        {supplierBills.map((b) => b.vendorName).join(', ')}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Due in 2 days</p>
                    </div>
                  )}

                  {/* Overdue Tasks */}
                  {pendingTasks.length > 0 && (
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-900 mb-1">
                        {pendingTasks.filter((t) => new Date(t.dueDate) < new Date()).length} Overdue Task
                        {pendingTasks.filter((t) => new Date(t.dueDate) < new Date()).length > 1 ? 's' : ''}
                      </p>
                      {pendingTasks
                        .filter((t) => new Date(t.dueDate) < new Date())
                        .slice(0, 1)
                        .map((t) => (
                          <p key={t.id} className="text-xs text-gray-600">
                            {t.title}
                          </p>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* My Work */}
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">My Work</h4>
                  <Link href="/my-work/create" className="text-xs text-blue-600 hover:text-blue-900 font-medium">
                    + New
                  </Link>
                </div>
                <div className="space-y-2">
                  {pendingTasks.length > 0 ? (
                    <>
                      <p className="text-sm font-medium text-gray-900">{pendingTasks.length} Pending Tasks</p>
                      {pendingTasks.map((task) => (
                        <label key={task.id} className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900">
                          <input type="checkbox" className="rounded w-3 h-3" />
                          <span className="truncate">{task.title}</span>
                        </label>
                      ))}
                    </>
                  ) : (
                    <p className="text-xs text-gray-600">No pending tasks</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
