'use client';

import { useState } from 'react';
import { Users, ClipboardList, Calendar, DollarSign } from 'lucide-react';
import EmployeesTab from '@/components/manager/EmployeesTab';
import TasksTab from '@/components/manager/TasksTab';
import AttendanceTab from '@/components/manager/AttendanceTab';
import PaymentsTab from '@/components/manager/PaymentsTab';

type Tab = 'employees' | 'tasks' | 'attendance' | 'payments';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('employees');

  const tabs = [
    { id: 'employees' as Tab, label: 'Employees', icon: Users },
    { id: 'tasks' as Tab, label: 'Tasks', icon: ClipboardList },
    { id: 'attendance' as Tab, label: 'Attendance', icon: Calendar },
    { id: 'payments' as Tab, label: 'Payments', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Manager Dashboard
          </h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex -mb-px overflow-x-auto" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors
                      ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'employees' && <EmployeesTab />}
            {activeTab === 'tasks' && <TasksTab />}
            {activeTab === 'attendance' && <AttendanceTab />}
            {activeTab === 'payments' && <PaymentsTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
