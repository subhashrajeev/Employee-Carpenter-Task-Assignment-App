'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User, ClipboardList, Clock as ClockIcon } from 'lucide-react';
import EmployeeSelector from '@/components/employee/EmployeeSelector';
import TasksList from '@/components/employee/TasksList';
import AttendanceCard from '@/components/employee/AttendanceCard';
import type { Database } from '@/lib/types/database.types';

type Employee = Database['public']['Tables']['employees']['Row'];

export default function EmployeeApp() {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeView, setActiveView] = useState<'tasks' | 'attendance'>('tasks');

  if (!selectedEmployee) {
    return <EmployeeSelector onSelect={setSelectedEmployee} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <header className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 shadow-lg sticky top-0 z-10">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">{selectedEmployee.name}</h1>
                <p className="text-sm text-white/80 capitalize">{selectedEmployee.skill}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedEmployee(null)}
              className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition-colors"
            >
              Switch
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-4">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveView('tasks')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
              activeView === 'tasks'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            My Tasks
          </button>
          <button
            onClick={() => setActiveView('attendance')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
              activeView === 'attendance'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <ClockIcon className="w-5 h-5" />
            Attendance
          </button>
        </div>

        {activeView === 'tasks' ? (
          <TasksList employeeId={selectedEmployee.id} />
        ) : (
          <AttendanceCard employee={selectedEmployee} />
        )}
      </div>
    </div>
  );
}
