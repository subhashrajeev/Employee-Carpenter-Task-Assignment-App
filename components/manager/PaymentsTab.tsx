'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plus, Download, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import type { Database } from '@/lib/types/database.types';

type Payment = Database['public']['Tables']['payments']['Row'];
type PaymentInsert = Database['public']['Tables']['payments']['Insert'];
type Employee = Database['public']['Tables']['employees']['Row'];
type Attendance = Database['public']['Tables']['attendance']['Row'];

interface PaymentWithEmployee extends Payment {
  employee_name?: string;
  employee_skill?: string;
}

export default function PaymentsTab() {
  const [payments, setPayments] = useState<PaymentWithEmployee[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const supabase = createClient();

  const [formData, setFormData] = useState<PaymentInsert>({
    employee_id: '',
    amount: 0,
    payment_date: format(new Date(), 'yyyy-MM-dd'),
    period_start: '',
    period_end: '',
    hours_worked: 0,
    notes: '',
    status: 'pending',
  });

  useEffect(() => {
    fetchPayments();
    fetchEmployees();
  }, []);

  async function fetchPayments() {
    setLoading(true);
    const { data: paymentsData, error } = await supabase
      .from('payments')
      .select('*')
      .order('payment_date', { ascending: false });

    if (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    } else {
      const paymentsWithEmployees = await Promise.all(
        (paymentsData || []).map(async (payment) => {
          const { data: employeeData } = await supabase
            .from('employees')
            .select('name, skill')
            .eq('id', payment.employee_id)
            .single();

          return {
            ...payment,
            employee_name: employeeData?.name || 'Unknown',
            employee_skill: employeeData?.skill || '',
          };
        })
      );
      setPayments(paymentsWithEmployees);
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

  async function calculateWeeklyHours(employeeId: string, startDate: string, endDate: string): Promise<number> {
    const { data, error } = await supabase
      .from('attendance')
      .select('hours_worked')
      .eq('employee_id', employeeId)
      .gte('date', startDate)
      .lte('date', endDate);

    if (error) {
      console.error('Error calculating hours:', error);
      return 0;
    }

    return (data || []).reduce((sum, att) => sum + (att.hours_worked || 0), 0);
  }

  async function handleGenerateWeeklyReport() {
    if (!confirm('Generate payment records for all employees for the current week?')) return;

    setGeneratingReport(true);
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 }); // Sunday

    const periodStart = format(weekStart, 'yyyy-MM-dd');
    const periodEnd = format(weekEnd, 'yyyy-MM-dd');
    const paymentDate = format(today, 'yyyy-MM-dd');

    try {
      for (const employee of employees) {
        const hoursWorked = await calculateWeeklyHours(employee.id, periodStart, periodEnd);

        if (hoursWorked > 0) {
          const amount = hoursWorked * employee.payment_rate;

          await supabase.from('payments').insert([{
            employee_id: employee.id,
            amount,
            payment_date: paymentDate,
            period_start: periodStart,
            period_end: periodEnd,
            hours_worked: hoursWorked,
            notes: `Weekly payment for ${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`,
            status: 'pending',
          }]);
        }
      }

      alert('Weekly payment report generated successfully!');
      fetchPayments();
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating payment report');
    } finally {
      setGeneratingReport(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const { error } = await supabase
      .from('payments')
      .insert([formData]);

    if (error) {
      console.error('Error adding payment:', error);
      alert('Error adding payment');
    } else {
      fetchPayments();
      resetForm();
    }
  }

  function resetForm() {
    setFormData({
      employee_id: '',
      amount: 0,
      payment_date: format(new Date(), 'yyyy-MM-dd'),
      period_start: '',
      period_end: '',
      hours_worked: 0,
      notes: '',
      status: 'pending',
    });
    setShowForm(false);
  }

  async function markAsPaid(paymentId: string) {
    const { error } = await supabase
      .from('payments')
      .update({ status: 'paid' })
      .eq('id', paymentId);

    if (error) {
      console.error('Error updating payment:', error);
    } else {
      fetchPayments();
    }
  }

  function exportToCSV() {
    const headers = ['Employee', 'Skill', 'Period Start', 'Period End', 'Hours Worked', 'Amount', 'Payment Date', 'Status', 'Notes'];
    const rows = payments.map(p => [
      p.employee_name,
      p.employee_skill,
      p.period_start,
      p.period_end,
      p.hours_worked,
      p.amount,
      p.payment_date,
      p.status,
      p.notes || '',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  const totalPending = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPaid = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  if (loading) {
    return <div className="text-center py-8">Loading payments...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Payment Management
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateWeeklyReport}
            disabled={generatingReport}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <DollarSign className="w-5 h-5 mr-2" />
            {generatingReport ? 'Generating...' : 'Generate Weekly Report'}
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Download className="w-5 h-5 mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                ${totalPending.toFixed(2)}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
        </div>
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Paid</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                ${totalPaid.toFixed(2)}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </div>

      {showForm && (
        <div className="mb-6 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Add Payment Record
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Employee
                </label>
                <select
                  required
                  value={formData.employee_id}
                  onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select employee...</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - ${employee.payment_rate}/hr
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Period Start
                </label>
                <input
                  type="date"
                  required
                  value={formData.period_start}
                  onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Period End
                </label>
                <input
                  type="date"
                  required
                  value={formData.period_end}
                  onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hours Worked
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  value={formData.hours_worked}
                  onChange={(e) => setFormData({ ...formData, hours_worked: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Payment
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {payments.map((payment) => (
          <div
            key={payment.id}
            className="p-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {payment.employee_name}
                  </h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    payment.employee_skill === 'carpenter'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {payment.employee_skill}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    payment.status === 'paid'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {payment.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
                  <span>
                    <strong>Period:</strong> {format(new Date(payment.period_start), 'MMM d')} - {format(new Date(payment.period_end), 'MMM d, yyyy')}
                  </span>
                  <span>
                    <strong>Hours:</strong> {payment.hours_worked.toFixed(2)}
                  </span>
                  <span>
                    <strong>Payment Date:</strong> {format(new Date(payment.payment_date), 'MMM d, yyyy')}
                  </span>
                </div>
                {payment.notes && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {payment.notes}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 ml-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ${payment.amount.toFixed(2)}
                  </p>
                </div>
                {payment.status === 'pending' && (
                  <button
                    onClick={() => markAsPaid(payment.id)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    Mark Paid
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {payments.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No payment records found. Generate a weekly report or add payments manually.
          </div>
        )}
      </div>
    </div>
  );
}
