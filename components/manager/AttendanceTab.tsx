'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import type { Database } from '@/lib/types/database.types';

type Attendance = Database['public']['Tables']['attendance']['Row'];
type Employee = Database['public']['Tables']['employees']['Row'];

interface AttendanceWithEmployee extends Attendance {
  employee_name?: string;
  employee_skill?: string;
}

export default function AttendanceTab() {
  const [attendances, setAttendances] = useState<AttendanceWithEmployee[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const supabase = createClient();

  useEffect(() => {
    fetchAttendances();
    fetchEmployees();
  }, [selectedDate]);

  async function fetchAttendances() {
    setLoading(true);
    const { data: attendanceData, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('date', selectedDate)
      .order('punch_in', { ascending: false });

    if (error) {
      console.error('Error fetching attendance:', error);
      setAttendances([]);
    } else {
      const attendancesWithEmployees = await Promise.all(
        (attendanceData || []).map(async (attendance) => {
          const { data: employeeData } = await supabase
            .from('employees')
            .select('name, skill')
            .eq('id', attendance.employee_id)
            .single();

          return {
            ...attendance,
            employee_name: employeeData?.name || 'Unknown',
            employee_skill: employeeData?.skill || '',
          };
        })
      );
      setAttendances(attendancesWithEmployees);
    }
    setLoading(false);
  }

  async function fetchEmployees() {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('status', 'active')
      .order('name');

    if (error) {
      console.error('Error fetching employees:', error);
    } else {
      setEmployees(data || []);
    }
  }

  function calculateHours(punchIn: string, punchOut: string | null): number {
    if (!punchOut) return 0;
    const start = new Date(punchIn);
    const end = new Date(punchOut);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return Math.round(hours * 100) / 100;
  }

  const totalHours = attendances.reduce((sum, att) => {
    return sum + (att.hours_worked || 0);
  }, 0);

  if (loading) {
    return <div className="text-center py-8">Loading attendance...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Attendance Tracking
        </h2>
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-gray-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          />
        </div>
      </div>

      <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Total Hours for {format(new Date(selectedDate), 'MMMM d, yyyy')}
            </p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {totalHours.toFixed(2)} hours
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">Employees Present</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {attendances.length}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {attendances.map((attendance) => (
          <div
            key={attendance.id}
            className="p-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {attendance.employee_name}
                </h3>
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${
                  attendance.employee_skill === 'carpenter'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }`}>
                  {attendance.employee_skill}
                </span>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <p className="text-gray-500 dark:text-gray-400">Punch In</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {format(new Date(attendance.punch_in), 'h:mm a')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 dark:text-gray-400">Punch Out</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {attendance.punch_out ? format(new Date(attendance.punch_out), 'h:mm a') : 'Not yet'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 dark:text-gray-400">Hours</p>
                  <p className="font-semibold text-green-600 dark:text-green-400">
                    {attendance.hours_worked?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {attendances.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No attendance records for this date.
          </div>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          All Active Employees
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {employees.map((employee) => {
            const hasAttendance = attendances.some(a => a.employee_id === employee.id);
            return (
              <div
                key={employee.id}
                className={`p-3 border rounded-lg ${
                  hasAttendance
                    ? 'bg-green-50 border-green-300 dark:bg-green-900/20 dark:border-green-700'
                    : 'bg-gray-50 border-gray-200 dark:bg-gray-700 dark:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {employee.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {employee.skill}
                    </p>
                  </div>
                  {hasAttendance && (
                    <span className="text-green-600 dark:text-green-400 text-xs font-medium">
                      ✓ Present
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
