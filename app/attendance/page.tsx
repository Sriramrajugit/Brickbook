'use client'

import { useState, useEffect } from 'react'
import MobileNav from '../components/MobileNav'
import ProfileMenu from '../components/ProfileMenu'
import { useAuth } from '../components/AuthProvider'

interface Employee {
  id: number
  name: string
  partnerType: string
  status: string
  salaryFrequency: string
}

interface AttendanceRecord {
  id?: number
  employeeId: number
  employeeName: string
  date: string
  status: number // 0=Absent, 1=Present, 1.5=OT4Hrs, 2=OT8Hrs
}

export default function Attendance() {
  const { user } = useAuth()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<Record<number, boolean>>({})
  const [salaryFrequencyFilter, setSalaryFrequencyFilter] = useState<'ALL' | 'D' | 'M'>('ALL')
  const isGuest = user?.role === 'GUEST'
  // Load employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch('/api/employees')
        if (!res.ok) throw new Error('Failed to fetch employees')
        const data = await res.json()
        // Filter to show only active employees, exclude suppliers and contractors
        const activeEmployees = data.filter((emp: Employee) => emp.partnerType === 'Employee' && emp.status === 'Active')
        
        // DEBUG: Log salary frequency values
        console.log('🔍 DEBUG - Employee salary frequencies:')
        activeEmployees.forEach((emp: Employee) => {
          console.log(`  ${emp.name}: salaryFrequency = "${emp.salaryFrequency}" (type: ${typeof emp.salaryFrequency})`)
        })
        
        setEmployees(activeEmployees)
      } catch (err) {
        console.error('Error fetching employees:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEmployees()
  }, [])

  // Load attendance for date once employees are loaded
  useEffect(() => {
    if (employees.length === 0) return

    const fetchAttendance = async () => {
      try {
        const res = await fetch(`/api/attendance?date=${selectedDate}`)
        if (!res.ok) throw new Error('Failed to fetch attendance')
        const data = await res.json()

        // AFTER
      const records: AttendanceRecord[] = data.map((record: any) => ({
        id: record.id,
        employeeId: record.employeeId,
        employeeName: record.employee.name,
        date: new Date(record.date).toISOString().split('T')[0],  // <-- changed
        status: record.status as AttendanceRecord['status'],
      }))


        setAttendanceRecords(records)
      } catch (err) {
        console.error('Error fetching attendance:', err)
        setAttendanceRecords([])
      }
    }

    fetchAttendance()
  }, [selectedDate, employees])

  const refreshAttendance = async () => {
    try {
      const res = await fetch(`/api/attendance?date=${selectedDate}`)
      if (!res.ok) return
      const data = await res.json()
      // AFTER
    const records: AttendanceRecord[] = data.map((record: any) => ({
      id: record.id,
      employeeId: record.employeeId,
      employeeName: record.employee.name,
      date: new Date(record.date).toISOString().split('T')[0],  // <-- changed
      status: record.status as AttendanceRecord['status'],
    }))
      setAttendanceRecords(records)
    } catch (err) {
      console.error('Error refreshing attendance:', err)
    }
  }

  const markAttendance = async (
    employeeId: number,
    employeeName: string,
    status: number // 0=Absent, 1=Present, 1.5=OT4Hrs, 2=OT8Hrs
  ) => {
    // Check if user is a guest
    if (isGuest) {
      alert('Permission denied. Guest users cannot mark attendance.')
      return
    }

    // Validate: No future dates allowed
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selected = new Date(selectedDate)
    selected.setHours(0, 0, 0, 0)
    
    if (selected > today) {
      alert('Future date attendance is not allowed')
      return
    }

    setSaving(prev => ({ ...prev, [employeeId]: true }))

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, date: selectedDate, status }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Save failed')
      }

      await refreshAttendance()
    } catch (err) {
      console.error('Error saving attendance:', err)
      alert(err instanceof Error ? err.message : 'Failed to save attendance')
    } finally {
      setSaving(prev => ({ ...prev, [employeeId]: false }))
    }
  }
  const normalize = (value: string) =>
  new Date(value).toISOString().split('T')[0];

  const getAttendanceStatus = (employeeId: number): AttendanceRecord['status'] => {
    const record = attendanceRecords.find(
      r => r.employeeId === employeeId && r.date === selectedDate
    )
    return record?.status ?? -1 // Return -1 for "Not Marked"
  }

  // Helper function to convert numeric status to display text
  const getStatusDisplay = (status: number): string => {
    if (status === 1) return 'Present'
    if (status === 1.5) return 'OT 4Hrs'
    if (status === 2) return 'OT 8Hrs'
    if (status === 0) return 'Absent'
    return 'Not Marked'
  }

  // Helper function to get status color
  const getStatusColor = (status: number): string => {
    if (status === 1) return 'text-green-600'
    if (status === 1.5 || status === 2) return 'text-purple-600'
    if (status === 0) return 'text-red-600'
    return 'text-gray-500'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div>Loading employees...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col lg:flex-row">
      <MobileNav currentPage="/attendance" />

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Attendance</h1>
            <div className="hidden lg:block">
              <ProfileMenu />
            </div>
          </div>
        </header>

        <main>
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="px-4 py-6 sm:px-0">
              {/* Permission warning for guest users */}
              {isGuest && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M13.477 14.89A6 6 0 15.828 4.172a6 6 0 01-2.35 10.718zM12 5a1 1 0 100 2 1 1 0 000-2zM9 9a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-red-800 font-medium">Permission Denied</p>
                    <p className="text-red-700 text-sm">You do not have permission to mark attendance as a guest user.</p>
                  </div>
                </div>
              )}

              {/* Mark Attendance */}
              <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Mark Daily Attendance
                </h3>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="border border-gray-300 rounded-md shadow-sm px-3 py-2 w-full max-w-xs"
                  />
                </div>

                {/* Salary Frequency Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Filter by Salary Type
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSalaryFrequencyFilter('ALL')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        salaryFrequencyFilter === 'ALL'
                          ? 'bg-gray-800 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      All Employees
                    </button>
                    <button
                      onClick={() => setSalaryFrequencyFilter('D')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        salaryFrequencyFilter === 'D'
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      }`}
                    >
                      📆 Daily
                    </button>
                    <button
                      onClick={() => setSalaryFrequencyFilter('M')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        salaryFrequencyFilter === 'M'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                      }`}
                    >
                      📅 Monthly
                    </button>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-800">
                  Showing <strong>{employees.filter(emp => emp.partnerType === 'Employee').filter(emp => {
                    if (salaryFrequencyFilter === 'ALL') return true
                    if (salaryFrequencyFilter === 'D') return emp.salaryFrequency === 'D' || emp.salaryFrequency === 'Daily'
                    if (salaryFrequencyFilter === 'M') return emp.salaryFrequency === 'M' || emp.salaryFrequency === 'Monthly'
                    return true
                  }).length}</strong> employee(s)
                </div>

                <div className="space-y-4 mt-6">
                  {employees
                    .filter(emp => emp.partnerType === 'Employee')
                    .filter(emp => {
                      const shouldShow = (() => {
                        if (salaryFrequencyFilter === 'ALL') return true
                        if (salaryFrequencyFilter === 'D') {
                          const match = emp.salaryFrequency === 'D' || emp.salaryFrequency === 'Daily'
                          if (!match) console.log(`❌ ${emp.name}: "${emp.salaryFrequency}" != D/Daily`)
                          return match
                        }
                        if (salaryFrequencyFilter === 'M') {
                          const match = emp.salaryFrequency === 'M' || emp.salaryFrequency === 'Monthly'
                          if (!match) console.log(`❌ ${emp.name}: "${emp.salaryFrequency}" != M/Monthly`)
                          return match
                        }
                        return true
                      })()
                      return shouldShow
                    })
                    .map(employee => (
                    <div
                      key={employee.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-gray-900 flex items-center gap-2">
                            {employee.name}
                            <span className={`inline-flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                              employee.salaryFrequency === 'D' || employee.salaryFrequency === 'Daily'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}>
                              {employee.salaryFrequency === 'D' || employee.salaryFrequency === 'Daily' ? '(D)' : '(M)'}
                            </span>
                          </h4>
                          <p className="text-sm text-gray-600">
                            Today&apos;s Status:{' '}
                            <span className={`font-medium ${getStatusColor(getAttendanceStatus(employee.id))}`}>
                              {getStatusDisplay(getAttendanceStatus(employee.id))}
                            </span>
                          </p>
                        </div>

                        {/* Radio-style options */}
                        <div className="flex items-center space-x-3">
                          <label className={`inline-flex items-center space-x-1 ${isGuest ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            <input
                              type="radio"
                              name={`status-${employee.id}`}
                              value="1"
                              checked={getAttendanceStatus(employee.id) === 1}
                              onChange={() =>
                                markAttendance(employee.id, employee.name, 1)
                              }
                              disabled={isGuest}
                              className="h-4 w-4 text-green-600 border-gray-300"
                            />
                            <span className="text-xs text-gray-800">
                              Present
                            </span>
                          </label>

                          <label className={`inline-flex items-center space-x-1 ${isGuest ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            <input
                              type="radio"
                              name={`status-${employee.id}`}
                              value="1.5"
                              checked={getAttendanceStatus(employee.id) === 1.5}
                              onChange={() =>
                                markAttendance(
                                  employee.id,
                                  employee.name,
                                  1.5
                                )
                              }
                              disabled={isGuest}
                              className="h-4 w-4 text-purple-500 border-gray-300"
                            />
                            <span className="text-xs text-gray-800">OT 4Hrs</span>
                          </label>

                          <label className={`inline-flex items-center space-x-1 ${isGuest ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            <input
                              type="radio"
                              name={`status-${employee.id}`}
                              value="2"
                              checked={getAttendanceStatus(employee.id) === 2}
                              onChange={() =>
                                markAttendance(
                                  employee.id,
                                  employee.name,
                                  2
                                )
                              }
                              disabled={isGuest}
                              className="h-4 w-4 text-purple-600 border-gray-300"
                            />
                            <span className="text-xs text-gray-800">OT 8Hrs</span>
                          </label>

                          <label className={`inline-flex items-center space-x-1 ${isGuest ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            <input
                              type="radio"
                              name={`status-${employee.id}`}
                              value="0"
                              checked={getAttendanceStatus(employee.id) === 0}
                              onChange={() =>
                                markAttendance(
                                  employee.id,
                                  employee.name,
                                  0
                                )
                              }
                              disabled={isGuest}
                              className="h-4 w-4 text-red-600 border-gray-300"
                            />
                            <span className="text-xs text-gray-800">
                              Absent
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Records */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Recent Attendance Records
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Employee
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {attendanceRecords.filter(record => {
                        const emp = employees.find(e => e.id === record.employeeId)
                        if (!emp) return false
                        if (salaryFrequencyFilter === 'ALL') return true
                        if (salaryFrequencyFilter === 'D') return emp.salaryFrequency === 'D' || emp.salaryFrequency === 'Daily'
                        if (salaryFrequencyFilter === 'M') return emp.salaryFrequency === 'M' || emp.salaryFrequency === 'Monthly'
                        return true
                      }).length > 0 ? (
                        attendanceRecords.filter(record => {
                          const emp = employees.find(e => e.id === record.employeeId)
                          if (!emp) return false
                          if (salaryFrequencyFilter === 'ALL') return true
                          if (salaryFrequencyFilter === 'D') return emp.salaryFrequency === 'D' || emp.salaryFrequency === 'Daily'
                          if (salaryFrequencyFilter === 'M') return emp.salaryFrequency === 'M' || emp.salaryFrequency === 'Monthly'
                          return true
                        }).map(record => (
                          <tr key={record.id || `${record.employeeId}-${record.date}`}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {record.employeeName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(record.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {getStatusDisplay(record.status)}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-6 py-12 text-center text-gray-500 text-lg"
                          >
                            No attendance records for{' '}
                            {new Date(selectedDate).toLocaleDateString()}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
