'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Clock, LogIn, LogOut, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import type { Database } from '@/lib/types/database.types';

type Employee = Database['public']['Tables']['employees']['Row'];
type Attendance = Database['public']['Tables']['attendance']['Row'];

interface AttendanceCardProps {
  employee: Employee;
}

export default function AttendanceCard({ employee }: AttendanceCardProps) {
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [recentAttendance, setRecentAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const supabase = createClient();

  useEffect(() => {
    fetchAttendance();

    // Update current time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Subscribe to real-time updates
    const channel = supabase
      .channel('attendance_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance',
          filter: `employee_id=eq.${employee.id}`,
        },
        () => {
          fetchAttendance();
        }
      )
      .subscribe();

    return () => {
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [employee.id]);

  async function fetchAttendance() {
    setLoading(true);
    const today = format(new Date(), 'yyyy-MM-dd');

    // Get today's attendance
    const { data: todayData } = await supabase
      .from('attendance')
      .select('*')
      .eq('employee_id', employee.id)
      .eq('date', today)
      .single();

    setTodayAttendance(todayData);

    // Get recent attendance (last 7 days)
    const { data: recentData } = await supabase
      .from('attendance')
      .select('*')
      .eq('employee_id', employee.id)
      .order('date', { ascending: false })
      .limit(7);

    setRecentAttendance(recentData || []);
    setLoading(false);
  }

  async function handlePunchIn() {
    const now = new Date();
    const today = format(now, 'yyyy-MM-dd');

    const { error } = await supabase
      .from('attendance')
      .insert([{
        employee_id: employee.id,
        date: today,
        punch_in: now.toISOString(),
      }]);

    if (error) {
      console.error('Error punching in:', error);
      alert('Error punching in. You may have already punched in today.');
    } else {
      fetchAttendance();
    }
  }

  async function handlePunchOut() {
    if (!todayAttendance) return;

    const now = new Date();
    const punchIn = new Date(todayAttendance.punch_in);
    const hoursWorked = (now.getTime() - punchIn.getTime()) / (1000 * 60 * 60);

    const { error } = await supabase
      .from('attendance')
      .update({
        punch_out: now.toISOString(),
        hours_worked: Math.round(hoursWorked * 100) / 100,
      })
      .eq('id', todayAttendance.id);

    if (error) {
      console.error('Error punching out:', error);
      alert('Error punching out');
    } else {
      fetchAttendance();
    }
  }

  function calculateCurrentHours(): number {
    if (!todayAttendance || todayAttendance.punch_out) return 0;

    const punchIn = new Date(todayAttendance.punch_in);
    const now = new Date();
    const hours = (now.getTime() - punchIn.getTime()) / (1000 * 60 * 60);
    return Math.max(0, hours);
  }

  const isPunchedIn = todayAttendance && !todayAttendance.punch_out;
  const currentHours = calculateCurrentHours();

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        Loading attendance...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            {format(currentTime, 'h:mm:ss')}
          </div>
          <div className="text-lg text-gray-600 dark:text-gray-400">
            {format(currentTime, 'a')}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-500 mt-1">
            {format(currentTime, 'EEEE, MMMM d, yyyy')}
          </div>
        </div>

        {isPunchedIn ? (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Punched In At</span>
                <span className="font-semibold text-green-700 dark:text-green-400">
                  {format(new Date(todayAttendance.punch_in), 'h:mm a')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Current Hours</span>
                <span className="text-2xl font-bold text-green-700 dark:text-green-400">
                  {currentHours.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handlePunchOut}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-lg"
            >
              <LogOut className="w-6 h-6" />
              Punch Out
            </button>
          </div>
        ) : todayAttendance ? (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Today's Work Summary
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-500">Punch In</p>
                    <p className="font-semibold text-blue-700 dark:text-blue-400">
                      {format(new Date(todayAttendance.punch_in), 'h:mm a')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-500">Punch Out</p>
                    <p className="font-semibold text-blue-700 dark:text-blue-400">
                      {format(new Date(todayAttendance.punch_out!), 'h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-gray-500 dark:text-gray-500">Total Hours</p>
                  <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">
                    {todayAttendance.hours_worked?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-center py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium">
              ✓ You've completed today's attendance
            </div>
          </div>
        ) : (
          <button
            onClick={handlePunchIn}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
          >
            <LogIn className="w-6 h-6" />
            Punch In
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Recent Attendance
        </h3>

        <div className="space-y-3">
          {recentAttendance.map((attendance) => (
            <div
              key={attendance.id}
              className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">
                  {format(new Date(attendance.date), 'EEE, MMM d')}
                </span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {attendance.hours_worked?.toFixed(2) || '0.00'} hrs
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <LogIn className="w-4 h-4" />
                  {format(new Date(attendance.punch_in), 'h:mm a')}
                </div>
                <div className="flex items-center gap-1">
                  <LogOut className="w-4 h-4" />
                  {attendance.punch_out ? format(new Date(attendance.punch_out), 'h:mm a') : 'N/A'}
                </div>
              </div>
            </div>
          ))}

          {recentAttendance.length === 0 && (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
              No attendance records yet.
            </div>
          )}
        </div>

        {recentAttendance.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Total Hours (Last 7 Days)
              </span>
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {recentAttendance
                  .reduce((sum, att) => sum + (att.hours_worked || 0), 0)
                  .toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Estimated Earnings
              </span>
              <span className="text-xl font-bold text-green-600 dark:text-green-400">
                $
                {(
                  recentAttendance.reduce((sum, att) => sum + (att.hours_worked || 0), 0) *
                  employee.payment_rate
                ).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
