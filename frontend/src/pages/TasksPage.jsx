import { useState, useEffect, useCallback } from 'react';
import { Plus, ClipboardList, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../services/api';
import {
  fetchTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../services/taskService';
import TaskFilters from '../components/TaskFilters';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc',
};

export default function TasksPage() {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchTasks(filters);
      setTasks(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  // Debounce search slightly while reacting immediately to dropdown filters
  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadTasks]);

  const handleSaveTask = async (payload) => {
    try {
      setSubmitting(true);
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        showToast('Task updated successfully.', 'success');
      } else {
        await createTask(payload);
        showToast('Task created successfully.', 'success');
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      setUpdatingStatusId(id);
      await updateTaskStatus(id, status);
      showToast('Task status updated.', 'success');
      await loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      setDeleting(true);
      await deleteTask(id);
      showToast('Task deleted.', 'info');
      setTaskToDelete(null);
      await loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters =
    filters.search || filters.status || filters.priority;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            All Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, prioritize, and manage all your tasks in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Filters */}
      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {/* Task Grid */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasFilters ? 'No matching tasks found' : 'No tasks yet'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasFilters
              ? 'Try adjusting your search query or clearing your status and priority filters.'
              : 'Get started by creating your first task.'}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Clear Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create First Task
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={(t) => {
                setEditingTask(t);
                setModalOpen(true);
              }}
              onDelete={(t) => setTaskToDelete(t)}
              onStatusChange={handleStatusChange}
              updatingStatusId={updatingStatusId}
            />
          ))}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        submitting={submitting}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleDeleteTask}
        deleting={deleting}
      />
    </div>
  );
}
