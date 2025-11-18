'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Users, Loader2 } from 'lucide-react';
import type { Database } from '@/lib/types/database.types';

type Employee = Database['public']['Tables']['employees']['Row'];

interface EmployeeSelectorProps {
  onSelect: (employee: Employee) => void;
}

export default function EmployeeSelector({ onSelect }: EmployeeSelectorProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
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
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Employee App
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Select your name to continue
          </p>
        </div>

        <div className="space-y-3">
          {employees.map((employee) => (
            <button
              key={employee.id}
              onClick={() => onSelect(employee)}
              className="w-full p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1 text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {employee.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                    {employee.skill}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Rate</p>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    ${employee.payment_rate}/hr
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {employees.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No active employees found.
          </div>
        )}
      </div>
    </div>
  );
}
