'use client'

import { useState, useEffect } from 'react'
import MobileNav from './components/MobileNav'
import ProfileMenu from './components/ProfileMenu'
import { useAuth } from './components/AuthProvider'
import { formatINR } from '@/lib/formatters'
import Link from 'next/link'

interface Account {
  id: number
  name: string
  type: string
  budget: number
  totalSpent: number
  totalReceived: number
  balance: number
  projectStatus: string
  siteId?: number | null
}

interface Transaction {
  id: number
  amount: number
  description: string | null
  category: string
  type: string
  date: string
  accountId: number
}

interface PartnerBill {
  id: number
  amount: number
  paidAmount: number
  status: string
}

interface ProjectTask {
  id: number
  title: string
  status: string
  dueAt: string
}

interface AttendanceRecord {
  id: number
  employeeId: number
  date: string
  status: number
  employee: { name: string; etype: string }
}

export default function Home() {
  const { isAuthenticated, isLoading, user } = useAuth()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [bills, setBills] = useState<PartnerBill[]>([])
  const [tasks, setTasks] = useState<ProjectTask[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [statsLoading, setStatsLoading] = useState(false)
  const [accountsLoading, setAccountsLoading] = useState(false)
  const [stats, setStats] = useState({ totalBudget: 0, totalCashIn: 0, totalCashOut: 0 })
  const [sites, setSites] = useState<Array<{ id: number; name: string }>>([])
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null)

  const fetchStats = async () => {
    try {
      setStatsLoading(true)
      const res = await fetch('/api/accounts/summary')
      if (res.ok) {
        const result = await res.json()
        setStats(result.data || { totalBudget: 0, totalCashIn: 0, totalCashOut: 0 })
      }
    } catch (err) {
      console.error('Error fetching stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      setAccountsLoading(true)
      const res = await fetch('/api/accounts')
      if (res.ok) {
        const result = await res.json()
        setAccounts(result.data || result)
      }
    } catch (err) {
      console.error('Error fetching accounts:', err)
    } finally {
      setAccountsLoading(false)
    }
  }

  const fetchBills = async () => {
    try {
      const res = await fetch('/api/bills?limit=100')
      if (res.ok) {
        const result = await res.json()
        setBills(result.data || [])
      }
    } catch (err) {
      console.error('Error fetching bills:', err)
    }
  }

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions?limit=200&sortOrder=desc')
      if (res.ok) {
        const result = await res.json()
        setTransactions(result.data || [])
      }
    } catch (err) {
      console.error('Error fetching transactions:', err)
    }
  }

  const fetchAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const res = await fetch(`/api/attendance?date=${today}`)
      if (res.ok) {
        const result = await res.json()
        setAttendance(result || [])
      }
    } catch (err) {
      console.error('Error fetching attendance:', err)
    }
  }

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/my-work/tasks?view=MY&limit=5')
      if (res.ok) {
        const result = await res.json()
        setTasks(result.data || [])
      }
    } catch (err) {
      console.error('Error fetching tasks:', err)
    }
  }

  const fetchSites = async () => {
    try {
      const res = await fetch('/api/sites')
      if (res.ok) {
        const result = await res.json()
        setSites(result.data || [])
      }
    } catch (err) {
      console.error('Error fetching sites:', err)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) {
      setAccounts([])
      setTransactions([])
      setBills([])
      setTasks([])
      setAttendance([])
      setStats({ totalBudget: 0, totalCashIn: 0, totalCashOut: 0 })
      return
    }

    fetchSites()
    fetchStats()
    fetchAccounts()
    fetchBills()
    fetchTransactions()
    fetchAttendance()
    fetchTasks()
  }, [isAuthenticated, user?.companyId])

  if (!isAuthenticated) {
    return null // Will redirect via AuthProvider
  }

  // Filter accounts based on selected site
  const filteredAccounts = selectedSiteId 
    ? accounts.filter(a => a.siteId === selectedSiteId)
    : accounts

  // Filter transactions based on selected site
  const filteredTransactions = selectedSiteId
    ? transactions.filter(tx => tx.accountId && accounts.find(a => a.id === tx.accountId && a.siteId === selectedSiteId))
    : transactions

  // Calculate expense breakdown (Pie Chart)
  const calculateExpenseBreakdown = () => {
    const breakdown: { [key: string]: number } = {}
    filteredTransactions
      .filter(tx => tx.type === 'Cash-Out')
      .forEach(tx => {
        breakdown[tx.category] = (breakdown[tx.category] || 0) + tx.amount
      })
    
    const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6']
    return Object.entries(breakdown)
      .map(([name, value], idx) => ({
        name,
        value,
        color: colors[idx % colors.length],
      }))
      .sort((a, b) => b.value - a.value)
  }

  // Format large amounts as Cr (Crores) if >= 1 Crore
  const formatAmountWithCr = (amount: number): string => {
    const crore = 10000000; // 1 Crore = 1,00,00,000
    if (amount >= crore) {
      const crores = amount / crore;
      return crores % 1 === 0 ? `${crores.toFixed(0)} Cr` : `${crores.toFixed(2)} Cr`;
    }
    return formatINR(amount);
  }

  // Calculate monthly cash flow (Bar Chart)
  const calculateMonthlyData = () => {
    const monthlyMap: { [key: string]: { inflow: number; spend: number; date: Date } } = {}
    const now = new Date()
    
    // Filter transactions from last 6 months only
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    
    filteredTransactions.forEach(tx => {
      const date = new Date(tx.date)
      if (date < sixMonthsAgo) return // Skip older transactions
      
      const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' })
      
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { inflow: 0, spend: 0, date }
      }
      
      if (tx.type === 'Cash-In') {
        monthlyMap[monthKey].inflow += tx.amount
      } else {
        monthlyMap[monthKey].spend += tx.amount
      }
    })
    
    // Ensure last 6 months are included even if no data
    const result = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' })
      result.push({
        month: monthKey,
        inflow: monthlyMap[monthKey]?.inflow || 0,
        spend: monthlyMap[monthKey]?.spend || 0,
      })
    }
    
    return result
  }

  // Calculate attendance stats
  const calculateAttendanceStats = () => {
    const total = attendance.length
    const present = attendance.filter(a => a.status > 0).length
    const labor = attendance.filter(a => a.employee?.etype === 'Labor').length
    const supervisors = attendance.filter(a => a.employee?.etype === 'Supervisor').length
    return { total, present, labor, supervisors }
  }

  // Get pending bills
  const getPendingBills = () => {
    return bills
      .filter(b => b.amount - b.paidAmount > 0)
      .slice(0, 2)
  }

  // Get pending tasks
  const getPendingTasks = () => {
    return tasks.filter(t => t.status !== 'COMPLETED').slice(0, 4)
  }

  const expenseBreakdown = calculateExpenseBreakdown()
  const monthlyData = calculateMonthlyData()
  const attendanceStats = calculateAttendanceStats()
  const pendingBills = getPendingBills()
  const pendingTasks = getPendingTasks()

  const totalBudget = stats.totalBudget
  const totalIncome = stats.totalCashIn
  const totalExpenses = stats.totalCashOut
  const totalBillPending = bills.reduce((sum, b) => sum + (b.amount - b.paidAmount), 0)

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
              <p className="text-sm text-gray-600 mt-1">Overview of the projects</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/transactions?action=new"
                className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <span>+</span> Add Expense
              </Link>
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
                  <p className="text-2xl font-bold text-gray-900 mt-2">{formatAmountWithCr(totalBudget)}</p>
                  <p className="text-xs text-gray-600 mt-1">Budget allocated</p>
                </div>

                {/* Cash Available */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Cash Available</span>
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-green-600 mt-2">{formatAmountWithCr(totalIncome)}</p>
                  <p className="text-xs text-gray-600 mt-1">Received this month</p>
                </div>

                {/* Total Spent */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Total Spent</span>
                    <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-red-600 mt-2">{formatAmountWithCr(totalExpenses)}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {totalBudget > 0 ? `${Math.round((totalExpenses / totalBudget) * 100)}% of total budget` : '0% of budget'}
                  </p>
                </div>

                {/* Bills Pending */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Bills Pending</span>
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{formatAmountWithCr(totalBillPending)}</p>
                  <p className="text-xs text-yellow-600 mt-1">{bills.filter(b => b.amount - b.paidAmount > 0).length} bills due</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Expense Breakdown */}
                <div className="bg-white rounded-lg shadow p-4">
                  <h3 className="text-base font-semibold text-gray-900 mb-3">Expense Breakdown</h3>
                  {expenseBreakdown.length > 0 ? (
                    <div className="space-y-2">
                      {expenseBreakdown.slice(0, 5).map((item, idx) => (
                        <div key={idx}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-gray-700">{item.name}</span>
                            <span className="text-xs font-semibold text-gray-900">{formatINR(item.value).substring(0, 12)}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full"
                              style={{
                                width: `${Math.max(10, (item.value / (expenseBreakdown[0]?.value || 1)) * 100)}%`,
                                backgroundColor: item.color,
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-24 text-gray-500 text-xs">
                      No expense data available
                    </div>
                  )}
                </div>

                {/* Cash Inflow vs Site Spend - Vertical Bar Chart */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-semibold text-gray-900">Cash Flow (Last 6 Mo)</h3>
                    <div className="flex gap-3 text-xs">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded bg-green-600"></div>
                        <span className="text-gray-700">Inflow</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded bg-red-600"></div>
                        <span className="text-gray-700">Spend</span>
                      </div>
                    </div>
                  </div>
                  
                  {monthlyData && monthlyData.length > 0 ? (
                    <div className="overflow-x-auto pb-2">
                      <div className="flex items-end justify-center gap-4 h-40 min-w-fit px-2">
                        {monthlyData.map((month, idx) => {
                          const maxValue = Math.max(...monthlyData.map(m => Math.max(m.inflow, m.spend))) || 1;
                          const inflowHeight = (month.inflow / maxValue) * 100;
                          const spendHeight = (month.spend / maxValue) * 100;
                          
                          return (
                            <div key={idx} className="flex flex-col items-center gap-1 flex-shrink-0">
                              {/* Bars container - side by side */}
                              <div className="flex items-end gap-1 h-32">
                                {/* Inflow Bar */}
                                <div
                                  className="w-3 bg-green-600 rounded-t transition-all hover:bg-green-700"
                                  style={{ height: `${Math.max(inflowHeight, 3)}%` }}
                                  title={`Inflow: ${formatINR(month.inflow)}`}
                                ></div>
                                
                                {/* Spend Bar */}
                                <div
                                  className="w-3 bg-red-600 rounded-t transition-all hover:bg-red-700"
                                  style={{ height: `${Math.max(spendHeight, 3)}%` }}
                                  title={`Spend: ${formatINR(month.spend)}`}
                                ></div>
                              </div>
                              
                              {/* Month label */}
                              <span className="text-xs font-semibold text-gray-700 whitespace-nowrap">{month.month}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-24 text-gray-500 text-xs">
                      No cash flow data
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
                {filteredAccounts && filteredAccounts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Project</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Budget Health</th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Budget</th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Spent</th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredAccounts.filter(a => a.projectStatus !== 'Completed').map((account) => {
                          const spentPercentage = account.budget > 0 ? Math.min((account.totalSpent / account.budget) * 100, 100) : 0;
                          const statusColor = account.projectStatus === 'Active' ? 'green' : account.projectStatus === 'On Hold' ? 'yellow' : 'red';
                          
                          return (
                            <tr key={account.id} className="hover:bg-gray-50 transition-colors">
                              {/* Project Name */}
                              <td className="px-6 py-4 text-sm font-semibold text-gray-900">{account.name}</td>
                              
                              {/* Type */}
                              <td className="px-6 py-4 text-sm text-gray-700">{account.type || 'General'}</td>
                              
                              {/* Status Badge */}
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold
                                  ${statusColor === 'green' ? 'bg-green-100 text-green-800' : ''}
                                  ${statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' : ''}
                                  ${statusColor === 'red' ? 'bg-red-100 text-red-800' : ''}
                                `}>
                                  {account.projectStatus || 'Active'}
                                </span>
                              </td>
                              
                              {/* Budget Health */}
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 w-20 bg-gray-300 rounded-full h-1.5 overflow-hidden">
                                    <div
                                      className={`h-1.5 rounded-full transition-all ${spentPercentage > 80 ? 'bg-red-600' : spentPercentage > 50 ? 'bg-yellow-500' : 'bg-green-600'}`}
                                      style={{ width: `${spentPercentage}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-semibold text-gray-700 w-8">{spentPercentage.toFixed(0)}%</span>
                                </div>
                              </td>
                              
                              {/* Budget */}
                              <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                                {formatAmountWithCr(account.budget)}
                              </td>
                              
                              {/* Spent */}
                              <td className="px-6 py-4 text-sm font-semibold text-red-600 text-right">
                                {formatAmountWithCr(account.totalSpent || 0)}
                              </td>
                              
                              {/* Balance */}
                              <td className="px-6 py-4 text-sm font-semibold text-green-600 text-right">
                                {formatAmountWithCr(account.balance || 0)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-gray-500">No projects found</p>
                  </div>
                )}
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
                  <p>📍 Active sites: {accounts.length}</p>
                  <p>👥 Workers on-site: {attendanceStats.total}</p>
                </div>
              </div>

              {/* Today's Site Attendance */}
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">Today's Site Attendance</h4>
                </div>
                <div className="mb-3">
                  <p className="text-2xl font-bold text-gray-900">
                    {attendanceStats.present}/{attendanceStats.total}
                  </p>
                  <p className="text-xs text-gray-600">Workers present</p>
                </div>
                <div className="bg-green-100 rounded-full h-2 w-full mb-3">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{
                      width: `${attendanceStats.total > 0 ? (attendanceStats.present / attendanceStats.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600">
                  {attendanceStats.labor} Labor • {attendanceStats.supervisors} Supervisors
                </p>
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
                  {pendingBills.length > 0 && (
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-900 mb-1">
                        {pendingBills.length} Supplier Bill{pendingBills.length > 1 ? 's' : ''} Due
                      </p>
                      <p className="text-xs text-gray-600">Pending bills require attention</p>
                      <p className="text-xs text-gray-500 mt-1">Due soon</p>
                    </div>
                  )}

                  {pendingTasks.filter(t => new Date(t.dueAt) < new Date()).length > 0 && (
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-900 mb-1">
                        {pendingTasks.filter(t => new Date(t.dueAt) < new Date()).length} Overdue Task
                        {pendingTasks.filter(t => new Date(t.dueAt) < new Date()).length > 1 ? 's' : ''}
                      </p>
                      {pendingTasks
                        .filter(t => new Date(t.dueAt) < new Date())
                        .slice(0, 1)
                        .map(t => (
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
                      {pendingTasks.map(task => (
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