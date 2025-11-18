'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Clock, CheckCircle, AlertCircle, Calendar, Play, Upload, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import type { Database } from '@/lib/types/database.types';

type Task = Database['public']['Tables']['tasks']['Row'];

interface TasksListProps {
  employeeId: string;
}

export default function TasksList({ employeeId }: TasksListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchTasks();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('tasks_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `employee_id=eq.${employeeId}`,
        },
        () => {
          fetchTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [employeeId]);

  async function fetchTasks() {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('employee_id', employeeId)
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Error fetching tasks:', error);
    } else {
      setTasks(data || []);
    }
    setLoading(false);
  }

  async function handleStartTask(taskId: string) {
    const { error } = await supabase
      .from('tasks')
      .update({
        status: 'in_progress',
        started_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (error) {
      console.error('Error starting task:', error);
      alert('Error starting task');
    } else {
      fetchTasks();
    }
  }

  async function handleCompleteTask(taskId: string) {
    const { error } = await supabase
      .from('tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (error) {
      console.error('Error completing task:', error);
      alert('Error completing task');
    } else {
      fetchTasks();
    }
  }

  async function handlePhotoUpload(taskId: string, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(taskId);

    try {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${taskId}-${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('task-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('task-photos')
        .getPublicUrl(fileName);

      // Update task with photo URL
      const { error: updateError } = await supabase
        .from('tasks')
        .update({ photo_url: publicUrl })
        .eq('id', taskId);

      if (updateError) throw updateError;

      fetchTasks();
    } catch (error) {
      console.error('Error uploading photo:', error);
      alert('Error uploading photo. Please try again.');
    } finally {
      setUploadingPhoto(null);
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-6 h-6 text-blue-500" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-400" />;
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  }

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        Loading tasks...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
          <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">{pendingTasks.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
        </div>
        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-center">
          <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{inProgressTasks.length}</p>
          <p className="text-xs text-blue-600 dark:text-blue-400">In Progress</p>
        </div>
        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-center">
          <p className="text-2xl font-bold text-green-700 dark:text-green-300">{completedTasks.length}</p>
          <p className="text-xs text-green-600 dark:text-green-400">Completed</p>
        </div>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No tasks assigned yet.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden"
            >
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  {getStatusIcon(task.status)}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      {task.title}
                    </h3>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {task.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {task.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>
                      <strong>Project:</strong> {task.project_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>
                      <strong>Due:</strong> {format(new Date(task.due_date), 'EEEE, MMMM d, yyyy')}
                    </span>
                  </div>
                  {task.started_at && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <strong>Started:</strong> {format(new Date(task.started_at), 'MMM d, h:mm a')}
                    </div>
                  )}
                  {task.completed_at && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <strong>Completed:</strong> {format(new Date(task.completed_at), 'MMM d, h:mm a')}
                    </div>
                  )}
                </div>

                {task.photo_url && (
                  <div className="mb-4">
                    <img
                      src={task.photo_url}
                      alt="Task completion proof"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  {task.status === 'pending' && (
                    <button
                      onClick={() => handleStartTask(task.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <Play className="w-5 h-5" />
                      Start Task
                    </button>
                  )}

                  {task.status === 'in_progress' && (
                    <>
                      <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) => handlePhotoUpload(task.id, e)}
                          disabled={uploadingPhoto === task.id}
                        />
                        {uploadingPhoto === task.id ? (
                          <>
                            <Upload className="w-5 h-5 animate-pulse" />
                            Uploading...
                          </>
                        ) : task.photo_url ? (
                          <>
                            <ImageIcon className="w-5 h-5" />
                            Change Photo
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5" />
                            Add Photo
                          </>
                        )}
                      </label>
                      <button
                        onClick={() => handleCompleteTask(task.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Complete
                      </button>
                    </>
                  )}

                  {task.status === 'completed' && (
                    <div className="flex-1 text-center py-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg font-medium">
                      ✓ Task Completed
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
