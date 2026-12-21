import { Layers, Clock, Loader, CheckCircle2 } from 'lucide-react';

export default function StatsCards({ stats }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats?.total ?? 0,
      icon: Layers,
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
    },
    {
      label: 'Pending',
      value: stats?.pending ?? 0,
      icon: Clock,
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
    {
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: Loader,
      bg: 'bg-sky-50',
      text: 'text-sky-600',
    },
    {
      label: 'Completed',
      value: stats?.completed ?? 0,
      icon: CheckCircle2,
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, bg, text }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                {value}
              </p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${text}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
