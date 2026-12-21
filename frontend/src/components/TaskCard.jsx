import { Calendar, Edit3, Trash2 } from 'lucide-react';

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700 border-slate-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'in-progress': 'bg-sky-50 text-sky-700 border-sky-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  updatingStatusId,
}) {
  const isOverdue =
    task.dueDate &&
    task.status !== 'completed' &&
    new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/5">
      <div>
        {/* Top Row: Priority & Actions */}
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
            }`}
          >
            {task.priority} priority
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
              aria-label={`Edit ${task.title}`}
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <h3
          className={`mt-3 text-base font-semibold leading-snug ${
            task.status === 'completed'
              ? 'text-slate-400 line-through'
              : 'text-slate-900'
          }`}
        >
          {task.title}
        </h3>
        {task.description ? (
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
            {task.description}
          </p>
        ) : (
          <p className="mt-1.5 text-sm italic text-slate-400">
            No description provided
          </p>
        )}
      </div>

      {/* Bottom Row: Status Selector & Due Date */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
        <select
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          disabled={updatingStatusId === task._id}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer transition-colors disabled:opacity-60 ${
            STATUS_STYLES[task.status] || STATUS_STYLES.pending
          }`}
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        {formattedDueDate && (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              isOverdue ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {formattedDueDate}
            {isOverdue && ' (Overdue)'}
          </span>
        )}
      </div>
    </article>
  );
}
